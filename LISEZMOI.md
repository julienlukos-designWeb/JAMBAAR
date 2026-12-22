# Jàmbaar — Mise en ligne

La caisse de l'amicale, claire pour tous.

## 1. Supabase (la base de données)

1. Créez un projet Supabase nommé **Jambaar**. Choisissez la région Paris (eu-west-3).
2. Ouvrez **Authentication › Sign In / Providers › Email** :
   - laissez **Email** activé ;
   - **désactivez « Confirm email »**, puis enregistrez.
   Les comptes utilisent le numéro de téléphone : sans ce réglage, personne ne peut se connecter.
3. Ouvrez **SQL Editor**, collez tout le fichier **« 1 - Schema Jambaar.sql »**, puis cliquez sur **Run**. Le message attendu est « Success. No rows returned ».
4. Ouvrez **Project Settings › API** et copiez deux valeurs :
   - **Project URL** ;
   - **Publishable key** (ou « anon public »).

## 2. Les fichiers de l'application

1. Ouvrez **config.js** et collez-y les deux valeurs copiées à l'étape 1.4, à la place de `COLLER_ICI_…`.
2. Sur GitHub, créez un dépôt **Jambaar** et déposez-y tous les fichiers de ce dossier, y compris le dossier `icons`.
3. Dans le dépôt, ouvrez **Settings › Pages** et choisissez la branche **main**, dossier **/ (root)**.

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
