# Starter Next.js Project 🚀

Projet de base Next.js prêt pour vos applications web modernes et scalables.

## ✅ Stack Technique

- **Next.js 16** (App Router)
- **TypeScript 5**
- **Tailwind CSS 4**
- **ShadCN UI** - Composants UI modernes et accessibles
- **ESLint 9** - Linting et qualité de code
- **React 19** avec React Compiler
- **Prisma 7** - ORM pour PostgreSQL
- **PostgreSQL** - Base de données (Docker)
- **NextAuth.js v5** - Authentification (Credentials + Google OAuth)
- **Zod** - Validation de données
- **Pino** - Logging structuré
- **Bcryptjs** - Hachage de mots de passe
- **Jest** - Tests unitaires et d'intégration
- **Docker** - Containerisation production-ready

## 📦 Composants ShadCN Inclus

- Button
- Card
- Input
- Label
- Dialog
- Dropdown Menu
- Sonner (Toast notifications)

## 🏗️ Structure du Projet

```
starter-nextjs/
├── src/
│   ├── app/                    # Routes Next.js (App Router)
│   │   └── users/              # Exemple avec Prisma
│   ├── components/
│   │   ├── ui/                 # Composants ShadCN UI
│   │   ├── shared/             # Composants réutilisables
│   │   └── features/           # Composants par fonctionnalité
│   ├── lib/
│   │   ├── utils.ts           # Utilitaires
│   │   ├── prisma.ts          # Singleton Prisma Client
│   │   ├── hooks/             # Custom React hooks
│   │   └── actions/           # Server Actions Next.js
│   ├── types/                 # Types TypeScript
│   ├── constants/             # Constantes globales
│   ├── services/              # Services et API clients
│   └── generated/             # Code généré (Prisma)
├── prisma/
│   ├── schema.prisma          # Schéma de la base de données
│   └── seed.ts                # Script de seed
├── public/                    # Assets statiques
└── docker-compose.yml         # PostgreSQL Docker
```

## 🚀 Démarrage

### 1. Installation des dépendances

```bash
npm install
```

### 2. Variables d'environnement

Créer un fichier `.env.local` basé sur `.env.example` :

```bash
cp .env.example .env.local
```

Configurer les variables requises :

- `DATABASE_URL` : URL de connexion PostgreSQL
- `NEXTAUTH_SECRET` : Secret pour NextAuth (généré avec `openssl rand -base64 32`)
- `NEXTAUTH_URL` : URL de l'application (http://localhost:3000 en dev)
- `GOOGLE_CLIENT_ID` : (Optionnel) ID client Google OAuth
- `GOOGLE_CLIENT_SECRET` : (Optionnel) Secret client Google OAuth

Voir `ENV.md` pour la documentation complète des variables d'environnement.

### 3. Configurer la base de données

```bash
# Démarrer PostgreSQL avec Docker
docker-compose up -d

# Générer le client Prisma
npm run db:generate

# Créer et appliquer les migrations
npm run db:migrate
```

### 4. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 📜 Scripts Disponibles

### Développement Next.js

```bash
npm run dev       # Démarrer le serveur de développement
npm run build     # Build de production
npm run start     # Démarrer le serveur de production
npm run lint      # Linter le code
```

### Tests

```bash
npm test          # Exécuter tous les tests
npm run test:watch    # Mode watch (relance auto)
npm run test:coverage # Générer un rapport de couverture
```

### Base de données (Prisma)

```bash
npm run db:generate  # Générer le client Prisma
npm run db:migrate   # Créer et appliquer une migration
npm run db:push      # Push le schema sans migration (dev uniquement)
npm run db:seed      # Seed la base de données
npm run db:studio    # Ouvrir Prisma Studio (GUI)
```

### Docker PostgreSQL

```bash
docker-compose up -d     # Démarrer PostgreSQL
docker-compose down      # Arrêter PostgreSQL
docker-compose down -v   # Arrêter et supprimer les volumes (⚠️ supprime les données)
docker-compose logs -f   # Voir les logs
```

Voir `DOCKER.md` pour plus de détails sur la configuration Docker.

## 🎯 Fonctionnalités

### Authentification (NextAuth.js)

NextAuth.js v5 configuré avec :

- **Credentials Provider** : Connexion avec email/password (bcrypt)
- **Google OAuth** : Connexion avec compte Google
- **Session JWT** : Stockage en JWT avec rôles (USER/ADMIN)
- **Middleware** : Protection des routes `/dashboard`, `/admin`, `/profile`, `/settings`
- **Helpers** : `getCurrentUser()`, `requireAuth()`, `requireAdmin()`, `isAuthenticated()`, `isAdmin()`

```typescript
// Utilisation dans un Server Component
import { getCurrentUser } from "@/lib/auth-helpers";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin");
  return <Dashboard user={user} />;
}
```

### Sécurité

- **Rate Limiting** : Limitation in-memory des requêtes sensibles
  - Login : 5 tentatives / heure
  - Signup : 3 tentatives / heure
  - Mutations : 10 requêtes / minute
  - Queries : 30 requêtes / minute
- **Environment Separation** : `.env.local` (dev), `.env.production` (prod)
- **Security Helpers** : `sanitizeString()`, `isValidEmail()`, `generateSecureToken()`, `checkResourceOwnership()`

### Observabilité

#### Logging avec Pino

Logger adaptatif selon l'environnement :

```typescript
import { logAction, logError, logAuth } from "@/lib/logger";

// Logger une action
logAction("user.create", { userId: "123", status: "success" });

// Logger une erreur
try {
  // ... code
} catch (error) {
  logError(error, { action: "createUser" });
}

// Logger l'authentification
logAuth("login", "user@example.com", { method: "credentials" });
```

**Format** :

- Développement : Pretty-print colorisé avec timestamps
- Production : JSON structuré pour agrégation

**Variable d'environnement** : `LOG_LEVEL` (debug, info, warn, error)

#### Health Check

Endpoint disponible sur `/_health` :

```bash
curl http://localhost:3000/_health
```

Retourne :

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "checks": {
    "database": { "status": "healthy", "latency": 45 },
    "memory": { "status": "healthy", "usage": 65.4 }
  },
  "uptime": 3600,
  "version": "0.1.0"
}
```

**Statuts HTTP** :

- `200` : Healthy
- `503` : Degraded / Unhealthy

### Server Actions

Les Server Actions sont activées et configurées dans `next.config.ts` :

```typescript
experimental: {
  serverActions: {
    bodySizeLimit: "2mb";
  }
}
```

### Base de données avec Prisma

Requêtes directement dans les Server Components :

```typescript
// app/users/page.tsx
import prisma from "@/lib/prisma";

export default async function UsersPage() {
  const users = await prisma.user.findMany();
  return <UserList users={users} />;
}
```

### Alias de Chemins

Utilisez `@/` pour importer depuis `src/` :

```typescript
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import { cn } from "@/lib/utils";
```

## 📝 Conventions de Développement

- **Server Components par défaut** : Tous les composants sont des Server Components sauf indication `"use client"`
- **Client Components** : Utiliser uniquement pour l'interactivité côté client
- **Server Actions** : Placer dans `lib/actions/` avec directive `"use server"`
- **Organisation par feature** : Grouper le code par fonctionnalité dans `components/features/`
- **Requêtes Prisma** : Directement dans les Server Components pour de meilleures performances
- **Tests** : Utiliser Jest avec @testing-library pour les tests unitaires et d'intégration

## 🎨 Ajouter des Composants ShadCN

```bash
npx shadcn@latest add [component-name]
```

Exemple :

```bash
npx shadcn@latest add badge form select
```

## 🐳 Déploiement Production

Le projet est prêt pour un déploiement Docker :

```bash
# Build et démarrer en production
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build

# Appliquer les migrations
docker-compose -f docker-compose.prod.yml exec web npx prisma migrate deploy

# Vérifier la santé
curl http://localhost:3000/_health
```

**Voir `DEPLOYMENT.md` pour le guide complet de déploiement.**

Caractéristiques du setup production :

- ✅ Multi-stage Docker build optimisé
- ✅ Image Alpine légère (~150MB)
- ✅ Utilisateur non-root
- ✅ Health checks automatiques
- ✅ PostgreSQL avec volumes persistants
- ✅ Restart policies configurées

## 📚 Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [ShadCN UI](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript](https://www.typescriptlang.org/docs)
- [Prisma](https://www.prisma.io/docs)
- [NextAuth.js](https://authjs.dev)
- [Pino](https://getpino.io)
- [Jest](https://jestjs.io)

### Documentation du projet

- `DOCKER.md` : Configuration Docker et PostgreSQL (développement)
- `DEPLOYMENT.md` : Guide de déploiement production
- `ENV.md` : Variables d'environnement
- `.copilotinstructions` : Architecture et conventions du projet

## 📄 Licence

MIT

---

**Version** : 0.1.0  
**Dernière mise à jour** : 24 décembre 2024
