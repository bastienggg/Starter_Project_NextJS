# 🐳 Docker Deployment Guide

Ce guide explique comment déployer l'application Next.js en production avec Docker.

## 📋 Prérequis

- Docker Engine 24.0+
- Docker Compose V2
- Variables d'environnement configurées (voir `.env.production`)

## 🚀 Déploiement Production

### 1. Préparer l'environnement

Créer un fichier `.env.production` basé sur `.env.example` :

```bash
cp .env.example .env.production
```

Configurer les variables **obligatoires** :

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@db:5432/nextjs_prod

# NextAuth
NEXTAUTH_URL=https://your-domain.com  # URL de production
NEXTAUTH_SECRET=your-secure-secret-here

# Google OAuth (optionnel)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### 2. Build et démarrage

```bash
# Build et démarrer tous les services
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build

# Vérifier que les services sont actifs
docker-compose -f docker-compose.prod.yml ps

# Voir les logs
docker-compose -f docker-compose.prod.yml logs -f
```

### 3. Migrations de base de données

Après le premier démarrage, appliquer les migrations Prisma :

```bash
# Accéder au container
docker-compose -f docker-compose.prod.yml exec web sh

# Dans le container
npx prisma migrate deploy

# Sortir
exit
```

### 4. Vérifier le health check

```bash
curl http://localhost:3000/_health
```

Devrait retourner :
```json
{
  "status": "healthy",
  "timestamp": "2024-12-24T10:00:00.000Z",
  "checks": {
    "database": { "status": "healthy", "latency": 45 },
    "memory": { "status": "healthy", "usage": 65.4 }
  },
  "uptime": 120,
  "version": "0.1.0"
}
```

## 🏗️ Architecture Docker

### Services

#### web (Next.js Application)
- **Image** : Multi-stage build custom
- **Port** : 3000
- **Restart policy** : always
- **Health check** : `/_health` endpoint
- **User** : non-root (nextjs:nodejs)

#### db (PostgreSQL)
- **Image** : postgres:16-alpine
- **Port** : 5433 (externe), 5432 (interne)
- **Volume** : `postgres_data_prod` (persistent)
- **Restart policy** : always
- **Health check** : pg_isready

### Dockerfile (Multi-stage build)

```
1. deps    : Installation des node_modules (production uniquement)
2. builder : Build Next.js + Prisma Client generation
3. runner  : Image finale optimisée (Node Alpine, user non-root)
```

**Optimisations** :
- Cache Docker pour node_modules
- Standalone output Next.js
- Image Alpine (légère)
- Utilisateur non-root
- Health checks intégrés

## 📊 Commandes Utiles

### Gestion des services

```bash
# Démarrer
docker-compose -f docker-compose.prod.yml up -d

# Arrêter
docker-compose -f docker-compose.prod.yml down

# Redémarrer
docker-compose -f docker-compose.prod.yml restart

# Rebuild (après changements)
docker-compose -f docker-compose.prod.yml up -d --build
```

### Logs

```bash
# Tous les services
docker-compose -f docker-compose.prod.yml logs -f

# Service spécifique
docker-compose -f docker-compose.prod.yml logs -f web
docker-compose -f docker-compose.prod.yml logs -f db

# Dernières 100 lignes
docker-compose -f docker-compose.prod.yml logs --tail=100 web
```

### Base de données

```bash
# Accéder à PostgreSQL
docker-compose -f docker-compose.prod.yml exec db psql -U postgres -d nextjs_prod

# Backup
docker-compose -f docker-compose.prod.yml exec db pg_dump -U postgres nextjs_prod > backup.sql

# Restore
cat backup.sql | docker-compose -f docker-compose.prod.yml exec -T db psql -U postgres -d nextjs_prod
```

### Nettoyage

```bash
# Arrêter et supprimer les containers
docker-compose -f docker-compose.prod.yml down

# Supprimer aussi les volumes (⚠️ perte de données)
docker-compose -f docker-compose.prod.yml down -v

# Supprimer les images
docker-compose -f docker-compose.prod.yml down --rmi all
```

## 🔍 Monitoring

### Health Checks

Docker effectue automatiquement des health checks :

```bash
# Vérifier le statut
docker-compose -f docker-compose.prod.yml ps

# Inspecter le health check
docker inspect nextjs-app-prod --format='{{json .State.Health}}'
```

### Métriques

```bash
# Stats des containers
docker stats nextjs-app-prod nextjs-db-prod

# Utilisation disque
docker system df
```

## 🔒 Sécurité

### Bonnes pratiques appliquées

- ✅ Utilisateur non-root dans le container
- ✅ Multi-stage build (image légère)
- ✅ .dockerignore complet
- ✅ Health checks configurés
- ✅ Variables d'environnement via .env
- ✅ Network isolation (nextjs-network)
- ✅ Volume persistence pour la DB

### Recommandations additionnelles pour production

- [ ] Utiliser Docker secrets pour les mots de passe
- [ ] Configurer HTTPS avec un reverse proxy (nginx, traefik)
- [ ] Mettre en place une stratégie de backup automatique
- [ ] Configurer des alertes de monitoring
- [ ] Limiter les ressources CPU/RAM par container
- [ ] Scanner les images pour les vulnérabilités

## 🌐 Déploiement Cloud

### Docker Compose compatible avec :

- **DigitalOcean App Platform**
- **AWS ECS**
- **Google Cloud Run**
- **Azure Container Instances**
- **Fly.io**
- **Railway**
- **Render**

### Adaptation pour cloud providers

La plupart des plateformes cloud nécessitent :
1. Un `Dockerfile` (✅ fourni)
2. Variables d'environnement configurées via leur interface
3. Database URL externe (remplacer le service `db`)

Exemple pour Render / Railway :
```env
DATABASE_URL=postgresql://user:password@external-db-url:5432/dbname
```

## 📚 Ressources

- [Next.js Docker Documentation](https://nextjs.org/docs/deployment#docker-image)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Docker Hub](https://hub.docker.com/_/postgres)

---

**Note** : Pour le développement local, utilisez `docker-compose.yml` (PostgreSQL uniquement).
