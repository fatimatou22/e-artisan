# e-Artisan — Plateforme de mise en relation artisans / clients à Dakar

Projet Digital · Groupe 4 · Dakar, Sénégal

Application web complète issue des présentations 1 à 4 : schéma organisationnel,
besoins métiers, modélisation UML (cas d'utilisation, séquence, **diagramme de classes**)
et conception technique (architecture **Three-Tier**, méthodologie **Scrum**).

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Présentation | **React.js** (Vite) + React Router |
| Métier (API REST) | **PHP** (servi par Apache/XAMPP) — JWT, PDO |
| Données | **MySQL** (phpMyAdmin / XAMPP) |

L'architecture respecte la conception Three-Tier de la Présentation 4 :
React (présentation) → API REST PHP en JSON (métier) → MySQL (données).
Sécurité : mots de passe hachés (`password_hash`), jetons **JWT**, requêtes
**préparées PDO** (protection contre les injections SQL).

---

## Structure du projet

```
eartisan/
├── database/
│   └── schema.sql            ← base MySQL + données de démonstration
├── backend/                  ← API REST PHP (à déposer dans htdocs)
│   ├── index.php             ← routeur unique (front controller)
│   ├── .htaccess             ← réécriture d'URL
│   ├── config/database.php   ← connexion PDO + clé JWT
│   ├── lib/                  ← jwt, helpers, auth
│   └── controllers/          ← Auth, Artisan, Demande, Avis, Admin
└── frontend/                 ← application React (Vite)
    ├── .env                  ← URL de l'API
    └── src/                  ← pages, composants, contexte d'auth
```

---

## Installation pas à pas (avec XAMPP)

### 1. Base de données

1. Démarrez **Apache** et **MySQL** dans le panneau XAMPP.
2. Ouvrez phpMyAdmin : <http://localhost/phpmyadmin>
3. Onglet **Importer** → choisissez `database/schema.sql` → **Exécuter**.
   (La base `eartisan` et les tables sont créées avec des données de démo.)

### 2. Back-end PHP

1. Copiez le dossier `backend/` dans le répertoire web de XAMPP et renommez-le
   `eartisan-api` :
   - Windows : `C:\xampp\htdocs\eartisan-api`
   - macOS : `/Applications/XAMPP/htdocs/eartisan-api`
2. Si votre MySQL `root` a un mot de passe, renseignez-le dans
   `eartisan-api/config/database.php` (constante `DB_PASS`).
3. Test rapide dans le navigateur :
   <http://localhost/eartisan-api/api/metiers> doit renvoyer une liste JSON de métiers.

> Si vous obtenez une erreur 404 sur les routes, vérifiez que le module
> **mod_rewrite** d'Apache est actif (il l'est par défaut sous XAMPP) et que
> `AllowOverride All` est défini pour `htdocs`.

### 3. Front-end React

```bash
cd frontend
npm install
npm run dev
```

L'application est disponible sur <http://localhost:5173>.

Le fichier `frontend/.env` pointe par défaut vers
`http://localhost/eartisan-api`. Adaptez-le si vous avez choisi un autre nom de
dossier.

---

## Comptes de démonstration

Mot de passe commun : **`passer123`**

| Rôle | Email |
|------|-------|
| Administrateur | `admin@e-artisan.sn` |
| Client | `fatima.pouye@gmail.com` |
| Client | `mariam.touraki@gmail.com` |
| Artisan (validé) | `moussa.diallo@e-artisan.sn` |
| Artisan (en attente) | `ibrahima.fall@e-artisan.sn` |

---

## Correspondance avec le travail des présentations

| Élément du projet | Implémentation |
|-------------------|----------------|
| Diagramme de classes (Client, Artisan, DemandeService, Avis, Administrateur) | Tables MySQL `utilisateur`, `artisan`, `demande_service`, `avis` |
| UC-01 — S'authentifier | `POST /api/auth/login` + page `Connexion` (scénario alternatif géré) |
| UC-02 — Faire une demande de service | `POST /api/demandes` + page `FaireDemande` |
| UC-03 — Déposer une note et un avis | `POST /api/avis` + page `DeposerAvis` (note obligatoire, mise à jour de la moyenne) |
| Réponse de l'artisan (OP3) | `PUT /api/demandes/{id}/repondre` + `EspaceArtisan` |
| validerProfil() / consulterStatistiques() (Admin) | routes `/api/admin/...` + `AdminDashboard` |
| Recherche par métier et quartier | `GET /api/artisans?metier=&quartier=` + page `Recherche` |

## Cartographie Scrum (Présentation 4)

- **Sprint 1** — Inscription, connexion/auth, profil artisan
- **Sprint 2** — Recherche, consultation profil, envoi de demande
- **Sprint 3** — Acceptation/refus, réalisation, notation & avis
- **Sprint 4** — Dashboard admin, validation des profils

Toutes ces user stories sont couvertes par le code livré.

---

## Liste des endpoints de l'API

```
POST   /api/auth/register                 Inscription (client ou artisan)
POST   /api/auth/login                     Connexion (UC-01)
GET    /api/auth/me                        Profil de l'utilisateur connecté
GET    /api/metiers                        Liste des métiers
GET    /api/quartiers                      Liste des quartiers
GET    /api/artisans?metier=&quartier=&q=  Recherche d'artisans validés
GET    /api/artisans/{id}                  Profil détaillé + avis
GET    /api/artisans/{id}/avis             Avis d'un artisan
PUT    /api/artisans/profil                Mise à jour profil artisan
POST   /api/demandes                       Créer une demande (UC-02)
GET    /api/demandes                       Demandes envoyées (client)
GET    /api/demandes/recues                Demandes reçues (artisan)
PUT    /api/demandes/{id}/repondre         Accepter / refuser (artisan)
PUT    /api/demandes/{id}/terminer         Marquer terminé
POST   /api/avis                           Déposer un avis (UC-03)
GET    /api/admin/artisans/en-attente      Profils à valider
GET    /api/admin/artisans                 Tous les artisans
PUT    /api/admin/artisans/{id}/valider    Valider un profil
PUT    /api/admin/artisans/{id}/rejeter    Rejeter un profil
GET    /api/admin/stats                    Statistiques globales
```
