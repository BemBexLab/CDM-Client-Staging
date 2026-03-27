# HubSpot Integration Troubleshooting Guide

## Issue: Data not syncing to HubSpot on server (but works locally)

### Quick Diagnosis Steps

#### 1. **Check Server Logs**
```bash
# For Docker containers
docker logs cdm_frontend

# Look for lines starting with [HubSpot]
# You should see one of:
# ✅ Contact created/updated successfully
# ❌ Token NOT found in environment variables
# ❌ Invalid property names in request
```

#### 2. **Verify Environment Variable is Set**
```bash
# SSH into your server and check if HUBSPOT_ACCESS_TOKEN is set
docker exec cdm_frontend env | grep HUBSPOT
```

Expected output:
```
HUBSPOT_ACCESS_TOKEN=pat-na2-84b99158-9e2a-41c7-8b7a-bb712495e291
```

If nothing appears, the token isn't being passed to the container.

#### 3. **Check Docker Compose Configuration**
Verify that `docker-compose.yml` has this line in the `frontend` service environment:
```yaml
frontend:
  environment:
    HUBSPOT_ACCESS_TOKEN: ${HUBSPOT_ACCESS_TOKEN}
```

#### 4. **Verify .env File on Server**
```bash
# SSH into server
cat /path/to/cdm/.env.local | grep HUBSPOT_ACCESS_TOKEN
```

Should output:
```
HUBSPOT_ACCESS_TOKEN=pat-na2-84b99158-9e2a-41c7-8b7a-bb712495e291
```

### Common Issues & Solutions

#### Problem: "Token NOT found in environment variables"

**Solution 1: Check .env.local exists**
```bash
ls -la /path/to/cdm/.env.local
```

**Solution 2: Rebuild and restart containers**
```bash
# Stop containers
docker-compose down

# Ensure .env.local is present
cat /path/to/cdm/.env.local

# Rebuild and start
docker-compose up -d --build
```

**Solution 3: Manually set environment variable**
If .env.local isn't loading, add to docker-compose.yml directly:
```yaml
frontend:
  environment:
    HUBSPOT_ACCESS_TOKEN: pat-na2-84b99158-9e2a-41c7-8b7a-bb712495e291
```
⚠️ **Note**: This is not recommended for production security. Use .env file instead.

---

#### Problem: "VALIDATION_ERROR" - Invalid property names

**Symptom**: Error says `Property "phone_number" does not exist`

**Solution**: 
- Check that you're using `phone` (not `phone_number`)
- Check that custom properties exist in HubSpot
- Go to HubSpot → Settings → Objects → Contacts → Properties
- Verify these custom properties exist:
  - `condition`
  - `exterior_color`
  - `mileage`
  - `seller_notes`
  - `vehicle_make`
  - `vehicle_model`
  - `vehicle_year`
  - `vin`
  - `zipcode`

If they don't exist, create them in HubSpot or remove from payload.

---

#### Problem: "401 Unauthorized"

**Symptom**: Error "Invalid credentials" or "Unauthorized"

**Causes:**
1. Token has expired
2. Token is invalid/corrupted
3. Token doesn't have proper permissions

**Solution:**
1. Go to HubSpot → Account → Private apps
2. Delete the old token: `pat-na2-84b99158-9e2a-41c7-8b7a-bb712495e291`
3. Create a new Private App with permissions:
   - `crm.objects.contacts.write`
   - `crm.objects.contacts.read`
4. Copy the new token
5. Update `.env.local`:
   ```
   HUBSPOT_ACCESS_TOKEN=<new-token>
   ```
6. Rebuild containers:
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

---

#### Problem: "Connection refused" or timeout

**Causes:**
- Server can't reach api.hubapi.com
- Firewall blocking outbound requests
- Network issues

**Solution:**
1. Test connectivity from server:
   ```bash
   # From inside container
   docker exec cdm_frontend curl -v https://api.hubapi.com/crm/v3/objects/contacts \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json"
   ```

2. Check firewall rules on server:
   ```bash
   # Make sure outbound to api.hubapi.com:443 is allowed
   ```

---

### Detailed Log Reading Examples

#### ✅ Success Log
```
[HubSpot] ========== HubSpot API Request Start ==========
[HubSpot] Token present: true
[HubSpot] Token length: 46
[HubSpot] Token starts with: pat-na2-84...
[HubSpot] Email: user@example.com
[HubSpot] Properties being sent: email, phone, firstname, condition, exterior_color, mileage, vehicle_make, vehicle_model, vehicle_year, vin, zipcode
[HubSpot] Response status: 201
[HubSpot] ✅ Contact created/updated successfully
[HubSpot] Contact ID: 462587373304
[HubSpot] ========== HubSpot API Request End ==========
```

#### ❌ Token Not Found
```
[HubSpot] ========== HubSpot API Request Start ==========
[HubSpot] Token present: false
[HubSpot] Token length: 0
[HubSpot] ❌ Access token NOT found in environment variables
[HubSpot] Available env keys: [list of env vars without HUBSPOT_ACCESS_TOKEN]
```

#### ❌ Invalid Property Error
```
[HubSpot] Response status: 400
[HubSpot] ❌ API Request Failed
[HubSpot] Error response: {
  "status": "error",
  "message": "Property \"seller_notes\" does not exist",
  "category": "VALIDATION_ERROR",
  "errors": [{
    "name": "seller_notes",
    "message": "Property \"seller_notes\" does not exist"
  }]
}
[HubSpot] Validation error - invalid property names in request
[HubSpot] Invalid properties: seller_notes
```

---

### Advanced Debugging

#### Enable More Verbose Logging
Edit `/api/send-to-hubspot/route.ts` and uncomment additional console.log statements to get more details about request/response.

#### Test API Directly
```bash
# Test HubSpot API directly from server
curl -X POST https://api.hubapi.com/crm/v3/objects/contacts \
  -H "Authorization: Bearer pat-na2-84b99158-9e2a-41c7-8b7a-bb712495e291" \
  -H "Content-Type: application/json" \
  -d '{
    "properties": {
      "email": "test@example.com",
      "firstname": "Test",
      "phone": "1234567890"
    }
  }'
```

---

### Verification Steps After Fix

1. **Submit a form** on the server with a test email
2. **Check server logs**: `docker logs cdm_frontend | grep HubSpot`
3. **Go to HubSpot**: Contacts → Search for the test email
4. **Verify data**: Check that all vehicle details were synced

---

### Common Property Names in HubSpot

| Field | HubSpot Property | Type | Notes |
|-------|------------------|------|-------|
| Email | `email` | built-in | Required, unique identifier |
| Phone | `phone` | built-in | Standard field name |
| First Name | `firstname` | built-in | Standard field name |
| Last Name | `lastname` | built-in | Standard field name |
| Vehicle Make | `vehicle_make` | custom | Must exist in HubSpot |
| Vehicle Model | `vehicle_model` | custom | Must exist in HubSpot |
| Vehicle Year | `vehicle_year` | custom | Must exist in HubSpot |
| Condition | `condition` | custom | Must exist in HubSpot |
| Exterior Color | `exterior_color` | custom | Must exist in HubSpot |
| Mileage | `mileage` | custom | Must exist in HubSpot |
| VIN | `vin` | custom | Must exist in HubSpot |
| Zipcode | `zipcode` | custom | Must exist in HubSpot |
| Seller Notes | `seller_notes` | custom | Must exist in HubSpot |

---

## Quick Checklist

- [ ] `.env.local` file exists on server with `HUBSPOT_ACCESS_TOKEN`
- [ ] `docker-compose.yml` includes `HUBSPOT_ACCESS_TOKEN: ${HUBSPOT_ACCESS_TOKEN}` in frontend service
- [ ] Containers rebuilt after adding token: `docker-compose up -d --build`
- [ ] HubSpot Private App token is valid (not expired)
- [ ] HubSpot Private App has `crm.objects.contacts.write` permission
- [ ] Custom properties exist in HubSpot (or removed from code)
- [ ] Server can reach `api.hubapi.com` (firewall allows outbound HTTPS)
- [ ] Logs show token is present after rebuild
- [ ] Test submission shows logs in `docker logs`

## Still Having Issues?

1. **Check the detailed logs** from `docker logs cdm_frontend | grep "HubSpot"`
2. **Look for the error code** (401, 400, 409, 500)
3. **Refer to error section above** matching your error code
4. **If token issue**: Verify it's exactly correct (no spaces, no line breaks)
5. **If property issue**: Create missing properties in HubSpot or remove from code
