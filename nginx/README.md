nginx directory

- `ssl/`   : Intended to hold copied certificate files if you choose to store non-sensitive copies here. Do NOT commit private keys (`privkey.pem`) to public repositories. Recommended: keep this empty and mount `/etc/letsencrypt` into the container or copy certs on the server only.

- `certbot/`: Webroot for ACME HTTP challenges. Certbot will write temporary files under `/.well-known/acme-challenge/` here during issuance. These files are ephemeral.

Quick workflow (recommended):
1. Issue certs on the host using Certbot with webroot pointing to this directory. Example:

   sudo certbot certonly --webroot -w /root/CDM-MonoRepo/nginx/certbot -d cardealmarketplace.com -d www.cardealmarketplace.com

2. Mount `/etc/letsencrypt` into the nginx container (or copy the live certs into `nginx/ssl` on the host). Do NOT commit the private key to git.

3. Reload nginx after renewal. Example (deploy hook):

   sudo certbot renew --deploy-hook "docker compose exec nginx nginx -s reload"

If you want to track these folders in Git, we include an empty `.gitkeep` file in each. Replace with real files only on the server; avoid committing secrets to the repository.
