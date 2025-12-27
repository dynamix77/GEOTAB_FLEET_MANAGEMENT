# Rate Limiting

API request rate limits and usage guidelines

## Rate Limits

### General API Requests
- **Limit:** 100 requests per 15 minutes
- **Per IP:** Shared pool
- **Reset:** Every 15 minutes

### Authentication Endpoints
- **Login Limit:** 5 attempts per 15 minutes
- **Register Limit:** 10 per 15 minutes
- **Lockout:** After 5 failed logins, account locked 30 minutes

### Analytics Endpoints
- **Limit:** 50 requests per 15 minutes
- **Caching:** Responses cached 1 hour (counts as 1 request)

### Webhook/Callbacks
- **Limit:** 100 per hour
- **Timeout:** 10 seconds per request
- **Retries:** Automatic retry 3 times on failure

## Checking Your Limits

All API responses include rate limit headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1645000800
```

**Meaning:**
- **Limit:** 100 requests allowed per 15 minutes
- **Remaining:** 87 requests left before reset
- **Reset:** Unix timestamp when limits reset

**In Python:**
```python
import requests

response = requests.get('http://localhost:3000/api/vehicles')
remaining = response.headers.get('X-RateLimit-Remaining')
limit = response.headers.get('X-RateLimit-Limit')

print(f"Requests remaining: {remaining}/{limit}")
```

## What Happens When Limit Exceeded

### 429 Too Many Requests Response

```json
{
  "error": "Rate Limit Exceeded",
  "message": "Too many requests. Try again in 15 minutes",
  "retry_after": 900
}
```

**retry_after:** Seconds to wait before retrying

**Don't:** Keep hammering the API
**Do:** Wait the specified time before retrying

## Optimizing API Usage

### 1. Use Caching

**Bad** (makes 5 requests):
```python
for i in range(5):
  response = requests.get('/api/vehicles')
```

**Good** (makes 1 request, cached for 5 min):
```python
response = requests.get('/api/vehicles')
vehicles = response.json()
# Use vehicles data multiple times
```

### 2. Batch Requests

**Bad** (10 requests):
```python
for vehicle_id in ids:
  response = requests.get(f'/api/vehicles/{vehicle_id}')
```

**Good** (1 request):
```python
response = requests.get('/api/vehicles')
all_vehicles = {v['id']: v for v in response.json()['data']}
```

### 3. Paginate Results

**Bad** (asks for 10,000 repairs):
```python
response = requests.get('/api/repairs?limit=10000')
```

**Good** (fetches 25 at a time):
```python
offset = 0
all_repairs = []
while True:
  response = requests.get(f'/api/repairs?limit=25&offset={offset}')
  data = response.json()['data']
  if not data:
    break
  all_repairs.extend(data)
  offset += 25
```

### 4. Use Appropriate Endpoints

**Bad** (many requests):
```python
# Get all repairs for all vehicles
for vehicle in vehicles:
  repairs = requests.get(f'/api/repairs?vehicle_id={vehicle["id"]}')
```

**Good** (single request):
```python
# Get all repairs across all vehicles
all_repairs = requests.get('/api/repairs')
```

## Per-User Limits

Users have individual rate limits (not shared):
- Admin: 200 requests per 15 min
- Manager: 150 requests per 15 min
- Technician: 100 requests per 15 min

Higher roles get higher limits.

## Burst Allowance

Some endpoints allow brief bursts above normal limit:
- Initial burst: +50% over limit allowed
- Duration: Up to 30 seconds
- Then: Returns to normal limits
- Purpose: Accommodate UI interactions

## Best Practices

1. **Cache responses** when possible
2. **Batch requests** instead of looping
3. **Implement backoff** on rate limit errors
4. **Monitor headers** for remaining limit
5. **Use webhooks** instead of polling
6. **Paginate large results** with limit/offset

## Rate Limit Examples

### Example 1: Login Attempts

```bash
# Attempt 1: Success
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@foxfuel.com","password":"wrong"}'
# Remaining: 4

# Attempt 2-4: Failures (wrong password)
# Remaining: 3, 2, 1

# Attempt 5: Last attempt before lockout
# Remaining: 0

# Attempt 6: Account locked
# Response: 429 Too Many Requests
# Message: "Account locked. Try again in 30 minutes"
```

### Example 2: Analytics Export

```bash
# First request: Calculates analytics (counts toward limit)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/analytics/comprehensive

# Remaining: 99/100

# Same request within 5 minutes: Cached (counts as 1 request)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/analytics/comprehensive

# Remaining: 98/100

# Request after 5 minutes: New calculation (counts as 1 request)
# Remaining: 97/100
```

---

**Rate Limiting Guide** | February 28, 2026
