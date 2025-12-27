# Error Codes Reference

Complete list of API error responses and meanings

## HTTP Status Codes

### 400 Bad Request
Client sent invalid request

```json
{
  "error": "Bad Request",
  "message": "Invalid input format",
  "details": {
    "field": "email",
    "issue": "Invalid email format"
  }
}
```

**Common causes:**
- Missing required fields
- Invalid data type
- Format doesn't match expected pattern
- Invalid parameter values

**Fix:** Check request format against API documentation

### 401 Unauthorized
Authentication required or invalid

```json
{
  "error": "Unauthorized",
  "message": "Token missing or invalid"
}
```

**Common causes:**
- No Authorization header
- Token expired
- Invalid/corrupted token
- Wrong token type

**Fix:** 
1. Include valid token in Authorization header
2. Refresh token if expired
3. Login again if needed

### 403 Forbidden
Authenticated but not authorized

```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions"
}
```

**Common causes:**
- User role doesn't have permission
- Admin-only endpoint, not admin
- Cannot edit other user's data

**Fix:**
1. Check your user role
2. Ask admin for elevated permissions
3. Use different endpoint if available for your role

### 404 Not Found
Resource doesn't exist

```json
{
  "error": "Not Found",
  "message": "Vehicle not found with ID: xyz"
}
```

**Common causes:**
- Wrong resource ID
- Resource was deleted
- Typo in endpoint URL
- Resource from different account

**Fix:**
1. Verify resource ID is correct
2. Check resource exists
3. Verify URL spelling

### 409 Conflict
Request conflicts with existing data

```json
{
  "error": "Conflict",
  "message": "Email already registered"
}
```

**Common causes:**
- Creating duplicate resource
- Email already in use
- Vehicle number already exists

**Fix:**
1. Use different value
2. Check if resource exists
3. Update existing instead of creating

### 429 Too Many Requests
Rate limit exceeded

```json
{
  "error": "Rate Limit Exceeded",
  "message": "Too many requests. Try again in 15 minutes",
  "retry_after": 900
}
```

**Rate Limits:**
- General: 100 requests per 15 minutes
- Auth: 5 login attempts per 15 minutes
- Analytics: 50 requests per 15 minutes

**Fix:**
1. Wait before retrying
2. Reduce request frequency
3. Use caching when possible

### 500 Internal Server Error
Server-side error

```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

**Common causes:**
- Database connection failed
- Backend service crashed
- Unhandled exception
- Memory/CPU issue

**Fix:**
1. Retry after a few seconds
2. Check server status
3. Contact support if persists

### 503 Service Unavailable
Server is down or overloaded

```json
{
  "error": "Service Unavailable",
  "message": "Server is temporarily unavailable"
}
```

**Common causes:**
- Server maintenance
- Server overloaded
- Database offline
- Temporary outage

**Fix:**
1. Wait and retry
2. Check status page
3. Contact support

## Common Error Scenarios

### Login Fails
**Error:** `401 Unauthorized: Invalid credentials`

**Check:**
1. Email spelled correctly
2. Password correct (case-sensitive)
3. Account exists
4. Account not deactivated
5. Not locked after failed attempts

### Can't Upload Scan
**Error:** `400 Bad Request: Invalid fault codes format`

**Check:**
1. Fault codes are valid OBD codes
2. JSON format correct
3. All required fields included
4. Data types match (string/number)

### View Analytics
**Error:** `403 Forbidden: Insufficient permissions`

**Check:**
1. You have Manager or Admin role
2. Contact admin for role upgrade
3. Use different endpoint if available

### API Key Errors
**Error:** `401 Unauthorized: Invalid API Key`

**Check:**
1. API key exists and not revoked
2. Key included in header
3. Key not expired
4. Key has required scopes

## Response Headers

All error responses include:

```
HTTP/1.1 400 Bad Request
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1645000800
X-Request-ID: abc123
```

**Use X-Request-ID** when contacting support (helps troubleshoot)

---

**Error Codes Reference** | February 28, 2026
