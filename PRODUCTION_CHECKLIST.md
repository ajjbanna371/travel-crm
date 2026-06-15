# Production Checklist

## Environment Variables
- [ ] `NODE_ENV=production`
- [ ] `DATABASE_URL` set
- [ ] `REDIS_URL` set
- [ ] `QUEUE_ENABLED=true`
- [ ] `CRON_SECRET` strong and private
- [ ] `JWT_SECRET` strong and private
- [ ] `NEXT_PUBLIC_APP_URL` set to HTTPS domain
- [ ] Storage variables configured

## Database
- [ ] MySQL reachable only from app network
- [ ] Migrations generated and applied
- [ ] Seed data reviewed
- [ ] Backups scheduled

## Redis
- [ ] Redis private to application network
- [ ] Workers can connect
- [ ] Queue health verified

## File Storage
- [ ] Bucket configured
- [ ] Public URL configured
- [ ] Private file signed URLs working
- [ ] Upload size limits enforced

## Auth / Security
- [ ] Secure cookies enabled in production
- [ ] No secrets committed
- [ ] HTTPS enabled
- [ ] Nginx security headers enabled

## Migrations
- [ ] `npm run db:generate`
- [ ] `npm run db:migrate`
- [ ] Migration verified on staging

## Workers
- [ ] `npm run workers` starts
- [ ] BullMQ queues connected
- [ ] Failed-job monitoring reviewed

## Cron Jobs
- [ ] `CRON_SECRET` configured
- [ ] Cron routes protected
- [ ] Cleanup job validated

## Backups
- [ ] Daily backup job configured
- [ ] Restore tested
- [ ] Retention policy documented

## Monitoring
- [ ] `/api/health` monitored
- [ ] App logs collected
- [ ] Worker logs collected
- [ ] Queue failures monitored

## Smoke Tests
- [ ] App loads
- [ ] Super Admin login works
- [ ] Agency Admin login works
- [ ] Driver login works
- [ ] File upload works
- [ ] PDF generation works
- [ ] Public package page works
- [ ] Booking inquiry works
- [ ] Cron health works

## Rollback Plan
- [ ] Previous image tag available
- [ ] Database backup available
- [ ] Migrations rollback strategy documented
