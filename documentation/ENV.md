# 🔐 Gestion des Variables d'Environnement

## Fichiers d'environnement

Ce projet utilise plusieurs fichiers d'environnement selon le contexte :

- `.env.local` - **Développement local** (git ignored)
- `.env.production` - **Production** (git ignored, template uniquement)
- `.env.example` - **Template public** (committé dans le repo)

## Configuration Locale (Développement)

Le fichier `.env.local` est utilisé automatiquement par Next.js en développement.

```env
# Database - Docker PostgreSQL local
DATABASE_URL="postgresql://postgres:password@localhost:5432/starter_nextjs?schema=public"

# NextAuth
NEXTAUTH_SECRET="votre-secret-local"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (optionnel en dev)
GOOGLE_CLIENT_ID="your-dev-google-client-id"
GOOGLE_CLIENT_SECRET="your-dev-google-client-secret"
```

## Configuration Production

Pour déployer en production :

1. **Ne jamais committer `.env.production`** avec de vraies valeurs
2. Configurer les variables d'environnement sur votre plateforme de déploiement
3. Utiliser des secrets sécurisés pour les clés sensibles

### Variables requises en production :

#### Base de données
```env
DATABASE_URL="postgresql://..."  # URL complète avec SSL
```

#### NextAuth
```env
NEXTAUTH_SECRET="..."  # openssl rand -base64 32
NEXTAUTH_URL="https://your-domain.com"
```

#### OAuth (si utilisé)
```env
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

## Plateformes de Déploiement

### Vercel
1. Aller dans Project Settings > Environment Variables
2. Ajouter chaque variable
3. Sélectionner l'environnement (Production/Preview/Development)

### Railway / Render
1. Dans les paramètres du projet
2. Section Environment Variables
3. Ajouter les variables une par une

### Docker
Créer un fichier `.env.production` local (non committé) :
```bash
docker run --env-file .env.production your-image
```

## Génération des Secrets

```bash
# Générer NEXTAUTH_SECRET
openssl rand -base64 32

# Ou avec Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Bonnes Pratiques

✅ **À FAIRE :**
- Utiliser `.env.local` pour le développement
- Ajouter `.env*` dans `.gitignore` (sauf `.env.example`)
- Générer un nouveau `NEXTAUTH_SECRET` pour chaque environnement
- Utiliser des URLs de BDD différentes (dev/prod)
- Activer SSL pour PostgreSQL en production

❌ **À NE PAS FAIRE :**
- Committer des fichiers `.env` avec des vraies valeurs
- Utiliser les mêmes secrets en dev et prod
- Hardcoder des secrets dans le code
- Partager les secrets dans des outils non sécurisés

## Vérification

Vous pouvez vérifier que les variables sont chargées :

```typescript
// Dans un Server Component
console.log("DATABASE_URL:", process.env.DATABASE_URL ? "✓" : "✗");
console.log("NEXTAUTH_SECRET:", process.env.NEXTAUTH_SECRET ? "✓" : "✗");
```

## Ordre de Priorité

Next.js charge les fichiers dans cet ordre (du plus prioritaire au moins) :

1. `.env.local`
2. `.env.production` ou `.env.development`
3. `.env`

**Note :** `.env.local` est toujours ignoré, peu importe l'environnement.
