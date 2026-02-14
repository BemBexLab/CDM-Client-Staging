# SSL/HTTPS Setup Guide

This guide walks you through setting up SSL/HTTPS for your Car Deal Marketplace application using Let's Encrypt.

## 📋 Prerequisites

- Domain name pointing to your VPS IP address
- Docker and Docker Compose installed on VPS
- Application running via docker-compose.yml
- Port 80 and 443 open on your firewall

## 🔐 Option 1: Certbot with Docker (Recommended)

This method uses Certbot in a container to obtain and renew certificates automatically.

### Step 1: Update Docker Compose

Add Certbot service to your `docker-compose.yml`:

```yaml
services:
  # ... existing services ...

  certbot:
    image: certbot/certbot
    container_name: cdm_certbot
    volumes:
      - ./nginx/ssl:/etc/letsencrypt
      - ./nginx/certbot:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"

  nginx:
    # ... existing nginx config ...
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./nginx/certbot:/var/www/certbot:ro
```

### Step 2: Create SSL Directory

```bash
cd /opt/cdm
mkdir -p nginx/ssl nginx/certbot
```

### Step 3: Temporarily Update NGINX Config

Create `nginx/default.http-only.conf` for initial certificate generation:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # Allow Let's Encrypt ACME challenge
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        proxy_pass http://frontend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Update docker-compose.yml to use this config temporarily:
```yaml
nginx:
  volumes:
    - ./nginx/default.http-only.conf:/etc/nginx/conf.d/default.conf:ro
```

### Step 4: Start Services

```bash
docker compose up -d nginx
```

### Step 5: Obtain SSL Certificate

```bash
# Replace with your actual domain and email
docker compose run --rm certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email your-email@example.com \
  --agree-tos \
  --no-eff-email \
  -d your-domain.com \
  -d www.your-domain.com
```

### Step 6: Update NGINX to Use SSL

Copy the SSL configuration:
```bash
cp nginx/default.ssl.conf nginx/default.conf
```

Update the domain name in the config:
```bash
sed -i 's/your-domain.com/actual-domain.com/g' nginx/default.conf
```

Update docker-compose.yml:
```yaml
nginx:
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    - ./nginx/ssl/live/your-domain.com/fullchain.pem:/etc/nginx/ssl/fullchain.pem:ro
    - ./nginx/ssl/live/your-domain.com/privkey.pem:/etc/nginx/ssl/privkey.pem:ro
    - ./nginx/ssl/live/your-domain.com/chain.pem:/etc/nginx/ssl/chain.pem:ro
    - ./nginx/certbot:/var/www/certbot:ro
```

### Step 7: Restart NGINX

```bash
docker compose restart nginx
```

### Step 8: Test SSL

```bash
# Test HTTPS
curl -I https://your-domain.com

# Check SSL rating
# Visit: https://www.ssllabs.com/ssltest/analyze.html?d=your-domain.com
```

## 🔐 Option 2: Manual Certbot on Host

If you prefer to run Certbot directly on your VPS:

### Step 1: Install Certbot

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot

# CentOS/RHEL
sudo yum install certbot
```

### Step 2: Stop NGINX Container

```bash
docker compose stop nginx
```

### Step 3: Obtain Certificate

```bash
sudo certbot certonly --standalone \
  -d your-domain.com \
  -d www.your-domain.com \
  --email your-email@example.com \
  --agree-tos
```

Certificates will be saved to `/etc/letsencrypt/live/your-domain.com/`

### Step 4: Copy Certificates

```bash
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem /opt/cdm/nginx/ssl/
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem /opt/cdm/nginx/ssl/
sudo cp /etc/letsencrypt/live/your-domain.com/chain.pem /opt/cdm/nginx/ssl/
sudo chown -R $USER:$USER /opt/cdm/nginx/ssl/
```

### Step 5: Update Docker Compose

```yaml
nginx:
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    - ./nginx/ssl:/etc/nginx/ssl:ro
```

### Step 6: Update NGINX Config and Restart

```bash
cp nginx/default.ssl.conf nginx/default.conf
sed -i 's/your-domain.com/actual-domain.com/g' nginx/default.conf
docker compose up -d nginx
```

### Step 7: Setup Auto-Renewal

```bash
# Create renewal script
cat > /opt/cdm/renew-certs.sh << 'EOF'
#!/bin/bash
sudo certbot renew --quiet --pre-hook "docker compose -f /opt/cdm/docker-compose.yml stop nginx" --post-hook "sudo cp /etc/letsencrypt/live/your-domain.com/*.pem /opt/cdm/nginx/ssl/ && docker compose -f /opt/cdm/docker-compose.yml start nginx"
EOF

chmod +x /opt/cdm/renew-certs.sh

# Add to crontab (runs daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/cdm/renew-certs.sh") | crontab -
```

## 🔐 Option 3: Cloudflare SSL (Easiest)

If your domain uses Cloudflare:

### Step 1: Enable Cloudflare SSL

1. Log in to Cloudflare Dashboard
2. Select your domain
3. Go to SSL/TLS → Overview
4. Set SSL mode to "Full" or "Full (strict)"

### Step 2: Generate Origin Certificate

1. Go to SSL/TLS → Origin Server
2. Click "Create Certificate"
3. Save the certificate and private key

### Step 3: Add Certificates to Your Server

```bash
# Create certificate files
cat > nginx/ssl/cloudflare-cert.pem << EOF
-----BEGIN CERTIFICATE-----
[Your certificate here]
-----END CERTIFICATE-----
EOF

cat > nginx/ssl/cloudflare-key.pem << EOF
-----BEGIN PRIVATE KEY-----
[Your private key here]
-----END PRIVATE KEY-----
EOF
```

### Step 4: Update NGINX Config

Use `nginx/default.ssl.conf` and update:
```nginx
ssl_certificate /etc/nginx/ssl/cloudflare-cert.pem;
ssl_certificate_key /etc/nginx/ssl/cloudflare-key.pem;
# Comment out ssl_trusted_certificate line
```

### Step 5: Update Docker Compose and Restart

```yaml
nginx:
  volumes:
    - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    - ./nginx/ssl:/etc/nginx/ssl:ro
```

```bash
docker compose up -d nginx
```

## 🧪 Testing SSL Configuration

### Test Certificate

```bash
# Test SSL certificate
openssl s_client -connect your-domain.com:443 -servername your-domain.com

# Check certificate expiry
echo | openssl s_client -servername your-domain.com -connect your-domain.com:443 2>/dev/null | openssl x509 -noout -dates

# Verify certificate chain
curl -vI https://your-domain.com
```

### Test Security Headers

```bash
# Check security headers
curl -I https://your-domain.com

# Test HSTS header
curl -I https://your-domain.com | grep -i strict
```

### SSL Labs Test

Visit: https://www.ssllabs.com/ssltest/analyze.html?d=your-domain.com

Should achieve an A+ rating with the provided configuration.

## 🔧 Troubleshooting

### Certificate Not Found Error

```bash
# Check certificate location
ls -la /opt/cdm/nginx/ssl/

# Check NGINX logs
docker compose logs nginx

# Test NGINX config
docker compose exec nginx nginx -t
```

### Mixed Content Warnings

Update your application to use HTTPS URLs:
```env
NEXT_PUBLIC_API_URL=https://your-domain.com/api
```

### Certificate Renewal Failed

```bash
# Manual renewal
docker compose run --rm certbot renew

# Check renewal logs
docker compose logs certbot

# Force renewal
docker compose run --rm certbot renew --force-renewal
```

### Port 443 Not Accessible

```bash
# Check firewall
sudo ufw status
sudo ufw allow 443/tcp

# Check if port is in use
sudo lsof -i :443

# Check NGINX is listening
docker compose exec nginx netstat -tlnp | grep 443
```

## 🔄 Certificate Renewal

### Automatic Renewal (Docker)

With the Certbot container, certificates renew automatically every 12 hours.

Check renewal status:
```bash
docker compose logs certbot
```

### Manual Renewal

```bash
# Dry run test
docker compose run --rm certbot renew --dry-run

# Force renewal
docker compose run --rm certbot renew --force-renewal

# Reload NGINX after renewal
docker compose restart nginx
```

## 📊 Monitoring

### Check Certificate Expiry

```bash
# Add to crontab for monitoring
cat > /opt/cdm/check-ssl.sh << 'EOF'
#!/bin/bash
DOMAIN="your-domain.com"
EXPIRY_DATE=$(echo | openssl s_client -servername $DOMAIN -connect $DOMAIN:443 2>/dev/null | openssl x509 -noout -enddate | cut -d= -f2)
EXPIRY_EPOCH=$(date -d "$EXPIRY_DATE" +%s)
NOW_EPOCH=$(date +%s)
DAYS_LEFT=$(( ($EXPIRY_EPOCH - $NOW_EPOCH) / 86400 ))

if [ $DAYS_LEFT -lt 30 ]; then
    echo "WARNING: SSL certificate expires in $DAYS_LEFT days!"
fi
EOF

chmod +x /opt/cdm/check-ssl.sh

# Run weekly
(crontab -l 2>/dev/null; echo "0 0 * * 0 /opt/cdm/check-ssl.sh") | crontab -
```

## 🎯 Best Practices

1. **Always use HTTPS** in production
2. **Enable HSTS** (already configured)
3. **Use strong ciphers** (already configured)
4. **Monitor certificate expiry** (30-day warning)
5. **Test renewals regularly** with dry-run
6. **Keep backups** of certificates
7. **Use CAA records** in DNS
8. **Enable OCSP stapling** (already configured)

## 📚 Additional Resources

- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
- [SSL Labs Best Practices](https://github.com/ssllabs/research/wiki/SSL-and-TLS-Deployment-Best-Practices)
- [Mozilla SSL Configuration Generator](https://ssl-config.mozilla.org/)
- [Cloudflare SSL Documentation](https://developers.cloudflare.com/ssl/)
