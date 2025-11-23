# 🐳 Docker Setup

## PostgreSQL avec Docker Compose

Ce projet utilise PostgreSQL en Docker pour le développement local.

### Démarrage rapide

```bash
# Démarrer PostgreSQL
docker-compose up -d

# Vérifier que le conteneur est en cours d'exécution
docker ps

# Générer le client Prisma
npm run db:generate

# Créer et appliquer les migrations
npm run db:migrate

# (Optionnel) Seed la base de données
npm run db:seed
```

### Configuration

La configuration PostgreSQL se trouve dans `docker-compose.yml` :

- **Port** : 5432
- **Utilisateur** : postgres
- **Mot de passe** : password
- **Base de données** : starter_nextjs
- **Network** : starter-network

### Commandes utiles

```bash
# Arrêter PostgreSQL
docker-compose down

# Arrêter et supprimer les volumes (⚠️ supprime les données)
docker-compose down -v

# Voir les logs
docker-compose logs -f postgres

# Accéder au conteneur PostgreSQL
docker exec -it starter-nextjs-postgres psql -U postgres -d starter_nextjs
```

### Commandes Prisma

```bash
# Générer le client Prisma
npm run db:generate

# Créer une migration
npm run db:migrate

# Push le schema sans créer de migration (dev uniquement)
npm run db:push

# Seed la base de données
npm run db:seed

# Ouvrir Prisma Studio (GUI pour la BDD)
npm run db:studio
```

## 🔮 Future : Network Docker avec Next.js

Plus tard, vous pourrez ajouter le service Next.js dans le même `docker-compose.yml` :

```yaml
services:
  nextjs:
    build: .
    container_name: starter-nextjs-app
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: "postgresql://postgres:password@postgres:5432/starter_nextjs?schema=public"
    depends_on:
      - postgres
    networks:
      - starter-network
```

Note : Dans ce cas, changez `localhost` par `postgres` dans la DATABASE_URL pour la communication inter-conteneurs.
