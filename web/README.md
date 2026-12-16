# Surligne · front de la todolist

Interface web de l'application de todolist : inscription, connexion et tableau de bord de tâches. Elle consomme l'API REST Flask du dossier [`../api`](../api).

Construite avec React 19, TypeScript, Vite, React Router, Tailwind CSS 4 et les icônes Lucide. Les polices (Bricolage Grotesque, Figtree) sont embarquées via Fontsource : aucune requête vers un service externe.

## Fonctionnalités

- **Inscription** (nom, nom d'utilisateur, mot de passe, confirmation) et **connexion**, avec validation côté client calquée sur les règles de l'API et messages d'erreur par champ.
- **Tableau de bord protégé** : message de bienvenue, statistiques (total, terminées, en cours, en retard) et progression, ajout rapide (titre, priorité, échéance), filtres Toutes / Actives / Terminées, recherche (insensible aux accents), tri par date d'ajout, priorité ou échéance.
- Cocher / décocher une tâche (mise à jour optimiste, annulée en cas d'erreur), **modifier** dans une modale ou **renommer en ligne** par double-clic sur le titre, **supprimer** après confirmation.
- États de chargement (squelettes), états vides, notifications (toasts) pour chaque action.
- Mode clair et sombre (préférence du système par défaut, mémorisée après bascule), mise en page responsive du mobile au grand écran, respect de `prefers-reduced-motion`.

## Prérequis

- Node.js 20.19+ (ou 22.12+)
- pnpm (`corepack enable` ou `npm install -g pnpm`)
- L'API démarrée sur `http://localhost:5000` pour le développement (voir [`../api/README.md`](../api/README.md))

## Installation

```bash
cd web
pnpm install
cp .env.example .env    # facultatif : voir les variables ci-dessous
```

## Variables d'environnement

| Variable | Rôle | Défaut |
|---|---|---|
| `VITE_API_URL` | URL de base de l'API, **préfixe `/api` compris** (ex. : `https://api.exemple.com/api`) | vide : chemin relatif `/api` |

- Laissée vide, l'application appelle `/api` sur sa propre origine : le proxy de Vite en développement, un reverse proxy (Nginx, etc.) en production. C'est le réglage recommandé, il évite toute configuration CORS.
- Renseignée avec une autre origine, l'API doit autoriser celle du front dans sa variable `CORS_ORIGINS`.
- Les variables `VITE_*` sont **intégrées au moment du build** : changer `VITE_API_URL` impose de relancer `pnpm build` (ou de reconstruire l'image Docker).
- Le fichier `.env` est ignoré par git ; seul `.env.example` est versionné.

## Lancement en développement

```bash
pnpm dev
```

L'application est servie sur http://localhost:5173. Le serveur de Vite redirige toutes les requêtes `/api/*` vers `http://localhost:5000` (voir `vite.config.ts`) : lancez l'API à côté, aucune configuration CORS n'est nécessaire.

## Build de production

```bash
pnpm build      # vérification TypeScript (tsc -b) puis build Vite dans dist/
pnpm preview    # sert dist/ localement pour vérifier le build
pnpm lint       # ESLint
```

`dist/` contient des fichiers statiques à servir par n'importe quel serveur web. L'application utilise des URL propres (`/connexion`, `/inscription`) : le serveur doit renvoyer `index.html` pour toute route inconnue. Exemple Nginx, avec l'API derrière le même domaine :

```nginx
location /api/ {
    proxy_pass http://api:5000;
}

location / {
    try_files $uri $uri/ /index.html;
}
```

## Structure

```
src/
├── main.tsx, App.tsx      # point d'entrée, providers et routes
├── index.css              # Tailwind, palette (clair/sombre), animations
├── types/api.ts           # types User, Task, payloads
├── services/
│   ├── apiClient.ts       # fetch centralisé : base URL, token Bearer, erreurs, déconnexion sur 401
│   ├── tokenStorage.ts    # JWT dans le localStorage
│   ├── authService.ts     # /auth/register, /auth/login, /auth/me
│   └── taskService.ts     # CRUD /tasks
├── context/               # AuthProvider, ThemeProvider, ToastProvider
├── hooks/                 # useAuth, useTheme, useToast, useTasks
├── lib/                   # dates, filtres/tri/statistiques, validation, priorités
├── routes/                # ProtectedRoute, PublicOnlyRoute
├── pages/                 # LoginPage, RegisterPage, DashboardPage, NotFoundPage
└── components/
    ├── ui/                # Button, Field, Modal, PriorityPicker…
    ├── layout/            # AppHeader, Logo, ThemeToggle, écrans pleins
    ├── auth/              # mise en page et formulaire d'authentification
    └── tasks/             # Overview, QuickAdd, TaskToolbar, TaskItem, modales…
```

## Authentification

- Le token JWT reçu à la connexion ou à l'inscription est stocké dans le `localStorage` et envoyé dans l'en-tête `Authorization: Bearer <token>` par le client API.
- Au chargement, la session est vérifiée avec `GET /api/auth/me`. Si l'API est injoignable, un écran propose de réessayer.
- Toute réponse **401** à une requête authentifiée (token expiré ou invalide) efface le token et renvoie vers la page de connexion, avec une notification. Après reconnexion, l'utilisateur revient sur la page demandée.
