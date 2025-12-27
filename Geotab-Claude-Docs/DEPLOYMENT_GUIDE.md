# Deployment Guide

Complete production deployment instructions

## Pre-Deployment Checklist

- [ ] All code tested locally
- [ ] Database backed up
- [ ] Environment variables configured
- [ ] SSL certificate obtained
- [ ] Firewall rules updated
- [ ] Monitoring set up
- [ ] Backup procedure tested
- [ ] Team notified

## System Requirements

### Hardware
- Server: 2+ CPU cores, 4GB RAM minimum
- Database: 10GB storage
- Backup: External/cloud storage

### Software
- Node.js 18+ LTS
- PostgreSQL 14+
- Redis (optional)
- Git

### Network
- HTTPS/SSL certificate
- Port 3000 (backend)
- Port 5173 (web)
- Port 5000 (ML)

## Environment Setup

### Create Backend .env File

```bash
# Database
DB_HOST=your-db-server.com
DB_PORT=5432
DB_NAME=fox_fuel
DB_USER=admin
DB_PASSWORD=VERY_STRONG_PASSWORD_HERE

# JWT
JWT_SECRET=RANDOM_SECRET_KEY_32_CHARS_LONG
JWT_EXPIRY=3600

# Claude API
CLAUDE_API_KEY=sk-ant-your-key-here

# Geotab
GEOTAB_USER=your_email@foxfuel.com
GEOTAB_PASSWORD=your_password
GEOTAB_DATABASE=Fox_fuel

# Server
NODE_ENV=production
PORT=3000
LOG_LEVEL=info

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=alerts@foxfuel.com
EMAIL_PASSWORD=app_password

# Redis (optional)
REDIS_HOST=localhost
REDIS_PORT=6379
```

**Security Notes:**
- Use strong passwords (20+ characters, mixed case, numbers, symbols)
- Store secrets in vault or managed service
- Never commit .env to Git
- Rotate secrets monthly
- Use different values for dev/staging/production

## Database Setup

### 1. Create Database

```bash
createdb -U admin fox_fuel
```

### 2. Run Migrations

```bash
cd backend
npm run migrate
```

### 3. Seed Initial Data

```bash
npm run seed
```

### 4. Verify Setup

```bash
psql -U admin -d fox_fuel -c "SELECT COUNT(*) FROM vehicles;"
# Should output: 9
```

## Backend Deployment

### 1. Install Dependencies

```bash
cd backend
npm install --production
```

### 2. Build for Production

```bash
npm run build
```

### 3. Start Service

**Option A: Direct Start**
```bash
npm start
```

**Option B: Process Manager (Recommended)**
```bash
npm install -g pm2
pm2 start server.js --name "fox-fuel-api"
pm2 startup
pm2 save
```

### 4. Verify Running

```bash
curl http://localhost:3000/health
# Should return: { "status": "ok" }
```

## Web Dashboard Deployment

### 1. Build for Production

```bash
cd web
npm install --production
npm run build
```

### 2. Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

### 3. Or Deploy to Server

```bash
cp -r dist /var/www/fox-fuel-web

# Configure nginx (see nginx.conf section)
```

### 4. Set Environment Variables

```
VITE_API_URL=https://api.foxfuel.com
VITE_CLAUDE_API_KEY=sk-ant-...
```

## Mobile App Deployment

### iOS

```bash
cd mobile
eas build --platform ios --auto-submit
```

### Android

```bash
eas build --platform android --auto-submit
```

## ML Service Deployment

```bash
cd ml-service
pip install -r requirements.txt
python app.py
```

Runs on port 5000

## SSL/HTTPS Setup

### Obtain Certificate (Let's Encrypt)

```bash
certbot certonly --standalone -d api.foxfuel.com
```

### Configure Nginx

```nginx
server {
  listen 443 ssl http2;
  server_name api.foxfuel.com;
  
  ssl_certificate /etc/letsencrypt/live/api.foxfuel.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.foxfuel.com/privkey.pem;
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  
  location / {
    proxy_pass http://localhost:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }
}

server {
  listen 80;
  server_name api.foxfuel.com;
  redirect 301 https://$server_name$request_uri;
}
```

### Restart Web Server

```bash
sudo systemctl restart nginx
```

## Monitoring & Logging

### Backend Logs

```bash
tail -f ~/.pm2/logs/fox-fuel-api-out.log
```

### View All Logs

```bash
pm2 logs
```

### Health Check

```bash
curl -s http://localhost:3000/health | jq
```

### Monitor Performance

```bash
top -p $(pgrep -f "node server.js")
```

## Backup Procedure

### Daily Backup Script

```bash
#!/bin/bash
BACKUP_DIR="/backups/fox_fuel"
DATE=$(date +%Y%m%d_%H%M%S)

pg_dump -U admin fox_fuel > $BACKUP_DIR/backup_$DATE.sql
gzip $BACKUP_DIR/backup_$DATE.sql

# Keep only last 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

echo "Backup complete: backup_$DATE.sql.gz"
```

### Schedule with Cron

```bash
crontab -e
# Add: 0 2 * * * /path/to/backup_script.sh
```

### Verify Backup

```bash
ls -lh /backups/fox_fuel/backup_*.sql.gz
# Should show recent backups
```

## Rollback Procedure

If deployment fails:

```bash
# Stop current version
pm2 stop fox-fuel-api

# Restore database
psql fox_fuel < /backups/fox_fuel/backup_TIMESTAMP.sql

# Restore code
git checkout previous-version
npm start
```

## Post-Deployment Checklist

- [ ] All systems online
- [ ] No errors in logs
- [ ] Health endpoint responds
- [ ] Database connected
- [ ] Can login to web
- [ ] Mobile app connects
- [ ] Geotab syncing
- [ ] Alerts working
- [ ] ML predictions running

## Testing Deployment

```bash
# Test API
curl https://api.foxfuel.com/health

# Test web
curl -I https://fleet.foxfuel.com

# Test database
psql -U admin -d fox_fuel -c "SELECT COUNT(*) FROM vehicles;"

# Test Geotab sync
curl -H "Authorization: Bearer TOKEN" \
  https://api.foxfuel.com/api/geotab/fleet-status

# Test alerts
curl -H "Authorization: Bearer TOKEN" \
  https://api.foxfuel.com/api/alerts
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3000 in use | `lsof -i :3000` then `kill -9 <PID>` |
| Database won't connect | Check DB_HOST, DB_PORT, credentials |
| High memory usage | Restart service: `pm2 restart fox-fuel-api` |
| Slow queries | Run `VACUUM ANALYZE;` in database |
| SSL errors | Check certificate path and renewal |
| Out of disk space | `df -h` and clean old backups |

## Performance Tuning

### Database
```sql
-- Analyze slow queries
EXPLAIN ANALYZE SELECT * FROM repairs;

-- Create missing indexes
CREATE INDEX idx_vehicle_health ON vehicles(health_score);

-- Optimize
VACUUM ANALYZE;
```

### Backend
```bash
# Monitor performance
node --prof server.js
node --prof-process isolate-*.log > profile.txt
```

### Web Build
```bash
npm run build -- --analyze
```

---

**Deployment Guide** | February 28, 2026 | Production Ready
