# Jàmbaar — Mise en ligne

La caisse de l'amicale, claire pour tous.

## 1. Supabase : déjà fait

Jàmbaar est installé dans le projet Supabase **MBOOTAAY** (jsicwokgqxvwepwklkxj) :

- le schéma a été exécuté et testé ;
- `config.js` est déjà rempli avec l'adresse et la clé publique du projet ;
- l'inscription Mbootaay est désactivée (sa version d'origine est gardée dans `mb_on_signup_original`) ;
- les anciennes tables Mbootaay n'ont pas été touchées.

## 2. Mettre l'application en ligne

1. Sur GitHub, créez un dépôt **Jambaar** et déposez-y tous les fichiers de ce dossier.
2. Dans le dépôt, ouvrez **Settings › Pages** et choisissez la branche **main**, dossier **/ (root)**.

L'adresse de l'application sera : `https://julienlukos-designweb.github.io/Jambaar/`

## 3. Votre accès « Gestion »

1. Ouvrez l'application et **créez votre compte** avec le numéro 77 461 61 51.
2. Dans Supabase › SQL Editor, exécutez **« 2 - Me declarer administrateur Jambaar.sql »**.
3. Rechargez l'application : le bouton **Gestion** apparaît sur l'écran « Mes amicales ».

## 4. Premier essai

1. Créez une amicale de test : vous en devenez le président, et un code `JMB-xxxx` s'affiche.
2. Avec un deuxième téléphone, créez un compte et rejoignez l'amicale avec ce code.
3. Validez l'adhésion, créez un appel de cotisation, puis déclarez un paiement Wave.

## Mot de passe oublié

Un membre qui a oublié son mot de passe vous écrit sur WhatsApp, avec le bouton prévu dans l'application. Après avoir vérifié son identité, exécutez **« 3 - Reinitialiser un mot de passe.sql »** avec son numéro et un mot de passe provisoire.

## Mettre à jour l'application plus tard

Après toute modification d'`app.js` ou de `styles.css` :

- augmentez le numéro `?v=` dans **index.html** ;
- augmentez `CACHE` dans **sw.js**.

Sinon, les téléphones garderont l'ancienne version en mémoire.
