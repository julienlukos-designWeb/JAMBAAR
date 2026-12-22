/* =====================================================================
   Jàmbaar – La caisse de l'amicale, claire pour tous
   Application web (PWA). Données : Supabase. Aucune dépendance de build.
   ===================================================================== */
'use strict';

const CFG = window.JB_CONFIG || {};
const CONFIGURED = /^https:\/\//.test(CFG.url || '') && (CFG.key || '').length > 20;
const sb = CONFIGURED ? window.supabase.createClient(CFG.url, CFG.key, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'jambaar-auth' }
}) : null;

/* ---------- petits outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const F = n => (Number(n) || 0).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ') + ' F';
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const D = d => { if (!d) return ''; const x = new Date(d); return `${x.getDate()} ${MOIS[x.getMonth()]} ${x.getFullYear()}`; };
const DS = d => { if (!d) return ''; const x = new Date(d); return `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}`; };
const ini = s => (String(s || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2) || '?').toUpperCase();
const digits = s => String(s || '').replace(/\D/g, '');
function phoneNorm(p) { let d = digits(p); if (d.startsWith('00')) d = d.slice(2); if (d.length === 9 && /^[37]/.test(d)) d = '221' + d; return d; }
function fmtPhone(p) { const d = phoneNorm(p); if (d.length === 12 && d.startsWith('221')) return `+221 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`; if (d.length === 13 && d.startsWith('225')) return `+225 ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)} ${d.slice(9, 11)} ${d.slice(11)}`; return p || ''; }
const phoneEmail = p => phoneNorm(p) + '@tel.jambaar.app';
const waLink = (phone, text) => `https://wa.me/${phoneNorm(phone)}?text=${encodeURIComponent(text)}`;
const KIND = { tranche: 'Tranche', evenement: 'Événement', mensuel: 'Mensualité', exceptionnel: 'Exceptionnelle' };
const ROLE = { president: 'Président', tresorier: 'Trésorier', gestionnaire: 'Gestionnaire', membre: 'Membre' };
const PERMS = [
  ['adh', 'Adhésions', 'Accepter les nouveaux membres'],
  ['pay', 'Paiements', 'Valider les cotisations reçues'],
  ['disp', 'Dispenses', 'Dispenser un membre (nouveau, cas social…)'],
  ['pub', 'Annonces et documents', 'Publier pour toute l\'amicale'],
  ['dep', 'Dépenses', 'Enregistrer les sorties de caisse'],
];
const DOCCAT = { statuts: 'Statuts', reunions: 'Réunions', bilans: 'Bilans', photos: 'Photos', autres: 'Autres' };

const I = { // icônes
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z"/></svg>',
  sit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5h8v2M3 12h18"/></svg>',
  team: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8.5" cy="9" r="3"/><circle cx="16.5" cy="9" r="3"/><path d="M3 19c.8-3 3-4.5 5.5-4.5S13.2 16 14 19M13 15.2c1-.5 2.2-.7 3.5-.7 2.5 0 4.7 1.5 5.5 4.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 19 6v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 5-5 4 4 2-2 3 3"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3Zm0 16.4c-1.4 0-2.8-.4-4-1.1l-.3-.2-2.8.7.8-2.7-.2-.3A7.4 7.4 0 1 1 12 19.4Zm4.1-5.5c-.2-.1-1.3-.7-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6 6 0 0 1-3-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.4a.8.8 0 0 0-.6.3 2.5 2.5 0 0 0-.8 1.9 4.4 4.4 0 0 0 .9 2.3 10 10 0 0 0 3.9 3.4c1.4.6 2 .7 2.7.6.4-.1 1.3-.5 1.5-1.1.2-.5.2-1 .1-1.1l-.5-.6Z"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  dl: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
};
const LOGO = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 72\" width=\"64\" height=\"72\" role=\"img\" aria-label=\"J\u00e0mbaar\"><path d=\"M32 4 L58 13 V34 C58 52 46 63 32 68 C18 63 6 52 6 34 V13 Z\" fill=\"#34502B\"/><defs><clipPath id=\"c\"><path transform=\"translate(5.1 5.8) scale(0.84)\" d=\"M32 4 L58 13 V34 C58 52 46 63 32 68 C18 63 6 52 6 34 V13 Z\"/></clipPath></defs><g clip-path=\"url(#c)\"><g transform=\"translate(8 21) scale(0.62)\"><path d=\"M3 62 L4 41 C4 36 8 33.5 13 32.5 L14.5 28.5 C11.5 26.5 10 22.5 10 18.5 C10 12 15 8 21 8 C26 8 29 11 29.6 15 L30 17.5 L32.6 21.6 L30.6 22.4 C31 23.8 30.6 25.2 29.6 25.6 C29 27.2 27 28.2 25 28.2 L24.4 31 C30.5 32 35.5 34.5 36.6 40 L38 62 Z\" fill=\"#F4F1E8\" stroke=\"#34502B\" stroke-width=\"2.58\" stroke-linejoin=\"round\"/><path d=\"M29.6 14.8 C23 13.8 17 14.8 12.4 17.4 C8.4 17.8 5.8 15.8 6.6 13 C7.6 9.8 13 7.4 19 7 C25 6.6 29.6 7.8 30.6 10.6 C31 12 30.6 13.8 29.6 14.8 Z\" fill=\"#F4F1E8\" stroke=\"#34502B\" stroke-width=\"1.77\" stroke-linejoin=\"round\"/></g><g transform=\"translate(17.5 21) scale(0.62)\"><path d=\"M3 62 L4 41 C4 36 8 33.5 13 32.5 L14.5 28.5 C11.5 26.5 10 22.5 10 18.5 C10 12 15 8 21 8 C26 8 29 11 29.6 15 L30 17.5 L32.6 21.6 L30.6 22.4 C31 23.8 30.6 25.2 29.6 25.6 C29 27.2 27 28.2 25 28.2 L24.4 31 C30.5 32 35.5 34.5 36.6 40 L38 62 Z\" fill=\"#C8962E\" stroke=\"#34502B\" stroke-width=\"2.58\" stroke-linejoin=\"round\"/><path d=\"M29.6 14.8 C23 13.8 17 14.8 12.4 17.4 C8.4 17.8 5.8 15.8 6.6 13 C7.6 9.8 13 7.4 19 7 C25 6.6 29.6 7.8 30.6 10.6 C31 12 30.6 13.8 29.6 14.8 Z\" fill=\"#C8962E\" stroke=\"#34502B\" stroke-width=\"1.77\" stroke-linejoin=\"round\"/></g><g transform=\"translate(27 21) scale(0.62)\"><path d=\"M3 62 L4 41 C4 36 8 33.5 13 32.5 L14.5 28.5 C11.5 26.5 10 22.5 10 18.5 C10 12 15 8 21 8 C26 8 29 11 29.6 15 L30 17.5 L32.6 21.6 L30.6 22.4 C31 23.8 30.6 25.2 29.6 25.6 C29 27.2 27 28.2 25 28.2 L24.4 31 C30.5 32 35.5 34.5 36.6 40 L38 62 Z\" fill=\"#F4F1E8\" stroke=\"#34502B\" stroke-width=\"2.58\" stroke-linejoin=\"round\"/><path d=\"M29.6 14.8 C23 13.8 17 14.8 12.4 17.4 C8.4 17.8 5.8 15.8 6.6 13 C7.6 9.8 13 7.4 19 7 C25 6.6 29.6 7.8 30.6 10.6 C31 12 30.6 13.8 29.6 14.8 Z\" fill=\"#F4F1E8\" stroke=\"#34502B\" stroke-width=\"1.77\" stroke-linejoin=\"round\"/></g></g><path transform=\"translate(5.1 5.8) scale(0.84)\" d=\"M32 4 L58 13 V34 C58 52 46 63 32 68 C18 63 6 52 6 34 V13 Z\" fill=\"none\" stroke=\"#C8962E\" stroke-width=\"2.4\"/></svg>";

/* ---------- état ---------- */
const S = {
  user: null, profile: null, admin: false,
  mine: [],            // mes appartenances [{amicale, role, status, perms}]
  a: null, me: null,   // amicale ouverte + ma ligne membre
  logos: {},           // url signée par amicale
};
const can = p => !!S.me && S.me.status === 'actif' && (S.me.role === 'president' || !!(S.me.perms || {})[p]);
const isBureau = () => !!S.me && ['president', 'tresorier', 'gestionnaire'].includes(S.me.role);
const isPres = () => !!S.me && S.me.role === 'president';

/* ---------- interface commune ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
function errMsg(e) {
  const m = (e && (e.message || e.error_description || e.msg)) || String(e || 'Erreur');
  if (/Invalid login credentials/i.test(m)) return 'Numéro ou mot de passe incorrect.';
  if (/already registered|already exists/i.test(m)) return 'Ce numéro a déjà un compte. Connectez-vous.';
  if (/Password should be at least/i.test(m)) return 'Le mot de passe doit faire au moins 6 caractères.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Pas de connexion internet. Réessayez.';
  if (/duplicate key/i.test(m)) return 'Déjà enregistré.';
  return m;
}
async function rpc(fn, args) { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; }
async function q(promise) { const { data, error } = await promise; if (error) throw error; return data; }
function busy(btn, on, label) { if (!btn) return; if (on) { btn.dataset.l = btn.innerHTML; btn.disabled = true; btn.innerHTML = label || 'Patientez…'; } else { btn.disabled = false; if (btn.dataset.l) btn.innerHTML = btn.dataset.l; } }

function sheet(title, html, onMount) {
  const el = $('#sheet');
  el.innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2>${esc(title)}</h2><button class="x" aria-label="Fermer" data-close>×</button></div>${html}</div>`;
  el.hidden = false; document.body.style.overflow = 'hidden';
  el.onclick = e => { if (e.target === el || e.target.closest('[data-close]')) closeSheet(); };
  onMount && onMount($('.pn', el));
}
function closeSheet() { const el = $('#sheet'); el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; }
function confirmBox(title, text, okLabel = 'Confirmer', danger = false) {
  return new Promise(res => {
    sheet(title, `<p style="margin:0">${text}</p><div class="grid2"><button class="btn ghost" data-close>Annuler</button><button class="btn ${danger ? 'danger' : 'olive'}" id="cfok">${esc(okLabel)}</button></div>`, pn => {
      $('#cfok', pn).onclick = () => { closeSheet(); res(true); };
    });
    const el = $('#sheet'); const prev = el.onclick; el.onclick = e => { if (e.target === el || e.target.closest('[data-close]')) { closeSheet(); res(false); } else prev && prev(e); };
  });
}
function askText(title, label, ph = '', multi = false) {
  return new Promise(res => {
    sheet(title, `<div class="fld"><label for="ask">${esc(label)}</label>${multi ? `<textarea id="ask" class="inp" placeholder="${esc(ph)}"></textarea>` : `<input id="ask" class="inp" placeholder="${esc(ph)}">`}</div><button class="btn olive" id="askok">Valider</button>`, pn => {
      const i = $('#ask', pn); setTimeout(() => i.focus(), 50);
      $('#askok', pn).onclick = () => { const v = i.value.trim(); closeSheet(); res(v || null); };
    });
  });
}

function topBar({ kicker = '', title = '', back = null, right = '', logo = '' }) {
  return `<header class="top">${back ? `<a class="ib" href="${back}" aria-label="Retour">${I.back}</a>` : logo}
    <div class="t">${kicker ? `<p class="k">${esc(kicker)}</p>` : ''}<h1>${esc(title)}</h1></div>${right}</header>`;
}
function amLogo(a, cls = '') {
  const url = S.logos[a.id];
  return url ? `<img class="alogo ${cls}" src="${esc(url)}" alt="Logo ${esc(a.name)}">`
    : `<span class="alogo ${cls}" aria-hidden="true">${esc(a.short || ini(a.name))}</span>`;
}
async function loadLogo(a) {
  if (!a || !a.logo_path || S.logos[a.id]) return;
  try { const { data } = await sb.storage.from('jambaar-logos').createSignedUrl(a.logo_path, 3600 * 12); if (data) S.logos[a.id] = data.signedUrl; } catch (e) { }
}
let badgeCache = { adhesions: 0, paiements: 0, suggestions: 0 };
function nav(active) {
  const id = S.a.id; const b = badgeCache.adhesions + badgeCache.paiements + badgeCache.suggestions;
  const items = [['', 'Accueil', I.home], ['situation', 'Situation', I.sit], ['caisse', 'Caisse', I.cash], ['amicale', 'Amicale', I.team]];
  if (isBureau()) items.push(['bureau', 'Bureau', I.shield]); else items.push(['compte', 'Compte', I.user]);
  return `<nav class="nav" aria-label="Navigation"><div class="in">${items.map(([k, l, ic]) =>
    `<a href="#/a/${id}${k ? '/' + k : ''}" class="${active === k ? 'on' : ''}" ${active === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span>${k === 'bureau' && b ? `<span class="dot">${b}</span>` : ''}</a>`).join('')}</div></nav>`;
}
function amTop(kicker, title, back) {
  const right = `<a class="ib" href="#/a/${S.a.id}/compte" aria-label="Mon compte">${I.user}</a>`;
  return topBar({ kicker, title, back, right, logo: back ? '' : amLogo(S.a) });
}
function render(html) { $('#app').innerHTML = html; window.scrollTo(0, 0); }

/* ---------- installation sur le téléphone ---------- */
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; bindInstall(); });
addEventListener('appinstalled', () => { installEvt = null; $$('.install').forEach(b => b.remove()); toast('Jàmbaar est installé sur votre téléphone'); });
function installHtml() { return isStandalone() ? '' : `<button type="button" class="btn ghost install" hidden>${I.dl} Installer l'application</button>`; }
function bindInstall() {
  $$('.install').forEach(b => {
    b.hidden = isStandalone() || !(installEvt || isIOS());
    b.onclick = async () => {
      if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') installEvt = null; bindInstall(); return; }
      sheet('Installer Jàmbaar', `<div class="steps"><div class="step"><p class="f" style="margin:0;display:block">Dans Safari, touchez le bouton <b>Partager</b> (carré avec une flèche vers le haut).</p></div><div class="step"><p class="f" style="margin:0;display:block">Choisissez <b>« Sur l'écran d'accueil »</b>.</p></div><div class="step"><p class="f" style="margin:0;display:block">Touchez <b>Ajouter</b> : l'icône Jàmbaar apparaît avec vos autres applications.</p></div></div>`);
    };
  });
}

/* ---------- authentification ---------- */
function viewSetup() {
  render(`<div class="dk"><div class="brand">${LOGO}<h1>Jàmbaar</h1><p>Installation à terminer</p></div>
  <div class="panel"><p style="margin:0">Le fichier <b>config.js</b> ne contient pas encore l'adresse et la clé de votre projet Supabase.</p>
  <p class="small" style="margin:0;color:#C9C2AC">Ouvrez config.js, collez « Project URL » et la clé publique (Supabase › Project Settings › API), puis rechargez la page.</p></div></div>`);
}

function viewLogin(mode = 'login') {
  const reg = mode === 'register';
  render(`<div class="dk"><div class="brand">${LOGO}<h1>Jàmbaar</h1><p>La caisse de l'amicale, <span style="color:var(--gold2);font-weight:700">claire pour tous</span></p></div>
  <form class="panel" id="f" novalidate>
    <h2 style="font-size:20px">${reg ? 'Créer mon compte' : 'Me connecter'}</h2>
    ${reg ? `<div class="fld"><label for="nm">Prénom et nom</label><input id="nm" class="inp" autocomplete="name" placeholder="Ex. Awa Diop" required></div>` : ''}
    <div class="fld"><label for="ph">Numéro de téléphone</label><input id="ph" class="inp" type="tel" inputmode="tel" autocomplete="tel" placeholder="77 000 00 00" required></div>
    <div class="fld"><label for="pw">Mot de passe</label><div class="pwbox"><input id="pw" class="inp" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="${reg ? '6 caractères minimum' : ''}" required><button type="button" class="eye" data-eye="pw" aria-label="Afficher le mot de passe">${I.eye}</button></div></div>
    ${reg ? `<div class="fld"><label for="pw2">Confirmer le mot de passe</label><div class="pwbox"><input id="pw2" class="inp" type="password" autocomplete="new-password" required><button type="button" class="eye" data-eye="pw2" aria-label="Afficher le mot de passe">${I.eye}</button></div></div>` : ''}
    <div id="er"></div>
    <button class="btn gold" id="go">${reg ? 'Créer mon compte' : 'Se connecter'}</button>
    <button type="button" class="btn ghost" id="sw">${reg ? 'J\'ai déjà un compte' : 'Créer un compte'}</button>
    ${reg ? '' : '<a href="#" id="forgot" class="small" style="text-align:center">Mot de passe oublié ?</a>'}
  </form>
  ${installHtml()}
  <p class="legal">Application indépendante, non affiliée aux Forces de défense et de sécurité.</p></div>`);
  $('#sw').onclick = () => viewLogin(reg ? 'login' : 'register');
  $$('[data-eye]').forEach(b => b.onclick = () => { const i = $('#' + b.dataset.eye); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = show ? I.eyeOff : I.eye; b.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'); });
  bindInstall();
  const fg = $('#forgot'); if (fg) fg.onclick = e => { e.preventDefault(); forgot(); };
  $('#f').onsubmit = async e => {
    e.preventDefault(); const er = $('#er'); er.innerHTML = '';
    const ph = $('#ph').value, pw = $('#pw').value, btn = $('#go');
    const fail = m => er.innerHTML = `<div class="err">${esc(m)}</div>`;
    if (phoneNorm(ph).length < 9) return fail('Numéro de téléphone invalide.');
    if (pw.length < 6) return fail('Le mot de passe doit faire au moins 6 caractères.');
    busy(btn, true);
    try {
      if (reg) {
        const nm = $('#nm').value.trim();
        if (nm.length < 3) { busy(btn, false); return fail('Indiquez votre prénom et votre nom.'); }
        if (pw !== $('#pw2').value) { busy(btn, false); return fail('Les deux mots de passe sont différents.'); }
        const { data, error } = await sb.auth.signUp({ email: phoneEmail(ph), password: pw, options: { data: { full_name: nm, phone: phoneNorm(ph) } } });
        if (error) throw error;
        if (!data.session) { const r = await sb.auth.signInWithPassword({ email: phoneEmail(ph), password: pw }); if (r.error) throw new Error('Compte créé, mais la connexion a échoué. Dans Supabase, désactivez « Confirm email ».'); }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: phoneEmail(ph), password: pw });
        if (error) throw error;
      }
      await boot();
    } catch (err) { busy(btn, false); fail(errMsg(err)); }
  };
}
function forgot() {
  const c = (CFG.contacts || []);
  sheet('Mot de passe oublié', `<p style="margin:0">Pour protéger les caisses des amicales, le mot de passe se réinitialise avec l'équipe Jàmbaar, après vérification de votre identité.</p>
  ${c.map(n => `<a class="btn olive" href="${waLink(n, 'Bonjour, j\'ai oublié mon mot de passe Jàmbaar. Mon numéro : ')}" target="_blank" rel="noopener">${I.wa} WhatsApp ${esc(n)}</a>`).join('')}`);
}

/* ---------- démarrage ---------- */
async function boot() {
  if (!CONFIGURED) return viewSetup();
  const { data: { session } } = await sb.auth.getSession();
  S.user = session ? session.user : null;
  if (!S.user) { S.profile = null; return route(); }
  try {
    const [prof, adm] = await Promise.all([
      q(sb.from('jb_profiles').select('*').eq('id', S.user.id).maybeSingle()),
      q(sb.from('jb_admins').select('user_id').eq('user_id', S.user.id)),
    ]);
    S.profile = prof || { full_name: '', phone: '' }; S.admin = (adm || []).length > 0;
    await loadMine();
  } catch (e) { toast(errMsg(e)); }
  route();
}
async function loadMine() {
  const rows = await q(sb.from('jb_members').select('role,status,perms,joined_at,amicale:jb_amicales(*)').eq('user_id', S.user.id).in('status', ['actif', 'en_attente']));
  S.mine = (rows || []).filter(r => r.amicale);
  await Promise.all(S.mine.map(r => loadLogo(r.amicale)));
}
let lastFresh = 0;
async function openAmicale(id) {
  let m = S.mine.find(r => r.amicale.id === id);
  if (m && (S.a?.id !== id || Date.now() - lastFresh > 4000)) { try { S.a = m.amicale; S.me = m; await refreshAmicale(); m = S.me; lastFresh = Date.now(); } catch (e) { } }
  if (!m) { await loadMine(); m = S.mine.find(r => r.amicale.id === id); }
  if (!m) return null;
  S.a = m.amicale; S.me = m;
  try { const b = await rpc('jb_badges', { a: id }); badgeCache = (b && b[0]) || badgeCache; } catch (e) { }
  return m;
}
async function refreshAmicale() {
  const a = await q(sb.from('jb_amicales').select('*').eq('id', S.a.id).single());
  const me = await q(sb.from('jb_members').select('role,status,perms,joined_at').eq('amicale_id', S.a.id).eq('user_id', S.user.id).single());
  S.a = a; S.me = { ...me, amicale: a }; const i = S.mine.findIndex(r => r.amicale.id === a.id); if (i >= 0) S.mine[i] = S.me;
  delete S.logos[a.id]; await loadLogo(a);
}

/* ---------- routeur ---------- */
async function route() {
  closeSheet();
  if (!CONFIGURED) return viewSetup();
  if (!S.user) return viewLogin();
  const h = location.hash.replace(/^#\/?/, '');
  const p = h.split('/');
  try {
    if (p[0] === 'creer') return viewCreate();
    if (p[0] === 'admin' && S.admin) return viewAdmin(p[1] || 'amicales');
    if (p[0] === 'a' && p[1]) {
      const m = await openAmicale(p[1]);
      if (!m) { location.hash = '#/'; return; }
      if (m.status !== 'actif') return viewPending();
      const sec = p[2] || '';
      if (sec === 'situation') return viewSituation();
      if (sec === 'caisse') return viewCaisse();
      if (sec === 'amicale') return viewAmicale(p[3] || 'nouvelles');
      if (sec === 'compte') return viewCompte();
      if (sec === 'bureau' && isBureau()) return viewBureau();
      if (sec === 'cotisation' && p[3]) return viewCotisation(p[3]);
      if (sec === 'reglages' && isPres()) return viewReglages(p[3] || '');
      return viewHome();
    }
    return viewMine();
  } catch (e) { console.error(e); render(`${topBar({ title: 'Oups', back: '#/' })}<main class="pg nonav"><div class="err">${esc(errMsg(e))}</div><button class="btn olive" onclick="location.reload()">Réessayer</button></main>`); }
}
addEventListener('hashchange', route);

/* ---------- Mes amicales ---------- */
function viewMine() {
  const rows = S.mine.map(r => {
    const a = r.amicale; const st = r.status === 'en_attente' ? 'Demande en attente de validation' : ROLE[r.role];
    return `<a class="amrow" href="#/a/${a.id}">${amLogo(a, 'sm')}<span class="f" style="flex:1;min-width:0"><b>${esc(a.name)}</b><span class="s">${esc(st)}</span></span><span aria-hidden="true">›</span></a>`;
  }).join('');
  render(`<div class="dk"><div class="brand">${LOGO}<h1>Jàmbaar</h1><p>La caisse de l'amicale, <span style="color:var(--gold2);font-weight:700">claire pour tous</span></p></div>
  <div class="row"><h2 class="f" style="font-size:22px">Mes amicales</h2>${S.admin ? `<a class="btn sm gold" href="#/admin">Gestion</a>` : ''}</div>
  ${rows || '<p class="small" style="color:#C9C2AC;margin:0">Vous n\'avez pas encore d\'amicale. Rejoignez la vôtre avec le code donné par le bureau.</p>'}
  <form class="panel" id="jf"><h3 style="font-size:17px">Rejoindre une amicale</h3>
    <div class="fld"><label for="cd">Code d'invitation donné par le bureau</label><input id="cd" class="inp" placeholder="Ex. JMB-4821" autocapitalize="characters" required></div>
    <div id="jer"></div><button class="btn gold" id="jb">Rejoindre</button></form>
  <a class="btn ghost" href="#/creer">Créer l'espace de mon amicale</a>
  ${installHtml()}
  <div class="row small" style="color:#C9C2AC"><span class="f">Connecté : ${esc(S.profile.full_name || '')}</span><button class="btn sm ghost" id="lo" style="color:var(--sand)">Se déconnecter</button></div>
  <p class="legal">Application indépendante, non affiliée aux Forces de défense et de sécurité.</p></div>`);
  $('#lo').onclick = logout; bindInstall();
  $('#jf').onsubmit = async e => {
    e.preventDefault(); const b = $('#jb'); busy(b, true);
    try { const id = await rpc('jb_join', { p_code: $('#cd').value }); await loadMine(); location.hash = `#/a/${id}`; }
    catch (err) { busy(b, false); $('#jer').innerHTML = `<div class="err">${esc(errMsg(err))}</div>`; }
  };
}
async function logout() { await sb.auth.signOut(); S.user = null; S.mine = []; S.a = null; location.hash = '#/'; boot(); }

function viewPending() {
  render(`${topBar({ kicker: 'Demande envoyée', title: S.a.name, back: '#/' })}<main class="pg nonav">
  <div class="card"><h2 style="font-size:20px">Votre demande est en attente</h2><p class="muted">Le bureau de l'amicale doit valider votre adhésion. Vous verrez la caisse, vos cotisations et les documents dès qu'elle sera acceptée.</p></div>
  <button class="btn ghost" onclick="location.reload()">Actualiser</button></main>`);
}

/* ---------- Créer une amicale ---------- */
function viewCreate() {
  const mods = { evenement: true, tranches: false, mensuel: false, exceptionnel: false, exclusion: false };
  const MODS = [['evenement', 'Cotisations par événement', 'Mariage, baptême, décès : un montant par membre'],
    ['tranches', 'Tranches annuelles', 'Ex. 2 × 6 000 F par an'], ['mensuel', 'Cotisation mensuelle', 'Un montant fixe chaque mois'],
    ['exceptionnel', 'Cotisations exceptionnelles', 'Un projet, une urgence, avec une date limite'],
    ['exclusion', 'Règle d\'exclusion', 'Signaler les membres qui ont trop d\'impayés']];
  let vis = 'statut';
  render(`${topBar({ kicker: 'Nouvelle amicale', title: 'Créer l\'espace de mon amicale', back: '#/' })}<main class="pg nonav">
  <form id="cf" class="card" style="display:flex;flex-direction:column;gap:14px" novalidate>
    <div class="fld"><label for="an">Nom de l'amicale</label><input id="an" class="inp" placeholder="Ex. Amicale de la promo 2019" required maxlength="80"></div>
    <div class="fld"><label for="as">Sigle (affiché si pas de logo)</label><input id="as" class="inp" placeholder="Ex. P19" maxlength="5" autocapitalize="characters"></div>
    <p class="lbl">Comment cotise votre amicale ?</p><p class="muted" style="margin:-8px 0 0">Cochez seulement ce que vous pratiquez. Modifiable plus tard.</p>
    <div id="mods" style="display:flex;flex-direction:column;gap:8px"></div>
    <div class="fld" id="seuilw" hidden><label for="se">Exclusion après combien d'impayés ?</label><input id="se" class="inp" type="number" min="1" max="24" value="3"></div>
    <div class="fld"><label for="wv">Numéro Wave de la caisse</label><input id="wv" class="inp" type="tel" inputmode="tel" placeholder="Numéro qui reçoit les cotisations"></div>
    <p class="lbl">Un membre peut-il voir la situation des autres ?</p><div id="viss" style="display:flex;flex-direction:column;gap:8px"></div>
    <div id="cer"></div><button class="btn gold" id="cb">Créer l'amicale</button>
    <p class="small muted" style="margin:0">Vous serez le président. 60 jours d'essai gratuit, puis abonnement avec l'équipe Jàmbaar.</p>
  </form></main>`);
  const drawMods = () => { $('#mods').innerHTML = MODS.map(([k, t, d]) => `<button type="button" class="opt ${mods[k] ? 'on' : ''}" data-m="${k}" aria-pressed="${mods[k]}"><span class="box">${mods[k] ? I.check : ''}</span><span class="f"><b>${t}</b><span class="s">${d}</span></span></button>`).join(''); $('#seuilw').hidden = !mods.exclusion; };
  const VIS = [['prive', 'Privé', 'Chacun ne voit que sa propre situation.'], ['statut', 'À jour ou non', 'Tout le monde voit qui est à jour, sans les montants.'], ['total', 'Transparence totale', 'Tout le monde voit le détail de chaque membre.']];
  const drawVis = () => { $('#viss').innerHTML = VIS.map(([k, t, d]) => `<button type="button" class="opt ${vis === k ? 'on' : ''}" data-v="${k}" role="radio" aria-checked="${vis === k}"><span class="radio"></span><span class="f"><b>${t}</b><span class="s">${d}</span></span></button>`).join(''); };
  drawMods(); drawVis();
  $('#mods').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mods[b.dataset.m] = !mods[b.dataset.m]; drawMods(); } };
  $('#viss').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { vis = b.dataset.v; drawVis(); } };
  $('#cf').onsubmit = async e => {
    e.preventDefault(); const b = $('#cb'); const er = $('#cer'); er.innerHTML = '';
    const name = $('#an').value.trim();
    if (name.length < 3) return er.innerHTML = '<div class="err">Indiquez le nom de l\'amicale.</div>';
    if (!['evenement', 'tranches', 'mensuel', 'exceptionnel'].some(k => mods[k])) return er.innerHTML = '<div class="err">Cochez au moins un type de cotisation.</div>';
    busy(b, true);
    try {
      const id = await rpc('jb_create_amicale', { p_name: name, p_short: $('#as').value, p_modules: mods, p_visibility: vis, p_wave: $('#wv').value, p_seuil: +$('#se').value || 3 });
      await loadMine(); toast('Amicale créée. Partagez le code d\'invitation !'); location.hash = `#/a/${id}/bureau`;
    } catch (err) { busy(b, false); er.innerHTML = `<div class="err">${esc(errMsg(err))}</div>`; }
  };
}

/* ---------- données partagées d'une amicale ---------- */
async function myDues() {
  const [cots, pays] = await Promise.all([
    q(sb.from('jb_cotisations').select('*').eq('amicale_id', S.a.id).eq('archived', false).order('created_at', { ascending: false })),
    q(sb.from('jb_payments').select('*').eq('amicale_id', S.a.id).eq('user_id', S.user.id).neq('status', 'rejete')),
  ]);
  const joined = new Date(S.me.joined_at).getTime() - 86400000;
  return cots.filter(c => new Date(c.created_at).getTime() >= joined).map(c => {
    const p = pays.find(x => x.cotisation_id === c.id);
    return { c, p, etat: !p ? 'du' : p.status === 'valide' ? (p.method === 'dispense' ? 'dispense' : 'paye') : 'attente' };
  });
}
function etatTag(etat) {
  return { du: '<span class="tag ko">À payer</span>', attente: '<span class="tag info">En validation</span>', paye: '<span class="tag ok">Payé</span>', dispense: '<span class="tag info">Dispensé</span>', a_valider: '<span class="tag gold">À valider</span>' }[etat] || '';
}
async function caisseTotals() {
  const rows = await rpc('jb_caisse', { a: S.a.id });
  const o = { banque: 0, wave: 0, especes: 0 }; (rows || []).forEach(r => o[r.account] = Number(r.solde)); o.total = o.banque + o.wave + o.especes; return o;
}

/* ---------- Accueil ---------- */
async function viewHome() {
  render(`${amTop('Jàmbaar', S.a.name)}<main class="pg"><div class="empty">Chargement…</div></main>${nav('')}`);
  const [dues, cx, ann] = await Promise.all([myDues(), caisseTotals(), q(sb.from('jb_annonces').select('*').eq('amicale_id', S.a.id).order('created_at', { ascending: false }).limit(3))]);
  const unpaid = dues.filter(d => d.etat === 'du'); const total = unpaid.reduce((s, d) => s + d.c.amount, 0);
  const recent = dues.filter(d => d.etat !== 'du').slice(0, 2);
  const b = badgeCache; const nb = b.adhesions + b.paiements + b.suggestions;
  render(`${amTop('Jàmbaar', S.a.name)}<main class="pg">
  <h1 style="font-size:24px">Bonjour, ${esc((S.profile.full_name || '').split(' ')[0])}</h1>
  ${isBureau() && nb ? `<a class="card night row" href="#/a/${S.a.id}/bureau" style="text-decoration:none">${I.shield}<span class="f"><b>Bureau</b><br><span class="small" style="color:#C9C2AC">${[b.adhesions && `${b.adhesions} adhésion(s)`, b.paiements && `${b.paiements} paiement(s) à valider`, b.suggestions && `${b.suggestions} message(s)`].filter(Boolean).join(' · ')}</span></span><span class="tag gold">${nb}</span></a>` : ''}
  <section class="card"><div class="row"><p class="lbl f">Ce que je dois</p><b style="color:${total ? 'var(--ko)' : 'var(--ok)'};font-size:20px">${F(total)}</b></div>
    ${unpaid.length || recent.length ? `<div>${[...unpaid, ...recent].map(d => `<div class="li"><div class="f"><b>${esc(d.c.title)}</b><span class="s">${KIND[d.c.kind]} · ${F(d.c.amount)}${d.c.due_date && d.etat === 'du' ? ` · avant le ${DS(d.c.due_date)}` : ''}</span></div>${d.etat === 'du' ? `<button class="btn sm gold" data-pay="${d.c.id}">Payer</button>` : etatTag(d.etat)}</div>`).join('')}</div>`
      : '<p class="muted" style="margin:8px 0 0">Aucune cotisation en cours. Vous êtes à jour.</p>'}
    ${unpaid.length > 1 ? `<button class="btn gold" data-pay="${unpaid[0].c.id}" style="margin-top:8px">Payer par Wave</button>` : ''}
  </section>
  <a class="card dark row" href="#/a/${S.a.id}/caisse" style="text-decoration:none"><span class="f"><p class="lbl">Caisse de l'amicale</p><span class="big">${F(cx.total)}</span><span class="small" style="color:#D8D2BE">Visible par tous les membres</span></span><span class="btn sm" style="background:var(--night);color:#fff">Détail</span></a>
  <section class="card"><p class="lbl">Nouvelles</p>${ann.length ? ann.map(n => `<div class="li"><div class="f"><b>${esc(n.title)}</b><span class="s">${esc(n.body).slice(0, 140)}${n.body.length > 140 ? '…' : ''}</span><span class="s">${D(n.created_at)}</span></div></div>`).join('') : '<p class="muted" style="margin:6px 0 0">Pas encore d\'annonce.</p>'}
  <a href="#/a/${S.a.id}/amicale" class="small">Voir l'amicale ›</a></section>
  </main>${nav('')}`);
  bindPay();
}
function bindPay() { $$('[data-pay]').forEach(b => b.onclick = () => payFlow(b.dataset.pay)); }
async function payFlow(cid) {
  const c = await q(sb.from('jb_cotisations').select('*').eq('id', cid).single());
  const wave = S.a.wave_number;
  sheet('Payer par Wave', `<div class="card"><div class="kv"><span>${esc(c.title)}</span><b>${F(c.amount)}</b></div></div>
  <div class="steps">
    <div class="step"><div class="f"><b>Envoyez ${F(c.amount)} par Wave au numéro de la caisse</b>
      ${wave ? `<div class="copy"><span>${esc(wave)}</span><button class="btn sm olive" id="cp">Copier</button></div>` : '<div class="note">Le bureau n\'a pas encore indiqué le numéro Wave de la caisse. Demandez-le au trésorier.</div>'}</div></div>
    <div class="step"><div class="f"><label for="pp"><b>Numéro qui a payé</b></label><input id="pp" class="inp" type="tel" inputmode="tel" value="${esc(fmtPhone(S.profile.phone || ''))}"></div></div>
    <div class="step"><div class="f"><label for="pr"><b>ID de la transaction Wave</b></label><input id="pr" class="inp" placeholder="Ex. T_8KF2…" autocapitalize="characters"><span class="small muted">Il figure dans le reçu Wave, après le paiement.</span></div></div>
  </div><div id="per"></div><button class="btn gold" id="pok">J'ai payé : envoyer au trésorier</button>
  <p class="small muted" style="margin:0">Le trésorier vérifie le paiement, puis votre cotisation passe à « Payé ».</p>`, pn => {
    const cp = $('#cp', pn); if (cp) cp.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(wave); toast('Numéro copié'); };
    $('#pok', pn).onclick = async () => {
      const b = $('#pok', pn); busy(b, true);
      try { await rpc('jb_declare_payment', { c: cid, p_phone: $('#pp', pn).value, p_ref: $('#pr', pn).value }); closeSheet(); toast('Paiement envoyé au trésorier'); route(); }
      catch (e) { busy(b, false); $('#per', pn).innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; }
    };
  });
}

/* ---------- Situation ---------- */
async function viewSituation() {
  render(`${amTop('Situation', 'Ma situation')}<main class="pg"><div class="empty">Chargement…</div></main>${nav('situation')}`);
  const [dues, sit] = await Promise.all([myDues(), rpc('jb_situation', { a: S.a.id })]);
  const meRow = (sit || []).find(r => r.is_me) || {};
  const vis = S.a.visibility; const seuil = S.a.modules && S.a.modules.exclusion ? S.a.exclusion_seuil : 0;
  const others = (sit || []).filter(r => !r.is_me);
  const visTxt = { prive: 'Votre amicale a choisi : chacun ne voit que sa situation.', statut: 'Votre amicale a choisi : on voit qui est à jour, sans les montants.', total: 'Votre amicale a choisi la transparence totale.' }[vis];
  render(`${amTop('Situation', 'Ma situation')}<main class="pg">
  <section class="card"><p class="lbl">Mon bilan</p><div class="grid2" style="margin-top:8px">
    <div><span class="muted small">Déjà payé</span><div class="big" style="font-size:22px;color:var(--ok)">${F(meRow.montant_paye)}</div></div>
    <div><span class="muted small">Reste à payer</span><div class="big" style="font-size:22px;color:${meRow.montant_du ? 'var(--ko)' : 'var(--ok)'}">${F(meRow.montant_du)}</div></div></div>
    ${seuil && meRow.nb_dus >= seuil ? `<div class="err" style="margin-top:8px">${meRow.nb_dus} impayés : la règle de l'amicale prévoit l'exclusion à partir de ${seuil}. Contactez le bureau.</div>` : ''}</section>
  <p class="lbl">Mes cotisations</p>
  <div class="list">${dues.length ? dues.map(d => `<div class="li"><div class="f"><b>${esc(d.c.title)}</b><span class="s">${KIND[d.c.kind]} · ${F(d.c.amount)}${d.p && d.p.validated_at ? ` · le ${DS(d.p.validated_at)}` : ''}${d.p && d.p.method === 'dispense' && d.p.motif ? ` · ${esc(d.p.motif)}` : ''}</span></div>${d.etat === 'du' ? `<button class="btn sm gold" data-pay="${d.c.id}">Payer</button>` : etatTag(d.etat)}</div>`).join('') : '<div class="empty">Aucune cotisation pour l\'instant.</div>'}</div>
  ${vis !== 'prive' || isBureau() ? `<p class="lbl">Les membres</p><p class="muted small" style="margin:-8px 0 0">${isBureau() ? 'Vue du bureau : vous voyez tout.' : visTxt}</p>
  <div class="list">${others.length ? others.map(r => `<div class="li"><span class="av">${esc(ini(r.full_name))}</span><div class="f"><b>${esc(r.full_name || 'Membre')}</b><span class="s">${ROLE[r.role]}${r.details_visibles && r.nb_dus ? ` · ${r.nb_dus} impayé(s)` : ''}</span></div>${r.a_jour === null ? '' : r.a_jour ? '<span class="tag ok">À jour</span>' : `<span class="tag ${seuil && r.nb_dus >= seuil ? 'red' : 'ko'}">${r.details_visibles ? F(r.montant_du) + ' dus' : 'Pas à jour'}</span>`}</div>`).join('') : '<div class="empty">Pas encore d\'autres membres.</div>'}</div>` : `<div class="note">${visTxt}</div>`}
  </main>${nav('situation')}`);
  bindPay();
}

/* ---------- Caisse ---------- */
async function viewCaisse() {
  render(`${amTop('Caisse', 'La caisse')}<main class="pg"><div class="empty">Chargement…</div></main>${nav('caisse')}`);
  const [cx, mv] = await Promise.all([caisseTotals(), q(sb.from('jb_mouvements').select('*').eq('amicale_id', S.a.id).order('op_date', { ascending: false }).order('created_at', { ascending: false }).limit(200))]);
  const now = new Date(); const m0 = new Date(now.getFullYear(), now.getMonth(), 1);
  const ofMonth = mv.filter(x => new Date(x.op_date) >= m0);
  const ins = ofMonth.filter(x => x.type === 'entree').reduce((s, x) => s + x.amount, 0);
  const outs = ofMonth.filter(x => x.type === 'depense').reduce((s, x) => s + x.amount, 0);
  const ACC = { banque: 'Banque', wave: 'Wave', especes: 'Espèces' };
  render(`${amTop('Caisse', 'La caisse')}<main class="pg">
  <section class="card dark"><p class="lbl">Solde disponible</p><div class="big">${F(cx.total)}</div>
    <div class="grid2" style="margin-top:8px">${['banque', 'wave', 'especes'].filter(k => cx[k] || k !== 'especes').map(k => `<div class="mini"><p class="lbl">${ACC[k]}</p><b>${F(cx[k])}</b></div>`).join('')}</div></section>
  <div class="grid2"><div class="card"><span class="muted small">Entrées · ${MOIS[now.getMonth()]}</span><div class="amt in" style="font-size:18px">+ ${F(ins)}</div></div>
    <div class="card"><span class="muted small">Dépenses · ${MOIS[now.getMonth()]}</span><div class="amt out" style="font-size:18px">− ${F(outs)}</div></div></div>
  ${can('dep') ? `<div class="grid2"><button class="btn olive" data-mv="depense">+ Dépense</button><button class="btn ghost" data-mv="entree">+ Autre entrée</button></div>` : ''}
  <p class="lbl">Derniers mouvements</p>
  <div class="list">${mv.length ? mv.map(x => `<div class="li"><div class="f"><b>${esc(x.label)}</b><span class="s">${DS(x.op_date)} · ${ACC[x.account]}</span></div><span class="amt ${x.type === 'entree' ? 'in' : 'out'}">${x.type === 'entree' ? '+' : '−'} ${F(x.amount)}</span>${can('dep') && !x.payment_id ? `<button class="x" style="width:34px;height:34px;font-size:16px" aria-label="Supprimer" data-del="${x.id}">×</button>` : ''}</div>`).join('') : '<div class="empty">Aucun mouvement pour l\'instant.</div>'}</div>
  <p class="small muted" style="text-align:center;margin:0">Chaque membre voit les mêmes chiffres que le trésorier.</p>
  </main>${nav('caisse')}`);
  $$('[data-mv]').forEach(b => b.onclick = () => mvForm(b.dataset.mv));
  $$('[data-del]').forEach(b => b.onclick = async () => {
    if (!await confirmBox('Supprimer ce mouvement ?', 'Le solde de la caisse sera recalculé.', 'Supprimer', true)) return;
    try { await rpc('jb_delete_mouvement', { m: b.dataset.del }); toast('Supprimé'); viewCaisse(); } catch (e) { toast(errMsg(e)); }
  });
}
function mvForm(type) {
  sheet(type === 'depense' ? 'Nouvelle dépense' : 'Autre entrée', `
  <div class="fld"><label for="ml">${type === 'depense' ? 'Motif' : 'Origine'}</label><input id="ml" class="inp" placeholder="${type === 'depense' ? 'Ex. Remise au marié, frais bancaires' : 'Ex. Don, report de l\'ancienne caisse'}"></div>
  <div class="fld"><label for="ma">Montant (F CFA)</label><input id="ma" class="inp" type="number" inputmode="numeric" min="1"></div>
  <div class="fld"><label for="mc">Compte</label><select id="mc" class="inp"><option value="wave">Wave</option><option value="banque">Banque</option><option value="especes">Espèces</option></select></div>
  <div class="fld"><label for="md">Date</label><input id="md" class="inp" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
  <div id="mer"></div><button class="btn olive" id="mok">Enregistrer</button>`, pn => {
    $('#mok', pn).onclick = async () => {
      const b = $('#mok', pn); busy(b, true);
      try { await rpc('jb_add_mouvement', { a: S.a.id, p_type: type, p_amount: parseInt($('#ma', pn).value, 10), p_label: $('#ml', pn).value, p_account: $('#mc', pn).value, p_date: $('#md', pn).value || null }); closeSheet(); toast('Enregistré'); viewCaisse(); }
      catch (e) { busy(b, false); $('#mer', pn).innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; }
    };
  });
}

/* ---------- Amicale : nouvelles, documents, membres ---------- */
async function viewAmicale(tab) {
  const T = [['nouvelles', 'Nouvelles'], ['documents', 'Documents'], ['membres', 'Membres']];
  const head = `${amTop('Amicale', S.a.name)}<main class="pg"><div class="chips" role="tablist">${T.map(([k, l]) => `<a class="chip ${tab === k ? 'on' : ''}" role="tab" aria-selected="${tab === k}" href="#/a/${S.a.id}/amicale/${k}" style="display:grid;place-items:center;text-decoration:none">${l}</a>`).join('')}</div>`;
  render(head + `<div class="empty">Chargement…</div></main>${nav('amicale')}`);
  let body = '';
  if (tab === 'documents') {
    const docs = await q(sb.from('jb_documents').select('*').eq('amicale_id', S.a.id).order('pinned', { ascending: false }).order('created_at', { ascending: false }));
    body = `<div class="list">${docs.length ? docs.map(d => `<div class="li"><span class="av" style="border-radius:10px">${d.mime.startsWith('image/') ? I.img : I.doc}</span><button class="f" style="background:none;border:0;text-align:left;padding:0" data-open="${d.id}"><b>${esc(d.title)}</b><span class="s">${DOCCAT[d.category]} · ${D(d.created_at)}</span></button>${d.pinned ? '<span class="tag gold">Officiel</span>' : ''}${can('pub') ? `<button class="x" style="width:34px;height:34px;font-size:16px" aria-label="Supprimer" data-deld="${d.id}">×</button>` : ''}</div>`).join('') : '<div class="empty">Aucun document pour l\'instant.</div>'}</div>
    ${can('pub') ? '<button class="btn dash" id="adddoc">+ Ajouter un document</button>' : ''}<p class="small muted" style="text-align:center;margin:0">Seuls les membres de l'amicale voient ces documents.</p>`;
    render(head + body + `</main>${nav('amicale')}`);
    $$('[data-open]').forEach(b => b.onclick = async () => {
      const d = docs.find(x => x.id === b.dataset.open);
      const { data, error } = await sb.storage.from('jambaar-docs').createSignedUrl(d.path, 600);
      if (error) return toast(errMsg(error)); window.open(data.signedUrl, '_blank', 'noopener');
    });
    $$('[data-deld]').forEach(b => b.onclick = async () => {
      if (!await confirmBox('Supprimer ce document ?', 'Il ne sera plus visible par les membres.', 'Supprimer', true)) return;
      try { const path = await rpc('jb_delete_document', { d: b.dataset.deld }); await sb.storage.from('jambaar-docs').remove([path]); toast('Supprimé'); viewAmicale('documents'); } catch (e) { toast(errMsg(e)); }
    });
    const ad = $('#adddoc'); if (ad) ad.onclick = docForm;
  } else if (tab === 'membres') {
    const mem = await q(sb.from('jb_members').select('user_id,role,status,joined_at,profile:jb_profiles(full_name)').eq('amicale_id', S.a.id).eq('status', 'actif'));
    const order = { president: 0, tresorier: 1, gestionnaire: 2, membre: 3 };
    mem.sort((x, y) => order[x.role] - order[y.role] || (x.profile?.full_name || '').localeCompare(y.profile?.full_name || ''));
    body = `<p class="muted small" style="margin:0">${mem.length} membre(s) actif(s)</p><div class="list">${mem.map(m => `<div class="li"><span class="av">${esc(ini(m.profile?.full_name))}</span><div class="f"><b>${esc(m.profile?.full_name || 'Membre')}</b><span class="s">Depuis ${D(m.joined_at)}</span></div>${m.role !== 'membre' ? `<span class="tag ${m.role === 'gestionnaire' ? '' : 'gold'}">${ROLE[m.role]}</span>` : ''}</div>`).join('')}</div>`;
    render(head + body + `</main>${nav('amicale')}`);
  } else {
    const ann = await q(sb.from('jb_annonces').select('*,author:jb_profiles(full_name)').eq('amicale_id', S.a.id).order('created_at', { ascending: false }).limit(50));
    body = `${can('pub') ? '<button class="btn olive" id="addann">+ Publier une annonce</button>' : ''}
    ${ann.length ? ann.map(n => `<article class="card"><div class="row"><h3 class="f" style="font-size:17px">${esc(n.title)}</h3>${can('pub') ? `<button class="x" style="width:34px;height:34px;font-size:16px" aria-label="Supprimer" data-dela="${n.id}">×</button>` : ''}</div><p style="margin:6px 0;white-space:pre-line">${esc(n.body)}</p><p class="small muted" style="margin:0">Publié par ${esc(n.author?.full_name || 'le bureau')} · ${D(n.created_at)}</p></article>`).join('') : '<div class="card empty">Pas encore d\'annonce.</div>'}`;
    render(head + body + `</main>${nav('amicale')}`);
    const aa = $('#addann'); if (aa) aa.onclick = annForm;
    $$('[data-dela]').forEach(b => b.onclick = async () => {
      if (!await confirmBox('Supprimer cette annonce ?', '', 'Supprimer', true)) return;
      try { await rpc('jb_delete_annonce', { n: b.dataset.dela }); viewAmicale('nouvelles'); } catch (e) { toast(errMsg(e)); }
    });
  }
}
function annForm() {
  sheet('Publier une annonce', `<div class="fld"><label for="nt">Titre</label><input id="nt" class="inp" placeholder="Ex. Assemblée générale samedi 10 h"></div>
  <div class="fld"><label for="nb">Message</label><textarea id="nb" class="inp" placeholder="Détails, lieu, contacts…"></textarea></div>
  <div id="ner"></div><button class="btn olive" id="nok">Publier pour toute l'amicale</button>`, pn => {
    $('#nok', pn).onclick = async () => {
      const b = $('#nok', pn); busy(b, true);
      try { await rpc('jb_post_annonce', { a: S.a.id, p_title: $('#nt', pn).value, p_body: $('#nb', pn).value }); closeSheet(); toast('Annonce publiée'); viewAmicale('nouvelles'); }
      catch (e) { busy(b, false); $('#ner', pn).innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; }
    };
  });
}
function docForm() {
  sheet('Ajouter un document', `<div class="fld"><label for="dt">Titre</label><input id="dt" class="inp" placeholder="Ex. Statuts de l'amicale"></div>
  <div class="fld"><label for="dc">Catégorie</label><select id="dc" class="inp">${Object.entries(DOCCAT).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div>
  <div class="fld"><label for="df">Fichier (PDF, image, Word, Excel · 10 Mo max)</label><input id="df" class="inp" type="file" accept=".pdf,image/*,.docx,.xlsx"></div>
  <button type="button" class="opt" id="dpin" aria-pressed="false"><span class="box"></span><span class="f"><b>Document officiel</b><span class="s">Épinglé en haut de la liste</span></span></button>
  <div id="der"></div><button class="btn olive" id="dok">Ajouter</button>`, pn => {
    let pin = false; $('#dpin', pn).onclick = e => { pin = !pin; e.currentTarget.classList.toggle('on', pin); e.currentTarget.querySelector('.box').innerHTML = pin ? I.check : ''; };
    $('#dok', pn).onclick = async () => {
      const f = $('#df', pn).files[0]; const er = $('#der', pn); const t = $('#dt', pn).value.trim();
      if (!f) return er.innerHTML = '<div class="err">Choisissez un fichier.</div>';
      if (f.size > 10 * 1024 * 1024) return er.innerHTML = '<div class="err">Fichier trop lourd (10 Mo maximum).</div>';
      if (t.length < 2) return er.innerHTML = '<div class="err">Indiquez un titre.</div>';
      const b = $('#dok', pn); busy(b, true, 'Envoi en cours…');
      const ext = (f.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5);
      const path = `${S.a.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      try {
        const up = await sb.storage.from('jambaar-docs').upload(path, f, { contentType: f.type || undefined, upsert: false }); if (up.error) throw up.error;
        await rpc('jb_add_document', { a: S.a.id, p_title: t, p_category: $('#dc', pn).value, p_path: path, p_mime: f.type || '', p_size: f.size, p_pinned: pin });
        closeSheet(); toast('Document ajouté'); viewAmicale('documents');
      } catch (e) { busy(b, false); er.innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; }
    };
  });
}

/* ---------- Compte ---------- */
function viewCompte() {
  render(`${amTop('Mon compte', S.profile.full_name || 'Mon compte', `#/a/${S.a.id}`)}<main class="pg nonav">
  <section class="card"><p class="lbl">Profil</p><div class="kv"><span>Nom</span><b>${esc(S.profile.full_name)}</b></div><div class="kv"><span>Téléphone</span><b>${esc(fmtPhone(S.profile.phone))}</b></div>
    <div class="kv"><span>Rôle dans ${esc(S.a.name)}</span><b>${ROLE[S.me.role]}</b></div><button class="btn ghost" id="ren" style="margin-top:8px">Modifier mon nom</button></section>
  <section class="card"><h3 style="font-size:18px">Une idée, une remarque ?</h3><p class="muted" style="margin:4px 0 10px">Votre avis nous aide à améliorer Jàmbaar. Chaque message est lu.</p><button class="btn gold" id="sug">Envoyer une suggestion</button></section>
  <a class="btn ghost" href="#/">${I.swap} Changer d'amicale</a>
  ${installHtml()}
  <button class="btn danger" id="lv">Quitter cette amicale</button>
  <button class="btn ghost" id="lo">Se déconnecter</button>
  <p class="small muted" style="text-align:center">Application indépendante, non affiliée aux Forces de défense et de sécurité.</p></main>`);
  $('#lo').onclick = logout; $('#sug').onclick = suggestForm; bindInstall();
  $('#ren').onclick = async () => {
    const v = await askText('Mon nom', 'Prénom et nom', S.profile.full_name); if (!v) return;
    try { await q(sb.from('jb_profiles').update({ full_name: v.slice(0, 80) }).eq('id', S.user.id)); S.profile.full_name = v; toast('Nom mis à jour'); viewCompte(); } catch (e) { toast(errMsg(e)); }
  };
  $('#lv').onclick = async () => {
    if (!await confirmBox('Quitter l\'amicale ?', `Vous ne verrez plus la caisse ni les documents de ${esc(S.a.name)}. Pour revenir, il faudra une nouvelle validation du bureau.`, 'Quitter', true)) return;
    try { await rpc('jb_leave', { a: S.a.id }); await loadMine(); location.hash = '#/'; } catch (e) { toast(errMsg(e)); }
  };
}
function suggestForm() {
  let target = 'jambaar', kind = 'idee';
  sheet('Une idée, une remarque ?', `<p class="lbl">À qui ?</p><div class="grid2" id="tg"></div><p class="lbl">Type</p><div class="chips" id="kd"></div>
  <div class="fld"><label for="sm">Votre message</label><textarea id="sm" class="inp" placeholder="Ex. : pouvoir payer ma cotisation directement depuis l'application"></textarea></div>
  <div id="ser"></div><button class="btn gold" id="sok">Envoyer</button><p class="small muted" id="snote" style="text-align:center;margin:0"></p>`, pn => {
    const draw = () => {
      $('#tg', pn).innerHTML = [['jambaar', 'L\'équipe Jàmbaar', 'L\'application'], ['bureau', 'Le bureau', 'Mon amicale']].map(([k, t, s]) => `<button type="button" class="opt ${target === k ? 'on' : ''}" data-t="${k}" style="min-height:64px"><span class="f"><b>${t}</b><span class="s">${s}</span></span></button>`).join('');
      $('#kd', pn).innerHTML = [['idee', 'Idée'], ['probleme', 'Problème'], ['autre', 'Autre']].map(([k, l]) => `<button type="button" class="chip ${kind === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('');
      $('#snote', pn).textContent = target === 'jambaar' ? 'Reçu par l\'équipe Jàmbaar, qui vous répondra.' : `Reçu par le président de ${S.a.name}.`;
    };
    draw();
    $('#tg', pn).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { target = b.dataset.t; draw(); } };
    $('#kd', pn).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { kind = b.dataset.k; draw(); } };
    $('#sok', pn).onclick = async () => {
      const b = $('#sok', pn); busy(b, true);
      try { await rpc('jb_send_suggestion', { a: S.a.id, p_target: target, p_kind: kind, p_message: $('#sm', pn).value }); closeSheet(); toast('Merci ! Message envoyé.'); }
      catch (e) { busy(b, false); $('#ser', pn).innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; }
    };
  });
}

/* ---------- Bureau ---------- */
async function viewBureau() {
  render(`${amTop('Bureau', 'Espace du bureau')}<main class="pg"><div class="empty">Chargement…</div></main>${nav('bureau')}`);
  const id = S.a.id;
  const [pend, toVal, cots, sugg, b] = await Promise.all([
    can('adh') ? q(sb.from('jb_members').select('user_id,joined_at,profile:jb_profiles(full_name,phone)').eq('amicale_id', id).eq('status', 'en_attente')) : [],
    can('pay') ? q(sb.from('jb_payments').select('*,profile:jb_profiles!jb_payments_user_id_fkey(full_name),cot:jb_cotisations(title)').eq('amicale_id', id).eq('status', 'declare').order('created_at')) : [],
    q(sb.from('jb_cotisations').select('*').eq('amicale_id', id).order('archived').order('created_at', { ascending: false })),
    isPres() ? q(sb.from('jb_suggestions').select('*,profile:jb_profiles(full_name)').eq('amicale_id', id).eq('target', 'bureau').order('created_at', { ascending: false }).limit(30)) : [],
    rpc('jb_badges', { a: id }),
  ]);
  badgeCache = (b && b[0]) || badgeCache;
  const nbMembers = (await q(sb.from('jb_members').select('user_id', { count: 'exact', head: false }).eq('amicale_id', id).eq('status', 'actif'))).length;
  const pays = can('pay') || can('disp') ? await q(sb.from('jb_payments').select('cotisation_id,amount,method').eq('amicale_id', id).eq('status', 'valide')) : [];
  const trialLeft = Math.ceil((new Date(S.a.trial_end) - new Date()) / 86400000);
  render(`${amTop('Bureau', 'Espace du bureau')}<main class="pg">
  ${S.a.status !== 'active' ? '<div class="err">Abonnement suspendu : les actions du bureau sont bloquées. Contactez l\'équipe Jàmbaar.</div>' : ''}
  ${isPres() && S.a.plan === 'essai' ? `<div class="note">Période d'essai : ${trialLeft > 0 ? `encore ${trialLeft} jour(s)` : 'terminée'}. Pour continuer, contactez l'équipe Jàmbaar au ${esc((CFG.contacts || [])[0] || '')}.</div>` : ''}
  <section class="card night"><p class="lbl">Code d'invitation</p><div class="row"><span class="big f" style="letter-spacing:2px">${esc(S.a.code)}</span>
    <a class="btn sm gold" href="https://wa.me/?text=${encodeURIComponent(`Rejoignez ${S.a.name} sur Jàmbaar : ouvrez ${location.origin + location.pathname} , créez votre compte, puis entrez le code ${S.a.code}`)}" target="_blank" rel="noopener">${I.wa} Partager</a></div>
    <span class="small" style="color:#C9C2AC">${nbMembers} membre(s) actif(s). Les nouveaux membres attendent votre validation.</span></section>
  ${can('adh') ? `<p class="lbl">Demandes d'adhésion (${pend.length})</p><div class="list">${pend.length ? pend.map(m => `<div class="li"><span class="av">${esc(ini(m.profile?.full_name))}</span><div class="f"><b>${esc(m.profile?.full_name)}</b><span class="s">${esc(fmtPhone(m.profile?.phone))} · ${D(m.joined_at)}</span></div><button class="btn sm olive" data-acc="${m.user_id}">Accepter</button><button class="x" aria-label="Refuser" data-ref="${m.user_id}">×</button></div>`).join('') : '<div class="empty">Aucune demande.</div>'}</div>` : ''}
  ${can('pay') ? `<p class="lbl">Paiements à valider (${toVal.length})</p><div class="list">${toVal.length ? toVal.map(p => `<div class="li"><div class="f"><b>${esc(p.profile?.full_name)} · ${F(p.amount)}</b><span class="s">${esc(p.cot?.title)} · Wave ${esc(fmtPhone(p.payer_phone))} · ID ${esc(p.wave_ref)}</span></div><button class="btn sm olive" data-val="${p.id}">Valider</button><button class="x" aria-label="Rejeter" data-rej="${p.id}">×</button></div>`).join('') : '<div class="empty">Rien à valider.</div>'}</div>
  <p class="small muted" style="margin:-6px 0 0">Vérifiez dans votre historique Wave que l'ID et le montant correspondent avant de valider.</p>` : ''}
  <div class="sec"><p class="lbl">Cotisations</p>${can('pay') ? '<button class="btn sm olive" id="newc">+ Nouvel appel</button>' : ''}</div>
  <div class="list">${cots.length ? cots.map(c => { const got = pays.filter(p => p.cotisation_id === c.id); const sum = got.reduce((s, p) => s + p.amount, 0); const exp = c.amount * nbMembers; const pct = exp ? Math.min(100, Math.round(100 * sum / exp)) : 0;
    return `<a class="li" href="#/a/${id}/cotisation/${c.id}" style="text-decoration:none;color:inherit"><div class="f"><b>${esc(c.title)}${c.archived ? ' · archivé' : ''}</b><span class="s">${KIND[c.kind]} · ${F(c.amount)} · ${got.length}/${nbMembers} à jour · ${F(sum)} reçus</span><div class="prog" style="margin-top:6px"><i style="width:${pct}%"></i></div></div><span aria-hidden="true">›</span></a>`; }).join('') : '<div class="empty">Aucun appel de cotisation. Créez le premier.</div>'}</div>
  ${isPres() ? `<p class="lbl">Réglages du président</p><div class="list">
    ${[['roles', 'Rôles et gestionnaires', 'Qui valide quoi'], ['visibilite', 'Ce que les membres voient', { prive: 'Privé', statut: 'À jour ou non', total: 'Transparence totale' }[S.a.visibility]], ['logo', 'Logo de l\'amicale', S.a.logo_path ? 'Logo importé' : 'Initiales affichées'], ['amicale', 'Nom, modules et numéro Wave', S.a.wave_number || 'Numéro Wave à renseigner']].map(([k, t, s]) => `<a class="li" href="#/a/${id}/reglages/${k}" style="text-decoration:none;color:inherit"><div class="f"><b>${t}</b><span class="s">${esc(s)}</span></div><span aria-hidden="true">›</span></a>`).join('')}</div>
  <p class="lbl">Messages au bureau (${sugg.filter(s => s.status === 'nouvelle').length} nouveau(x))</p><div class="list">${sugg.length ? sugg.map(s => `<div class="li"><div class="f"><b>${esc(s.profile?.full_name || 'Membre')} · ${({ idee: 'Idée', probleme: 'Problème', autre: 'Autre' })[s.kind]}</b><span class="s" style="white-space:pre-line">${esc(s.message)}</span>${s.reply ? `<span class="s" style="color:var(--ok)">Réponse : ${esc(s.reply)}</span>` : ''}</div>${s.status === 'nouvelle' ? `<button class="btn sm olive" data-sug="${s.id}">Répondre</button>` : '<span class="tag ok">Traité</span>'}</div>`).join('') : '<div class="empty">Aucun message.</div>'}</div>` : ''}
  </main>${nav('bureau')}`);
  const act = async (fn, args, ok) => { try { await rpc(fn, args); toast(ok); viewBureau(); } catch (e) { toast(errMsg(e)); } };
  $$('[data-acc]').forEach(b => b.onclick = () => act('jb_set_member_status', { a: id, u: b.dataset.acc, p_status: 'actif' }, 'Membre accepté'));
  $$('[data-ref]').forEach(b => b.onclick = async () => { if (await confirmBox('Refuser la demande ?', 'La personne ne pourra pas voir l\'amicale.', 'Refuser', true)) act('jb_set_member_status', { a: id, u: b.dataset.ref, p_status: 'refuse' }, 'Demande refusée'); });
  $$('[data-val]').forEach(b => b.onclick = () => { busy(b, true, '…'); act('jb_review_payment', { p: b.dataset.val, p_ok: true }, 'Paiement validé'); });
  $$('[data-rej]').forEach(b => b.onclick = async () => { const m = await askText('Rejeter le paiement', 'Motif (visible par le membre)', 'Ex. ID Wave introuvable'); if (m) act('jb_review_payment', { p: b.dataset.rej, p_ok: false, p_motif: m }, 'Paiement rejeté'); });
  $$('[data-sug]').forEach(b => b.onclick = async () => { const r = await askText('Répondre', 'Votre réponse', '', true); if (r !== null) act('jb_answer_suggestion', { s: b.dataset.sug, p_reply: r || '', p_done: true }, 'Réponse enregistrée'); });
  const nc = $('#newc'); if (nc) nc.onclick = cotForm;
}
function cotForm() {
  const mods = S.a.modules || {};
  const kinds = [['evenement', 'Événement'], ['tranche', 'Tranche'], ['mensuel', 'Mensualité'], ['exceptionnel', 'Exceptionnelle']]
    .filter(([k]) => mods[k === 'tranche' ? 'tranches' : k]);
  if (!kinds.length) kinds.push(['evenement', 'Événement']);
  let kind = kinds[0][0];
  sheet('Nouvel appel de cotisation', `<p class="lbl">Type</p><div class="chips" id="kk"></div>
  <div class="fld"><label for="ct">Intitulé</label><input id="ct" class="inp" placeholder=""></div>
  <div class="fld"><label for="ca">Montant par membre (F CFA)</label><input id="ca" class="inp" type="number" inputmode="numeric" min="1"></div>
  <div class="fld"><label for="cd2">À payer avant le (facultatif)</label><input id="cd2" class="inp" type="date"></div>
  <div class="fld"><label for="cx">Détails (facultatif)</label><input id="cx" class="inp" placeholder="Ex. lieu et date de la cérémonie"></div>
  <div id="cer2"></div><button class="btn olive" id="cok">Créer et prévenir les membres</button>`, pn => {
    const ph = { evenement: 'Ex. Mariage d\'Ibrahima S.', tranche: `Ex. Tranche 1 · ${new Date().getFullYear()}`, mensuel: `Ex. Cotisation de ${MOIS[new Date().getMonth()]} ${new Date().getFullYear()}`, exceptionnel: 'Ex. Achat de chaises pour le foyer' };
    const draw = () => { $('#kk', pn).innerHTML = kinds.map(([k, l]) => `<button type="button" class="chip ${kind === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join(''); $('#ct', pn).placeholder = ph[kind]; };
    draw(); $('#kk', pn).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { kind = b.dataset.k; draw(); } };
    $('#cok', pn).onclick = async () => {
      const b = $('#cok', pn); busy(b, true);
      try {
        const title = $('#ct', pn).value.trim(); const amount = parseInt($('#ca', pn).value, 10);
        const c = await rpc('jb_create_cotisation', { a: S.a.id, p_kind: kind, p_title: title, p_amount: amount, p_due: $('#cd2', pn).value || null, p_details: $('#cx', pn).value });
        const msg = `📢 ${S.a.name}\nNouvel appel : ${title}\nMontant : ${F(amount)} par membre${$('#cd2', pn).value ? `, avant le ${DS($('#cd2', pn).value)}` : ''}.\nPayez par Wave au ${S.a.wave_number || '(numéro de la caisse)'} puis déclarez votre paiement dans Jàmbaar : ${location.origin + location.pathname}`;
        sheet('Appel créé', `<p style="margin:0">Prévenez les membres dans le groupe WhatsApp de l'amicale :</p><div class="card small" style="white-space:pre-line">${esc(msg)}</div>
          <a class="btn olive" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I.wa} Partager sur WhatsApp</a><a class="btn ghost" href="#/a/${S.a.id}/cotisation/${c}">Voir le suivi</a>`);
      } catch (e) { busy(b, false); $('#cer2', pn).innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; }
    };
  });
}

/* ---------- Suivi d'un appel de cotisation ---------- */
async function viewCotisation(cid) {
  const back = `#/a/${S.a.id}/bureau`;
  render(`${amTop('Suivi', 'Cotisation', back)}<main class="pg nonav"><div class="empty">Chargement…</div></main>`);
  const [c, rows] = await Promise.all([q(sb.from('jb_cotisations').select('*').eq('id', cid).single()), rpc('jb_cotisation_detail', { c: cid })]);
  let filt = 'tous', search = '';
  const draw = () => {
    const all = rows || []; const ok = all.filter(r => r.etat === 'paye' || r.etat === 'dispense');
    const got = all.filter(r => r.etat === 'paye').reduce((s, r) => s + (r.amount || 0), 0); const exp = c.amount * all.length;
    const pct = exp ? Math.round(100 * got / exp) : 0;
    let list = all;
    if (filt === 'paye') list = all.filter(r => r.etat === 'paye' || r.etat === 'dispense');
    if (filt === 'relance') list = all.filter(r => r.etat === 'du');
    if (filt === 'valider') list = all.filter(r => r.etat === 'a_valider');
    if (search) list = list.filter(r => (r.full_name + ' ' + r.phone).toLowerCase().includes(search.toLowerCase()));
    const relMsg = r => `Bonjour ${(r.full_name || '').split(' ')[0]}, petit rappel de ${S.a.name} : la cotisation « ${c.title} » (${F(c.amount)}) est en attente. Payez par Wave au ${S.a.wave_number || 'numéro de la caisse'} puis déclarez-le dans Jàmbaar. Merci !`;
    $('main').innerHTML = `
    <section class="card"><div class="row"><div style="width:64px;height:64px;border-radius:50%;background:conic-gradient(var(--olive) ${pct * 3.6}deg,#E6E1D2 0);display:grid;place-items:center;flex:none"><span style="width:50px;height:50px;border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:14px">${pct} %</span></div>
      <div class="f"><b style="font-size:18px">${F(got)} reçus</b><div class="muted small">sur ${F(exp)} · ${ok.length}/${all.length} à jour</div><div class="muted small">${esc(c.title)} · ${F(c.amount)}${c.due_date ? ` · avant le ${DS(c.due_date)}` : ''}</div></div></div></section>
    <div class="chips">${[['tous', `Tous · ${all.length}`], ['valider', 'À valider'], ['paye', 'Payé'], ['relance', 'À relancer']].map(([k, l]) => `<button class="chip ${filt === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
    <input class="inp" id="srch" placeholder="Chercher un nom ou un numéro" value="${esc(search)}">
    <div class="list">${list.length ? list.map(r => `<div class="li"><span class="av">${esc(ini(r.full_name))}</span><div class="f"><b>${esc(r.full_name)}</b><span class="s">${r.etat === 'paye' ? `Payé${r.validated_at ? ' le ' + DS(r.validated_at) : ''}${r.validated_by_name ? ' · validé par ' + esc(r.validated_by_name) : ''}` : r.etat === 'dispense' ? `Dispensé · ${esc(r.motif)}` : r.etat === 'a_valider' ? `Wave ${esc(fmtPhone(r.payer_phone))} · ID ${esc(r.wave_ref)}` : 'Pas encore payé'}</span></div>
      ${r.etat === 'a_valider' && can('pay') ? `<button class="btn sm olive" data-v="${r.payment_id}">Valider</button>` : ''}
      ${r.etat === 'du' ? `<button class="btn sm ghost" data-act="${r.user_id}">Gérer</button>` : ''}
      ${r.etat === 'paye' || r.etat === 'dispense' ? `<button class="tag ${r.etat === 'paye' ? 'ok' : 'info'}" style="border:0" data-cancel="${r.payment_id}" data-etat="${r.etat}">${r.etat === 'paye' ? '✓ Payé' : 'Dispensé'}</button>` : ''}
      ${r.etat === 'du' && r.phone ? `<a class="ib" style="background:#E6EBDD;color:var(--olive);width:40px;height:40px" href="${waLink(r.phone, relMsg(r))}" target="_blank" rel="noopener" aria-label="Relancer sur WhatsApp">${I.wa}</a>` : ''}</div>`).join('') : '<div class="empty">Personne dans cette liste.</div>'}</div>
    <button class="btn ghost" id="csv">Télécharger la liste (Excel)</button>
    ${can('pay') ? `<button class="btn ${c.archived ? 'ghost' : 'gold'}" id="arch">${c.archived ? 'Désarchiver' : 'Clôturer et archiver'}</button>` : ''}`;
    $$('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; draw(); });
    const si = $('#srch'); si.oninput = () => { search = si.value; const pos = si.selectionStart; draw(); const n = $('#srch'); n.focus(); n.setSelectionRange(pos, pos); };
    $$('[data-v]').forEach(b => b.onclick = async () => { busy(b, true, '…'); try { await rpc('jb_review_payment', { p: b.dataset.v, p_ok: true }); toast('Paiement validé'); viewCotisation(cid); } catch (e) { toast(errMsg(e)); busy(b, false); } });
    $$('[data-act]').forEach(b => b.onclick = () => memberActions(c, all.find(r => r.user_id === b.dataset.act)));
    $$('[data-cancel]').forEach(b => b.onclick = async () => {
      if (!(can('pay') || (b.dataset.etat === 'dispense' && can('disp')))) return;
      if (!await confirmBox('Annuler ?', b.dataset.etat === 'paye' ? 'Le paiement sera annulé et retiré de la caisse.' : 'La dispense sera annulée.', 'Annuler la validation', true)) return;
      try { await rpc('jb_cancel_payment', { p: b.dataset.cancel }); toast('Annulé'); viewCotisation(cid); } catch (e) { toast(errMsg(e)); }
    });
    $('#csv').onclick = () => {
      const L = { paye: 'Payé', dispense: 'Dispensé', a_valider: 'À valider', du: 'À payer' };
      const lines = [['Nom', 'Téléphone', 'État', 'Montant', 'Moyen', 'Réf. Wave', 'Validé par', 'Date'].join(';')]
        .concat(all.map(r => [r.full_name, r.phone, L[r.etat], r.amount || '', r.method || '', r.wave_ref || '', r.validated_by_name || '', r.validated_at ? DS(r.validated_at) : ''].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')));
      const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${c.title.replace(/[^\p{L}\p{N} _-]/gu, '')}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    const ar = $('#arch'); if (ar) ar.onclick = async () => { try { await rpc('jb_archive_cotisation', { c: cid, p_archived: !c.archived }); toast(c.archived ? 'Désarchivé' : 'Archivé'); location.hash = back; } catch (e) { toast(errMsg(e)); } };
  };
  render(`${amTop('Suivi', c.title, back)}<main class="pg nonav"></main>`); draw();
}
function memberActions(c, r) {
  sheet(r.full_name || 'Membre', `<p class="muted" style="margin:0">${esc(c.title)} · ${F(c.amount)}</p>
  ${can('pay') ? `<p class="lbl">Paiement reçu hors application</p><div class="grid2"><button class="btn olive" data-m="especes">Espèces</button><button class="btn olive" data-m="banque">Banque</button></div><button class="btn ghost" data-m="wave">Wave (vérifié par vous)</button>` : ''}
  ${can('disp') ? `<p class="lbl">Dispense</p><button class="btn ghost" id="disp">Dispenser ce membre</button><p class="small muted" style="margin:0">Ex. nouveau membre arrivé après l'événement, cas social. Compte comme « à jour », sans entrée en caisse.</p>` : ''}`, pn => {
    $$('[data-m]', pn).forEach(b => b.onclick = async () => { busy(b, true, '…'); try { await rpc('jb_record_payment', { c: c.id, u: r.user_id, p_method: b.dataset.m, p_amount: null }); closeSheet(); toast('Paiement enregistré'); viewCotisation(c.id); } catch (e) { busy(b, false); toast(errMsg(e)); } });
    const d = $('#disp', pn); if (d) d.onclick = async () => { const m = await askText('Dispense', 'Motif', 'Ex. Nouveau membre'); if (!m) return; try { await rpc('jb_dispense', { c: c.id, u: r.user_id, p_motif: m }); toast('Membre dispensé'); viewCotisation(c.id); } catch (e) { toast(errMsg(e)); } };
  });
}

/* ---------- Réglages du président ---------- */
async function viewReglages(k) {
  const back = `#/a/${S.a.id}/bureau`; const id = S.a.id;
  if (k === 'roles') {
    const mem = await q(sb.from('jb_members').select('user_id,role,perms,profile:jb_profiles(full_name,phone)').eq('amicale_id', id).eq('status', 'actif'));
    const order = { president: 0, tresorier: 1, gestionnaire: 2, membre: 3 };
    mem.sort((x, y) => order[x.role] - order[y.role] || (x.profile?.full_name || '').localeCompare(y.profile?.full_name || ''));
    render(`${topBar({ kicker: 'Réglages · président', title: 'Rôles et gestionnaires', back })}<main class="pg nonav">
    <p class="muted" style="margin:0">Touchez un membre pour le nommer trésorier ou gestionnaire et choisir ce qu'il peut valider.</p>
    <div class="list">${mem.map(m => { const n = m.role === 'president' ? 5 : PERMS.filter(([p]) => (m.perms || {})[p]).length;
      return `<button class="li" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-u="${m.user_id}" ${m.role === 'president' ? 'disabled' : ''}><span class="av">${esc(ini(m.profile?.full_name))}</span><span class="f"><b>${esc(m.profile?.full_name)}${m.user_id === S.user.id ? ' (vous)' : ''}</b><span class="s">${m.role === 'membre' ? 'Aucun droit' : n === 5 ? 'Tous les droits' : `${n} droit${n > 1 ? 's' : ''} sur 5`}</span></span><span class="tag ${m.role === 'membre' ? '' : 'gold'}">${ROLE[m.role]}</span></button>`; }).join('')}</div>
    <p class="small muted" style="margin:0">Seul le président nomme ou retire un gestionnaire. Chaque validation garde le nom de la personne qui l'a faite.</p>
    <button class="btn ghost" id="tp">Transmettre la présidence</button></main>`);
    $$('[data-u]').forEach(b => b.onclick = () => roleForm(mem.find(m => m.user_id === b.dataset.u)));
    $('#tp').onclick = () => {
      const others = mem.filter(m => m.user_id !== S.user.id);
      if (!others.length) return toast('Aucun autre membre actif');
      sheet('Transmettre la présidence', `<p class="muted" style="margin:0">Le nouveau président aura tous les droits. Vous redeviendrez simple membre.</p><div class="list">${others.map(m => `<button class="li" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-np="${m.user_id}"><span class="av">${esc(ini(m.profile?.full_name))}</span><span class="f"><b>${esc(m.profile?.full_name)}</b></span></button>`).join('')}</div>`, pn => {
        $$('[data-np]', pn).forEach(b => b.onclick = async () => {
          const m = others.find(x => x.user_id === b.dataset.np);
          if (!await confirmBox('Confirmer', `${esc(m.profile?.full_name)} devient président de ${esc(S.a.name)}.`, 'Transmettre', true)) return;
          try { await rpc('jb_transfer_presidency', { a: id, u: m.user_id }); await refreshAmicale(); toast('Présidence transmise'); location.hash = `#/a/${id}`; } catch (e) { toast(errMsg(e)); }
        });
      });
    };
    return;
  }
  if (k === 'visibilite') {
    let v = S.a.visibility;
    const VIS = [['prive', 'Privé', 'Chacun ne voit que sa propre situation.'], ['statut', 'À jour ou non', 'Tout le monde voit qui est à jour, sans les montants.'], ['total', 'Transparence totale', 'Tout le monde voit le détail de chaque membre.']];
    const draw = () => {
      render(`${topBar({ kicker: 'Réglages · président', title: 'Ce que les membres voient', back })}<main class="pg nonav">
      <p style="margin:0">Un membre peut-il voir la situation des autres membres ?</p>
      ${VIS.map(([k2, t, d]) => `<button class="opt ${v === k2 ? 'on' : ''}" data-v="${k2}" role="radio" aria-checked="${v === k2}"><span class="radio"></span><span class="f"><b>${t}</b><span class="s">${d}</span></span></button>`).join('')}
      <p class="small muted" style="margin:0">Le président et les membres du bureau qui gèrent les paiements voient toujours tout. La caisse reste visible par tous dans les trois cas.</p>
      <button class="btn olive" id="sv" ${v === S.a.visibility ? 'disabled' : ''}>Enregistrer</button></main>`);
      $$('[data-v]').forEach(b => b.onclick = () => { v = b.dataset.v; draw(); });
      $('#sv').onclick = async () => { try { await rpc('jb_update_amicale', { a: id, p: { visibility: v } }); await refreshAmicale(); toast('Enregistré'); location.hash = back; } catch (e) { toast(errMsg(e)); } };
    };
    return draw();
  }
  if (k === 'logo') {
    const draw = () => {
      render(`${topBar({ kicker: 'Réglages · président', title: 'Logo de l\'amicale', back })}<main class="pg nonav">
      <section class="card" style="display:flex;flex-direction:column;align-items:center;gap:12px">${S.logos[id] ? `<img src="${esc(S.logos[id])}" alt="Logo" style="width:120px;height:120px;border-radius:50%;object-fit:cover">` : `<span class="alogo" style="width:120px;height:120px;font-size:36px">${esc(S.a.short || ini(S.a.name))}</span>`}
      <p class="muted" style="margin:0">${S.a.logo_path ? 'Logo importé' : 'Aucun logo : les initiales s\'affichent'}</p>
      <div class="grid2" style="width:100%"><label class="btn olive" for="lf">${S.a.logo_path ? 'Changer' : 'Importer'}</label><button class="btn ghost" id="rm" ${S.a.logo_path ? '' : 'disabled'}>Retirer</button></div>
      <input type="file" id="lf" accept="image/png,image/jpeg,image/webp" hidden></section>
      <div class="list"><div class="li"><div class="f"><b>Visible uniquement</b><span class="s">par les membres de cette amicale</span></div></div><div class="li"><div class="f"><b>Format</b><span class="s">image carrée PNG ou JPG, 2 Mo au plus</span></div></div></div>
      <p class="small muted" style="margin:0">Le logo Jàmbaar reste sur l'écran de connexion. L'amicale est responsable du logo qu'elle importe.</p></main>`);
      $('#lf').onchange = async e => {
        const f = e.target.files[0]; if (!f) return; if (f.size > 2 * 1024 * 1024) return toast('Image trop lourde (2 Mo max)');
        const path = `${id}/logo-${Date.now()}.${f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg'}`;
        try { const up = await sb.storage.from('jambaar-logos').upload(path, f, { contentType: f.type }); if (up.error) throw up.error;
          const old = S.a.logo_path; await rpc('jb_update_amicale', { a: id, p: { logo_path: path } }); if (old) sb.storage.from('jambaar-logos').remove([old]);
          await refreshAmicale(); toast('Logo mis à jour'); draw(); } catch (err) { toast(errMsg(err)); }
      };
      $('#rm').onclick = async () => { try { const old = S.a.logo_path; await rpc('jb_update_amicale', { a: id, p: { logo_path: '' } }); if (old) sb.storage.from('jambaar-logos').remove([old]); await refreshAmicale(); toast('Logo retiré'); draw(); } catch (err) { toast(errMsg(err)); } };
    };
    return draw();
  }
  // nom, modules, Wave
  const mods = { ...{ evenement: false, tranches: false, mensuel: false, exceptionnel: false, exclusion: false }, ...(S.a.modules || {}) };
  const MODS = [['evenement', 'Cotisations par événement'], ['tranches', 'Tranches annuelles'], ['mensuel', 'Cotisation mensuelle'], ['exceptionnel', 'Cotisations exceptionnelles'], ['exclusion', 'Règle d\'exclusion']];
  const draw = () => {
    render(`${topBar({ kicker: 'Réglages · président', title: 'Nom, modules et Wave', back })}<main class="pg nonav">
    <div class="fld"><label for="an">Nom de l'amicale</label><input id="an" class="inp" value="${esc(S.a.name)}" maxlength="80"></div>
    <div class="fld"><label for="as">Sigle</label><input id="as" class="inp" value="${esc(S.a.short)}" maxlength="5"></div>
    <div class="fld"><label for="wv">Numéro Wave de la caisse</label><input id="wv" class="inp" type="tel" value="${esc(S.a.wave_number)}"></div>
    <p class="lbl">Modules</p>${MODS.map(([k2, t]) => `<button class="opt ${mods[k2] ? 'on' : ''}" data-m="${k2}" aria-pressed="${!!mods[k2]}"><span class="box">${mods[k2] ? I.check : ''}</span><span class="f"><b>${t}</b></span></button>`).join('')}
    <div class="fld" ${mods.exclusion ? '' : 'hidden'}><label for="se">Exclusion après combien d'impayés ?</label><input id="se" class="inp" type="number" min="1" max="24" value="${S.a.exclusion_seuil}"></div>
    <div class="card"><div class="kv"><span>Code d'invitation</span><b>${esc(S.a.code)}</b></div><button class="btn ghost" id="rc" style="margin-top:6px">Générer un nouveau code</button><p class="small muted" style="margin:6px 0 0">L'ancien code ne fonctionnera plus. Les membres déjà inscrits ne sont pas touchés.</p></div>
    <button class="btn olive" id="sv">Enregistrer</button></main>`);
    $$('[data-m]').forEach(b => b.onclick = () => { const keep = { an: $('#an').value, as: $('#as').value, wv: $('#wv').value }; mods[b.dataset.m] = !mods[b.dataset.m]; draw(); $('#an').value = keep.an; $('#as').value = keep.as; $('#wv').value = keep.wv; });
    $('#rc').onclick = async () => { if (!await confirmBox('Nouveau code ?', 'L\'ancien code ne permettra plus de rejoindre l\'amicale.', 'Générer')) return; try { await rpc('jb_regen_code', { a: id }); await refreshAmicale(); toast('Nouveau code créé'); draw(); } catch (e) { toast(errMsg(e)); } };
    $('#sv').onclick = async () => {
      try { await rpc('jb_update_amicale', { a: id, p: { name: $('#an').value, short: $('#as').value, wave_number: $('#wv').value, modules: mods, exclusion_seuil: +($('#se')?.value || S.a.exclusion_seuil) } }); await refreshAmicale(); toast('Enregistré'); location.hash = back; }
      catch (e) { toast(errMsg(e)); }
    };
  };
  draw();
}
function roleForm(m) {
  let role = m.role === 'membre' ? 'gestionnaire' : m.role; const perms = { ...(m.perms || {}) };
  if (m.role === 'membre') Object.assign(perms, { adh: true, pay: false, disp: false, pub: true, dep: false });
  sheet(m.profile?.full_name || 'Membre', `<p class="lbl">Rôle</p><div class="chips" id="rr"></div><div id="pp"></div><div id="rer"></div>
  <button class="btn olive" id="rok">Enregistrer</button><button class="btn danger" id="rno">${m.role === 'membre' ? 'Laisser simple membre' : 'Retirer du bureau'}</button>
  ${m.role === 'membre' ? `<button class="btn ghost" id="rout">Retirer de l'amicale</button>` : ''}`, pn => {
    const draw = () => {
      $('#rr', pn).innerHTML = [['tresorier', 'Trésorier'], ['gestionnaire', 'Gestionnaire']].map(([k, l]) => `<button type="button" class="chip ${role === k ? 'on' : ''}" data-r="${k}">${l}</button>`).join('');
      $('#pp', pn).innerHTML = `<p class="lbl" style="margin-top:6px">Ce qu'il peut valider</p><div class="list">${PERMS.map(([k, t, d]) => `<button type="button" class="li" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-p="${k}" role="switch" aria-checked="${!!perms[k]}"><span class="f"><b>${t}</b><span class="s">${d}</span></span><span class="sw ${perms[k] ? 'on' : ''}"></span></button>`).join('')}</div>`;
    };
    draw();
    $('#rr', pn).onclick = e => { const b = e.target.closest('[data-r]'); if (b) { role = b.dataset.r; if (role === 'tresorier') Object.assign(perms, { pay: true, disp: true, dep: true }); draw(); } };
    $('#pp', pn).onclick = e => { const b = e.target.closest('[data-p]'); if (b) { perms[b.dataset.p] = !perms[b.dataset.p]; draw(); } };
    const save = async (r) => { try { await rpc('jb_set_role', { a: S.a.id, u: m.user_id, p_role: r, p_perms: perms }); closeSheet(); toast('Enregistré'); viewReglages('roles'); } catch (e) { $('#rer', pn).innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; } };
    $('#rok', pn).onclick = () => save(role);
    $('#rno', pn).onclick = () => m.role === 'membre' ? closeSheet() : save('membre');
    const ro = $('#rout', pn); if (ro) ro.onclick = async () => { if (!await confirmBox('Retirer de l\'amicale ?', `${esc(m.profile?.full_name)} ne verra plus l'amicale.`, 'Retirer', true)) return; try { await rpc('jb_set_member_status', { a: S.a.id, u: m.user_id, p_status: 'parti' }); toast('Membre retiré'); viewReglages('roles'); } catch (e) { toast(errMsg(e)); } };
  });
}

/* ---------- Espace de gestion Jàmbaar (vous) ---------- */
async function viewAdmin(tab) {
  const head = `${topBar({ kicker: 'Jàmbaar · gestion', title: tab === 'suggestions' ? 'Suggestions reçues' : 'Amicales clientes', back: '#/' })}<main class="pg nonav">
  <div class="chips">${[['amicales', 'Amicales'], ['suggestions', 'Suggestions']].map(([k, l]) => `<a class="chip ${tab === k ? 'on' : ''}" href="#/admin/${k}" style="display:grid;place-items:center;text-decoration:none">${l}</a>`).join('')}</div>`;
  render(head + '<div class="empty">Chargement…</div></main>');
  if (tab === 'suggestions') {
    const rows = await rpc('jb_admin_suggestions');
    const nb = k => rows.filter(r => r.kind === k).length;
    render(head + `<div class="grid2" style="grid-template-columns:1fr 1fr 1fr">${[['Nouvelles', rows.filter(r => r.status === 'nouvelle').length], ['Idées', nb('idee')], ['Problèmes', nb('probleme')]].map(([l, n]) => `<div class="card night"><span class="small" style="color:#C9C2AC">${l}</span><div class="big" style="font-size:22px;color:var(--gold2)">${n}</div></div>`).join('')}</div>
    ${rows.length ? rows.map(r => `<article class="card"><div class="row"><span class="tag ${r.kind === 'probleme' ? 'ko' : 'info'}">${({ idee: 'Idée', probleme: 'Problème', autre: 'Autre' })[r.kind]}</span><span class="f small muted" style="text-align:right">${esc(r.amicale || '—')} · ${D(r.created_at)}</span></div>
      <p style="margin:8px 0;white-space:pre-line">« ${esc(r.message)} »</p><p class="small muted" style="margin:0">${esc(r.auteur || '')} ${r.auteur_phone ? '· ' + esc(fmtPhone(r.auteur_phone)) : ''}</p>
      ${r.reply ? `<p class="small" style="color:var(--ok);margin:6px 0 0">✓ ${esc(r.reply)}</p>` : ''}
      ${r.status === 'nouvelle' ? `<div class="grid2" style="margin-top:10px"><button class="btn sm olive" data-rep="${r.id}">Répondre</button><button class="btn sm ghost" data-done="${r.id}">Marquer traitée</button></div>` : ''}
      ${r.auteur_phone ? `<a class="small" href="${waLink(r.auteur_phone, 'Bonjour, merci pour votre message sur Jàmbaar. ')}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>` : ''}</article>`).join('') : '<div class="card empty">Aucune suggestion pour l\'instant.</div>'}
    <p class="small muted" style="margin:0">Ici n'arrivent que les messages adressés à « l'équipe Jàmbaar ». Ceux adressés au bureau restent dans l'amicale.</p></main>`);
    $$('[data-rep]').forEach(b => b.onclick = async () => { const r = await askText('Répondre', 'Votre réponse (visible par l\'auteur)', '', true); if (r === null) return; try { await rpc('jb_answer_suggestion', { s: b.dataset.rep, p_reply: r, p_done: true }); viewAdmin('suggestions'); } catch (e) { toast(errMsg(e)); } });
    $$('[data-done]').forEach(b => b.onclick = async () => { try { await rpc('jb_answer_suggestion', { s: b.dataset.done, p_reply: null, p_done: true }); viewAdmin('suggestions'); } catch (e) { toast(errMsg(e)); } });
    return;
  }
  const rows = await rpc('jb_admin_overview');
  const tot = rows.reduce((s, r) => s + r.membres, 0);
  render(head + `<div class="grid2"><div class="card night"><span class="small" style="color:#C9C2AC">Amicales</span><div class="big" style="color:var(--gold2)">${rows.length}</div></div><div class="card night"><span class="small" style="color:#C9C2AC">Membres</span><div class="big" style="color:var(--gold2)">${tot}</div></div></div>
  ${rows.length ? rows.map(r => { const left = Math.ceil((new Date(r.trial_end) - new Date()) / 86400000);
    return `<article class="card"><div class="row"><b class="f">${esc(r.name)}</b><span class="tag ${r.status === 'active' ? 'ok' : 'red'}">${r.status === 'active' ? 'Active' : 'Suspendue'}</span></div>
    <p class="small muted" style="margin:4px 0">Président : ${esc(r.president || '—')} ${r.president_phone ? `· <a href="${waLink(r.president_phone, 'Bonjour, ici l\'équipe Jàmbaar. ')}" target="_blank" rel="noopener">${esc(fmtPhone(r.president_phone))}</a>` : ''}</p>
    <p class="small muted" style="margin:0">${r.membres} membres · ${r.en_attente} en attente · ${r.cotisations} appels · code ${esc(r.code)}</p>
    <p class="small" style="margin:4px 0 0">Formule : <b>${({ essai: 'Essai', mensuel: 'Mensuel', annuel: 'Annuel', offert: 'Offert' })[r.plan]}</b>${r.plan === 'essai' ? ` · ${left > 0 ? left + ' j restants' : 'essai terminé'}` : ''}</p>
    <button class="btn sm ghost" style="margin-top:8px" data-ed="${r.id}">Modifier l'abonnement</button></article>`; }).join('') : '<div class="card empty">Aucune amicale pour l\'instant.</div>'}</main>`);
  $$('[data-ed]').forEach(b => b.onclick = () => {
    const r = rows.find(x => x.id === b.dataset.ed);
    sheet(r.name, `<div class="fld"><label for="pl">Formule</label><select id="pl" class="inp">${['essai', 'mensuel', 'annuel', 'offert'].map(p => `<option ${r.plan === p ? 'selected' : ''} value="${p}">${p}</option>`).join('')}</select></div>
    <div class="fld"><label for="st">État</label><select id="st" class="inp"><option value="active" ${r.status === 'active' ? 'selected' : ''}>Active</option><option value="suspendue" ${r.status !== 'active' ? 'selected' : ''}>Suspendue</option></select></div>
    <div class="fld"><label for="te">Fin d'essai / échéance</label><input id="te" class="inp" type="date" value="${r.trial_end}"></div><button class="btn olive" id="ok">Enregistrer</button>`, pn => {
      $('#ok', pn).onclick = async () => { try { await rpc('jb_admin_set_amicale', { a: r.id, p_plan: $('#pl', pn).value, p_status: $('#st', pn).value, p_trial_end: $('#te', pn).value || null }); closeSheet(); toast('Enregistré'); viewAdmin('amicales'); } catch (e) { toast(errMsg(e)); } };
    });
  });
}

/* ---------- lancement ---------- */
if (sb) sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { S.user = null; } });
boot();
