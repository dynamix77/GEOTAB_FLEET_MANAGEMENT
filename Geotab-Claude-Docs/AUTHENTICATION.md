# Authentication Guide

Complete JWT authentication documentation

## JWT Token System

All endpoints (except login/register) require JWT authentication.

### Login

**Request:**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@foxfuel.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": {
    "id": "uuid-xxx",
    "email": "user@foxfuel.com",
    "role": "technician"
  }
}
```

### Using the Token

Include token in Authorization header:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/vehicles
```

### Token Expiration

- **Expires after:** 1 hour
- **To extend:** Use refresh endpoint before expiration
- **On expiration:** 401 Unauthorized returned

### Refresh Token

**Request:**
```bash
POST /api/auth/refresh
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

## Password Policy

All passwords must meet:
- **Length:** Minimum 12 characters
- **Uppercase:** At least 1 uppercase letter (A-Z)
- **Lowercase:** At least 1 lowercase letter (a-z)
- **Number:** At least 1 digit (0-9)
- **Symbol:** At least 1 special character (!@#$%^&*)
- **Reuse:** Cannot use last 5 passwords
- **Expiry:** Must change every 90 days

**Example valid password:** `SecurePass123!`
**Invalid passwords:**
- `password123` (no uppercase, no symbol)
- `MyPassword` (no number, no symbol)
- `Pass1!` (too short)

## Login Security

### Failed Attempt Lockout

- **After 5 failed attempts:** Account locked
- **Lockout duration:** 30 minutes
- **Reset:** Contact administrator or use "Forgot Password"

### Forgot Password

1. Click "Forgot Password" on login
2. Enter email address
3. Check email for reset link (valid 24 hours)
4. Create new password (must meet policy)
5. Login with new password

## Multi-Factor Authentication (MFA)

### Enable MFA

1. Go to Settings > Security
2. Click "Enable MFA"
3. Choose method:
   - Email codes
   - SMS text codes
   - Authenticator app

### Using MFA

After login:
1. Enter password
2. Enter verification code
3. Get code from:
   - Email (sent instantly)
   - SMS text (sent instantly)
   - Authenticator app (Google Authenticator, Authy, etc.)

### Backup Codes

When enabling MFA, save backup codes:
- 8-10 single-use codes
- Use if phone unavailable
- Keep in safe place
- Cannot be regenerated

## Role-Based Access

### Roles

| Role | Access | Use Case |
|------|--------|----------|
| **Technician** | View vehicles, upload scans, manage repairs | Field technician |
| **Manager** | Technician + create projects, view analytics | Fleet manager |
| **Admin** | Everything + user management, system settings | System administrator |

### Permission Examples

**Technician can:**
- ✅ View fleet
- ✅ Upload scans
- ✅ View repairs
- ❌ Create vehicles
- ❌ View analytics

**Manager can:**
- ✅ Everything technician can
- ✅ Create/edit projects
- ✅ View analytics
- ❌ Create users
- ❌ System settings

**Admin can:**
- ✅ Everything
- ✅ User management
- ✅ System settings
- ✅ Backup controls

## API Key Management (Advanced)

### Create API Key

1. Go to Settings > API Keys
2. Click "Create API Key"
3. Enter description
4. Select scopes (endpoints)
5. Copy key immediately
6. Save securely (cannot be recovered)

### Using API Key

```bash
curl -H "X-API-Key: your_api_key" \
  http://localhost:3000/api/vehicles
```

### Revoke API Key

1. Go to Settings > API Keys
2. Find key
3. Click "Revoke"
4. Confirm
5. Key immediately stops working

## Security Best Practices

1. **Never share tokens** with others
2. **Use HTTPS always** (encrypted transmission)
3. **Keep tokens secret** (don't log them)
4. **Store securely** (not in cookies)
5. **Use short expiry** (1 hour is good)
6. **Enable MFA** for admin accounts
7. **Rotate secrets** monthly
8. **Audit logins** regularly

---

**Authentication Guide** | February 28, 2026
