# Docker Deployment Guide

This guide explains how to deploy the Car Deal Marketplace full-stack application using Docker.

## 📋 Table of Contents
- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [GitHub Actions Setup](#github-actions-setup)
- [Manual Deployment](#manual-deployment)
- [Troubleshooting](#troubleshooting)

## 🏗️ Architecture Overview

The application consists of 4 services:

1. **NGINX** (Port 80/443) - Reverse proxy and load balancer
2. **Frontend** (Next.js) - Runs on internal port 3000
3. **Backend** (NestJS) - Runs on internal port 3000
4. **PostgreSQL** - Database (internal only)

```
Internet → NGINX:80 → Frontend:3000 (Next.js)
                   ↘ Backend:3000 (NestJS) → PostgreSQL:5432
```

## ✅ Prerequisites

### Local Development
- Docker 24.0+ and Docker Compose 2.20+
- Node.js 20+ (for local development)
- Git

### VPS/Production Server
- Ubuntu 22.04+ or similar Linux distribution
- Docker and Docker Compose installed
- SSH access with sudo privileges
- Minimum 2GB RAM, 2 CPU cores
- 20GB+ free disk space

## 🚀 Quick Start

### 1. Clone and Configure

```bash
cd /Users/ammadkhan/coding/cdm
cp .env.example .env
```

Edit `.env` and fill in your actual values:
- Database credentials
- JWT secrets (minimum 32 characters)
- Supabase credentials
- API URLs

### 2. Update Next.js Configuration

Add this to `Car-Deal-Marketplace/next.config.ts`:

```typescript
const nextConfig = {
  output: 'standalone', // Required for Docker deployment
  // ... your other config
};
```

### 3. Build and Run Locally

```bash
# Build all services
docker compose build

# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Check service status
docker compose ps
```

### 4. Access the Application

- Frontend: http://localhost
- Backend API: http://localhost/api
- Health Check: http://localhost/health

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=cdm

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret_min_32_chars

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# SMTP (required for forgot-password OTP emails)
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=no-reply@your-domain.com
SMTP_PASS=your_smtp_pass
SMTP_FROM=no-reply@your-domain.com

# Public Variables (Frontend)
NEXT_PUBLIC_API_URL=http://your-domain.com/api
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_next_public_supabase_anon_key
```

### NGINX Configuration

The NGINX configuration (`nginx/default.conf`) includes:
- Reverse proxy for frontend and backend
- Rate limiting
- Gzip compression
- Security headers
- WebSocket support
- Static file caching

To enable SSL, add certificates and update the configuration:

```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    # ... rest of config
}
```

## 🤖 GitHub Actions Setup

### Required GitHub Secrets

Go to your repository Settings → Secrets and Variables → Actions, and add:

| Secret Name | Description | Example |
|------------|-------------|---------|
| `VPS_HOST` | Your VPS IP address or domain | `192.168.1.100` |
| `VPS_USERNAME` | SSH username | `root` or `ubuntu` |
| `VPS_SSH_KEY` | Private SSH key | Contents of `~/.ssh/id_rsa` |
| `VPS_PORT` | SSH port (optional) | `22` |
| `POSTGRES_USER` | Database user | `postgres` |
| `POSTGRES_PASSWORD` | Database password | `secure_password` |
| `POSTGRES_DB` | Database name | `cdm` |
| `JWT_SECRET` | JWT secret | `min_32_char_secret` |
| `JWT_REFRESH_SECRET` | JWT refresh secret | `min_32_char_secret` |
| `SUPABASE_URL` | Supabase project URL | `https://xxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anon key | `eyJhbGc...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service key | `eyJhbGc...` |
| `SMTP_HOST` | SMTP host for backend emails | `smtp.zoho.com` |
| `SMTP_PORT` | SMTP port | `465` |
| `SMTP_SECURE` | SMTP SSL/TLS flag | `true` |
| `SMTP_USER` | SMTP username/from mailbox | `no-reply@yourdomain.com` |
| `SMTP_PASS` | SMTP app password | `your-app-password` |
| `SMTP_FROM` | Sender email address | `no-reply@yourdomain.com` |
| `NEXT_PUBLIC_API_URL` | Public API URL | `https://yourdomain.com/api` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase URL | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase key | `eyJhbGc...` |

### Generate SSH Key for GitHub Actions

On your local machine:

```bash
# Generate a new SSH key
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_actions

# Copy the public key to your VPS
ssh-copy-id -i ~/.ssh/github_actions.pub user@your-vps-ip

# Copy the private key content to GitHub Secrets as VPS_SSH_KEY
cat ~/.ssh/github_actions
```

### Deployment Workflow

The workflow automatically:
1. Triggers on push to `main` branch
2. Builds Docker images
3. Copies files to VPS via SCP
4. Deploys using Docker Compose
5. Verifies deployment health
6. Shows logs on failure

### Manual Trigger

You can manually trigger deployment from GitHub:
1. Go to Actions tab
2. Select "Deploy to VPS" workflow
3. Click "Run workflow"

## 🔧 Manual Deployment

### Initial VPS Setup

```bash
# SSH into your VPS
ssh user@your-vps-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose-plugin -y

# Create deployment directory
sudo mkdir -p /opt/cdm
sudo chown $USER:$USER /opt/cdm
```

### Deploy Manually

```bash
# On your local machine, copy files to VPS
rsync -avz --exclude 'node_modules' \
           --exclude '.git' \
           --exclude '.next' \
           --exclude 'dist' \
           /Users/ammadkhan/coding/cdm/ \
           user@your-vps:/opt/cdm/

# SSH into VPS
ssh user@your-vps

# Navigate to project
cd /opt/cdm

# Create .env file
nano .env
# (paste your environment variables)

# Build and start
docker compose build
docker compose up -d

# Check logs
docker compose logs -f
```

## 🩺 Troubleshooting

### Check Service Status

```bash
# View running containers
docker compose ps

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx

# Check container resource usage
docker stats
```

### Common Issues

#### Frontend build fails
```bash
# Ensure next.config.ts has output: 'standalone'
# Rebuild without cache
docker compose build --no-cache frontend
```

#### Backend can't connect to database
```bash
# Check DATABASE_URL in .env
# Verify postgres is running
docker compose ps postgres

# Check postgres logs
docker compose logs postgres
```

#### NGINX returns 502 Bad Gateway
```bash
# Check if backend/frontend are running
docker compose ps

# Test backend health directly
docker compose exec backend wget -O- http://localhost:3000/api/health

# Test frontend health
docker compose exec frontend wget -O- http://localhost:3000
```

#### Port 80 already in use
```bash
# Find what's using port 80
sudo lsof -i :80

# Stop conflicting service
sudo systemctl stop apache2  # or nginx, etc.
```

### Restart Services

```bash
# Restart all services
docker compose restart

# Restart specific service
docker compose restart backend

# Rebuild and restart
docker compose up -d --build
```

### Clean Deployment

```bash
# Stop and remove everything
docker compose down -v

# Remove all images
docker compose down --rmi all

# Clean up Docker system
docker system prune -a --volumes

# Rebuild from scratch
docker compose build --no-cache
docker compose up -d
```

### Database Migrations

```bash
# Run Prisma migrations manually
docker compose exec backend npx prisma migrate deploy

# View migration status
docker compose exec backend npx prisma migrate status

# Generate Prisma client
docker compose exec backend npx prisma generate
```

## 📊 Monitoring

### Health Checks

```bash
# NGINX health
curl http://localhost/health

# Backend health
curl http://localhost/api/health

# Check all container health
docker compose ps
```

### View Logs

```bash
# All services
docker compose logs -f

# Last 100 lines
docker compose logs --tail=100

# Specific service with timestamps
docker compose logs -f -t backend
```

### Resource Usage

```bash
# Container stats
docker stats

# Disk usage
docker system df

# Volume usage
docker volume ls
```

## 🔒 Security Recommendations

1. **Use strong passwords** for all services
2. **Enable SSL/TLS** with Let's Encrypt
3. **Set up firewall** (ufw or iptables)
4. **Regular backups** of database volumes
5. **Keep Docker and images updated**
6. **Use secrets management** for sensitive data
7. **Enable rate limiting** (already configured in NGINX)
8. **Monitor logs** for suspicious activity

## 📝 Backup and Restore

### Backup Database

```bash
# Backup PostgreSQL
docker compose exec postgres pg_dump -U postgres cdm > backup.sql

# Backup with timestamp
docker compose exec postgres pg_dump -U postgres cdm > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore Database

```bash
# Restore from backup
cat backup.sql | docker compose exec -T postgres psql -U postgres cdm
```

## 🎯 Next Steps

- Set up SSL certificates with Let's Encrypt
- Configure automated backups
- Set up monitoring with Prometheus/Grafana
- Implement log aggregation
- Configure CI/CD pipeline for staging environment

---

For more information, see:
- [Docker Documentation](https://docs.docker.com/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [NestJS Documentation](https://docs.nestjs.com/)
- [NGINX Documentation](https://nginx.org/en/docs/)
