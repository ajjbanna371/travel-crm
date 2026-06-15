# Deployment Guide

## 1. Server Requirements
- Node.js 20 LTS
- Docker and Docker Compose v2
- MySQL 8.4
- Redis 7
- Nginx 1.27 or compatible reverse proxy
- At least 2 CPU, 4 GB RAM for small production use

## 2. Environment Setup
- Copy `.env.production.example` to `.env.production`
- Set strong values for `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, and `CRON_SECRET`
- Point `NEXT_PUBLIC_APP_URL` at the public HTTPS domain
- Set storage credentials for S3/R2/MinIO if not using local storage

## 3. Docker Deployment
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```
- App runs on port `3000`
- Worker runs as a separate container
- MySQL and Redis run with persistent volumes

## 4. Manual Deployment
```bash
npm ci
npm run db:generate
npm run db:migrate
npm run build
npm run start
```
- Start workers in a second terminal:
```bash
npm run workers
```

## 5. Database Migration
1. Verify `DATABASE_URL`
2. Run `npm run db:generate` when schema changes
3. Run `npm run db:migrate`
4. Confirm migrations on the production database before app rollout

## 6. Seed Command
```bash
npm run db:seed
```
- Use only on fresh environments or controlled reset scenarios

## 7. Worker Startup
```bash
npm run workers
```
- Requires `REDIS_URL`
- Handles WhatsApp, PDF, FASTag, GPS, notifications, billing, reports, and cleanup queues

## 8. Nginx Setup
- Use `nginx/default.conf`
- Proxy to `app:3000`
- Keep `client_max_body_size 50M`
- Terminate TLS at Nginx or upstream load balancer

## 9. SSL Setup with Certbot
```bash
sudo certbot --nginx -d crm.example.com
```
- Redirect HTTP to HTTPS
- Renew certificates automatically with systemd timer or cron

## 10. Backup and Restore
- Daily backups with `scripts/backup-db.sh`
- Restore with `scripts/restore-db.sh <backup-file>`
- Keep 7/30/90 day retention tiers
- Test restore on a staging database regularly

## 11. Health Checks
- `GET /api/health`
- Validate application, database, and Redis status
- Monitor worker logs and failed job queues

## 12. Troubleshooting
- If migration fails, confirm the database is reachable
- If workers do not process jobs, confirm Redis and `QUEUE_ENABLED=true`
- If uploads fail, verify storage credentials and bucket settings
- If cron fails, confirm `CRON_SECRET` and `Authorization: Bearer ...`
