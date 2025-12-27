# Security & Compliance Guide

Security best practices and compliance documentation

## Authentication Security

### JWT Tokens
- Expire after 1 hour
- Stored securely on client
- Never logged to files
- Signed with secret key
- Refresh mechanism available

### Password Security
- Minimum 12 characters
- Must include uppercase, lowercase, number, symbol
- Hashed with bcrypt (12 rounds)
- No reuse of last 5 passwords
- Must change every 90 days

### Multi-Factor Authentication
- Optional for all users
- Supported methods:
  - Email verification
  - SMS text codes
  - Authenticator app
- Backup codes provided

## Data Protection

### Encryption
- All data encrypted in transit (HTTPS)
- TLS 1.2+ required
- Passwords hashed (bcrypt)
- Sensitive data encrypted at rest
- Keys rotated monthly

### Access Control
- Role-Based Access Control (RBAC)
- Three roles: Technician, Manager, Admin
- Least privilege principle
- User permissions logged

### Data Retention
- Audit logs: 1 year
- Backups: 30 days
- Deleted user data: 90 days
- Personal data: Per user request

## Compliance

### GDPR Compliance
- User data deletion on request (30-day process)
- Data export available (GDPR right to data)
- Privacy policy provided
- Consent tracking enabled

### SOC 2 Compliance
- Access logs maintained
- Audit trails kept 1 year
- Incident response plan
- Security assessments quarterly
- Penetration testing annually

## Incident Response

### Data Breach Procedure
1. Isolate affected systems immediately
2. Notify affected users within 24 hours
3. Document incident details
4. Investigate root cause
5. Implement fix
6. Restore from backup if needed
7. Conduct post-mortem review

### Emergency Contacts
- Security: security@foxfuel.com
- Incident Response: (555) 999-9999
- Executive: exec@foxfuel.com

## API Key Management

### Creating API Keys
1. Go to Settings > API Keys
2. Click "New Key"
3. Enter description
4. Select permissions/scopes
5. Copy immediately (cannot be recovered)
6. Store securely

### Revoking API Keys
1. Go to Settings > API Keys
2. Find key
3. Click "Revoke"
4. Confirm action
5. Key immediately stops working

## Audit Logging

All actions logged:
- User login/logout with timestamps
- Data access (who, when, what)
- Data modifications (changes, deletes)
- Role changes
- API key creation/revocation
- Failed authentication attempts

**View logs:** Settings > Audit Log
**Export logs:** Settings > Export Logs (CSV)
**Retention:** 1 year

## Vulnerability Reporting

**Found a security issue?**

DO NOT publicly disclose.

**Instead:**
1. Email: security@foxfuel.com
2. Describe vulnerability clearly
3. Include proof of concept if possible
4. Allow 30 days for fix before disclosure

We take security seriously and respond promptly.

## Security Checklist

- [ ] All passwords changed from defaults
- [ ] Two-factor enabled for admins
- [ ] SSL certificate valid and renewed
- [ ] Firewall properly configured
- [ ] Backups tested and working
- [ ] Access logs reviewed
- [ ] No default credentials present
- [ ] Secrets stored in vault
- [ ] Regular security updates applied
- [ ] Monitoring alerts enabled

---

**Security Guide** | February 28, 2026
