# Administrator Manual

System administration and operations guide

## User Management

### Create New User

1. Go to **Settings > Users**
2. Click **"Add User"**
3. Enter email address
4. Select role:
   - Technician (field staff)
   - Manager (fleet managers)
   - Admin (system admins)
5. Click **"Create"**
6. User receives email with password reset link

### Reset User Password

1. Go to **Settings > Users**
2. Find user in list
3. Click **"Reset Password"**
4. User receives email with reset link (valid 24 hours)
5. User creates new password

### Edit User Details

1. Go to **Settings > Users**
2. Click user email
3. Update:
   - Name
   - Email
   - Role
   - Status
4. Click **"Save"**

### Delete User

1. Go to **Settings > Users**
2. Find user
3. Click **"Delete"**
4. Confirm deletion
5. User account deactivated
6. Data preserved for audit trail

### Unlock Account

After 5 failed login attempts, account locks 30 minutes automatically.

To force unlock:
1. Go to **Settings > Users**
2. Find locked account
3. Click **"Unlock"**
4. Account immediately available

## System Maintenance

### Database Maintenance

```sql
-- Weekly optimization
VACUUM ANALYZE;

-- Check table sizes
SELECT schemaname, tablename, 
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) 
FROM pg_tables 
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Remove old audit logs (older than 90 days)
DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL '90 days';
```

### Server Health Check

```bash
# CPU and Memory usage
top -b -n 1 | head -20

# Disk usage
df -h

# Active connections
netstat -an | grep ESTABLISHED | wc -l

# Service status
systemctl status fox-fuel-api
systemctl status postgresql
```

### Backup Verification

```bash
# List recent backups
ls -lh /backups/fox_fuel/

# Test restore from backup
psql -U admin fox_fuel < /backups/fox_fuel/backup_TIMESTAMP.sql

# Verify data integrity
psql -U admin -d fox_fuel -c "SELECT COUNT(*) FROM vehicles;"
```

## Monitoring & Alerts

### Email Alerts Configuration

1. Go to **Settings > Alerts**
2. Configure alerts for:
   - System down
   - High CPU usage (>80%)
   - Database errors
   - Backup failures
   - Low disk space
3. Add email recipients
4. Set alert threshold

### View Alert History

1. Go to **Settings > Alert Log**
2. See all system alerts
3. Filter by:
   - Date range
   - Alert type
   - Severity

## Troubleshooting

### High Memory Usage

```bash
# Check memory-consuming processes
ps aux | sort -k4 -rn | head

# Restart service
systemctl restart fox-fuel-api

# Monitor continuously
watch -n 1 'free -h'
```

### Slow Database Queries

```sql
-- Find slow queries
SELECT query, mean_exec_time, calls 
FROM pg_stat_statements 
WHERE mean_exec_time > 1000 
ORDER BY mean_exec_time DESC;

-- Create index for slow query
CREATE INDEX idx_new ON table(column);

-- Reanalyze
ANALYZE table;
```

### Network Connectivity Issues

```bash
# Test API connectivity
curl -I http://localhost:3000

# Check firewall rules
sudo iptables -L | grep 3000

# View error logs
journalctl -u fox-fuel-api -n 50
```

### Database Connection Errors

```bash
# Test connection
psql -U admin -d fox_fuel -c "SELECT 1;"

# Check running services
systemctl status postgresql

# View database logs
tail -f /var/log/postgresql/postgresql.log
```

## Updates & Patches

### Security Updates

When notified of critical security patch:

1. Download patch
2. Test in staging environment
3. Schedule maintenance window (off-peak)
4. Backup database before update
5. Apply patch
6. Run tests
7. Monitor logs for errors
8. Notify users if downtime occurred

### Feature Updates

Planned feature updates:
- Q2 2026: Fleet replacement automation
- Q3 2026: Mobile fleet assignment
- Q4 2026: Advanced reporting

## Support & Resources

- **Technical Support:** tech@foxfuel.com
- **Documentation:** `/docs/README.md`
- **API Reference:** `/docs/API_REFERENCE.md`
- **Source Code:** GitHub repository
- **Emergency Line:** (555) 911-1111

---

**Administrator Manual** | February 28, 2026
