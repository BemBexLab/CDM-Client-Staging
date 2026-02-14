# Docker Quick Reference

## 🚀 Getting Started

### Production Deployment
```bash
# Start all services
docker compose up -d

# Build and start
docker compose up -d --build

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v
```

### Development Mode
```bash
# Start development environment with hot-reload
docker compose -f docker-compose.dev.yml up

# Run in background
docker compose -f docker-compose.dev.yml up -d

# Stop development environment
docker compose -f docker-compose.dev.yml down
```

## 📋 Common Commands

### View Status & Logs
```bash
# Check running containers
docker compose ps

# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx

# Last 100 lines
docker compose logs --tail=100

# Logs with timestamps
docker compose logs -f -t
```

### Restart Services
```bash
# Restart all services
docker compose restart

# Restart specific service
docker compose restart backend

# Rebuild and restart
docker compose up -d --build backend
```

### Execute Commands in Containers
```bash
# Access backend shell
docker compose exec backend sh

# Access frontend shell
docker compose exec frontend sh

# Access PostgreSQL
docker compose exec postgres psql -U postgres -d cdm

# Run Prisma migrations
docker compose exec backend npx prisma migrate deploy

# Generate Prisma client
docker compose exec backend npx prisma generate

# Run NestJS commands
docker compose exec backend npm run migration:create
```

## 🗄️ Database Operations

### Prisma Migrations
```bash
# Create new migration
docker compose exec backend npx prisma migrate dev --name migration_name

# Apply migrations
docker compose exec backend npx prisma migrate deploy

# Check migration status
docker compose exec backend npx prisma migrate status

# Reset database (⚠️ DANGER: Deletes all data)
docker compose exec backend npx prisma migrate reset
```

### Database Backup & Restore
```bash
# Backup database
docker compose exec postgres pg_dump -U postgres cdm > backup_$(date +%Y%m%d).sql

# Restore database
cat backup.sql | docker compose exec -T postgres psql -U postgres cdm

# Export to compressed file
docker compose exec postgres pg_dump -U postgres cdm | gzip > backup.sql.gz

# Restore from compressed file
gunzip -c backup.sql.gz | docker compose exec -T postgres psql -U postgres cdm
```

### Direct Database Access
```bash
# Connect to PostgreSQL
docker compose exec postgres psql -U postgres -d cdm

# Run SQL query
docker compose exec postgres psql -U postgres -d cdm -c "SELECT * FROM users LIMIT 10;"

# Export query results to CSV
docker compose exec postgres psql -U postgres -d cdm -c "COPY (SELECT * FROM users) TO STDOUT CSV HEADER" > users.csv
```

## 🧹 Cleanup & Maintenance

### Remove Containers & Images
```bash
# Stop and remove containers
docker compose down

# Remove containers and volumes
docker compose down -v

# Remove containers, volumes, and images
docker compose down -v --rmi all

# Remove unused images
docker image prune -a

# Full system cleanup (⚠️ removes all unused Docker resources)
docker system prune -a --volumes
```

### Rebuild Services
```bash
# Rebuild all services without cache
docker compose build --no-cache

# Rebuild specific service
docker compose build --no-cache backend

# Rebuild and restart
docker compose up -d --build --force-recreate
```

## 📊 Monitoring & Debugging

### Resource Usage
```bash
# Container stats (CPU, Memory, Network)
docker stats

# Disk usage
docker system df

# Detailed disk usage
docker system df -v

# Volume list
docker volume ls

# Inspect volume
docker volume inspect cdm_postgres_data
```

### Health Checks
```bash
# Check NGINX health
curl http://localhost/health

# Check backend health
docker compose exec backend wget -O- http://localhost:3000/api/health

# Check frontend
docker compose exec frontend wget -O- http://localhost:3000

# Check all container health status
docker compose ps
```

### Inspect Services
```bash
# Inspect backend container
docker compose exec backend env

# View container configuration
docker inspect cdm_backend

# View network configuration
docker network inspect cdm_cdm_network

# Check port mappings
docker compose port nginx 80
```

## 🔧 Troubleshooting

### Port Conflicts
```bash
# Find process using port 80
sudo lsof -i :80

# Kill process on port 80
sudo kill -9 $(sudo lsof -t -i:80)

# Use different port in docker-compose.yml
# ports:
#   - "8080:80"
```

### Container Won't Start
```bash
# View full logs
docker compose logs backend

# Check container status
docker compose ps -a

# Inspect container
docker inspect cdm_backend

# Start with verbose output
docker compose up backend
```

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker compose ps postgres

# Check PostgreSQL logs
docker compose logs postgres

# Test connection from backend
docker compose exec backend nc -zv postgres 5432

# Verify DATABASE_URL
docker compose exec backend env | grep DATABASE_URL
```

### Build Failures
```bash
# Build with verbose output
docker compose build --progress=plain backend

# Build without cache
docker compose build --no-cache backend

# Check Docker build context
docker compose build --progress=plain 2>&1 | grep -i error
```

### Performance Issues
```bash
# Check resource usage
docker stats

# Limit container resources in docker-compose.yml:
# services:
#   backend:
#     deploy:
#       resources:
#         limits:
#           cpus: '1'
#           memory: 1G

# Prune unused resources
docker system prune -a
```

## 🔐 Environment Variables

### Load Environment Variables
```bash
# Load from .env file
docker compose --env-file .env up -d

# Load from custom file
docker compose --env-file .env.production up -d

# Override variables
POSTGRES_PASSWORD=newpass docker compose up -d
```

### View Container Environment
```bash
# View all environment variables
docker compose exec backend env

# View specific variable
docker compose exec backend env | grep DATABASE_URL

# Test environment in container
docker compose exec backend sh -c 'echo $DATABASE_URL'
```

## 📦 Image Management

### List Images
```bash
# List all images
docker images

# List CDM images only
docker images | grep cdm

# Remove specific image
docker rmi cdm_backend:latest

# Remove all unused images
docker image prune -a
```

### Build & Tag Images
```bash
# Build with custom tag
docker compose build backend --tag cdm_backend:v1.0

# Tag existing image
docker tag cdm_backend:latest cdm_backend:v1.0

# Push to registry
docker push your-registry/cdm_backend:v1.0
```

## 🌐 Network Management

### Network Commands
```bash
# List networks
docker network ls

# Inspect network
docker network inspect cdm_cdm_network

# Test connectivity between containers
docker compose exec backend ping frontend
docker compose exec frontend ping backend
```

## 💡 Best Practices

### Before Deploying
```bash
# 1. Test locally
docker compose up -d
docker compose logs -f

# 2. Check health
curl http://localhost/health

# 3. Run tests
docker compose exec backend npm test

# 4. Backup database
docker compose exec postgres pg_dump -U postgres cdm > backup.sql

# 5. Deploy
git push origin main  # Triggers GitHub Actions
```

### Regular Maintenance
```bash
# Weekly: Prune unused resources
docker system prune -f

# Daily: Check logs for errors
docker compose logs --tail=100 | grep -i error

# Daily: Monitor resource usage
docker stats --no-stream

# Monthly: Update images
docker compose pull
docker compose up -d
```

## 📚 Additional Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Docker CLI Reference](https://docs.docker.com/engine/reference/commandline/cli/)
- [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Project Deployment Guide](./DEPLOYMENT.md)
