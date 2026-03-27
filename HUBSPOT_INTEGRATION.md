# HubSpot Contact CRM Integration

## Overview
The lead form on the Car Deal Marketplace now integrates with HubSpot's Contact CRM API. When a user submits the "Check Availability" form, the lead data is automatically sent to HubSpot in addition to:
1. Saving to the local database
2. Sending confirmation emails

## Implementation Details

### Files Modified/Created:

#### 1. **[LeadForm.tsx](Car-Deal-Marketplace/src/app/AllCars/components/CarCards/LeadForm.tsx)**
   - Added `listing` state to store fetched vehicle details
   - Enhanced `useEffect` to store the full listing object (not just the title)
   - Updated `handleSubmit` to send vehicle data to HubSpot API endpoint
   - Creates HubSpot payload with all vehicle details from the listing

#### 2. **[send-to-hubspot/route.ts](Car-Deal-Marketplace/src/app/api/send-to-hubspot/route.ts)** (NEW)
   - POST endpoint that receives lead data from the frontend
   - Validates and cleans request payload
   - Sends contact data to HubSpot Contact CRM API
   - Handles duplicate contacts gracefully
   - Logs all interactions for debugging

#### 3. **[.env.local](Car-Deal-Marketplace/.env.local)**
   - Added `HUBSPOT_ACCESS_TOKEN` environment variable

## Data Flow

```
User Form Submission (LeadForm)
    ↓
1. Save to Database (createLead)
    ↓
2. Send Email notification (send-lead-email endpoint)
    ↓
3. Send to HubSpot (send-to-hubspot endpoint) ← NEW
    ↓
HubSpot Contact CRM
```

## HubSpot Field Mappings

The following data is mapped from the form and listing to HubSpot contact properties:

| Form/Listing Field | HubSpot Property |
|---|---|
| email | `email` |
| phone | `phone_number` |
| name | `firstname` |
| - | `lastname` (empty string) |
| vehicle condition | `condition` |
| exterior color | `exterior_color` |
| vehicle mileage | `mileage` |
| form message | `seller_notes` |
| vehicle make | `vehicle_make` |
| vehicle model | `vehicle_model` |
| vehicle year | `vehicle_year` |
| vehicle VIN | `vin` |
| postcode | `zipcode` |

## Configuration

### Environment Variables Required:
```env
HUBSPOT_ACCESS_TOKEN=pat-na2-84b99158-9e2a-41c7-8b7a-bb712495e291
```

This token is already configured in `.env.local`. The token uses HubSpot's Private App authentication with access to the Contacts CRM.

### HubSpot API Details:
- **Endpoint**: `https://api.hubapi.com/crm/v3/objects/contacts`
- **Authentication**: Bearer token (Private App)
- **Method**: POST
- **Content-Type**: application/json

## Error Handling

The implementation gracefully handles:
1. **Invalid or missing email** - Rejects request (HubSpot requires unique email)
2. **Duplicate contacts** - Returns success (contact already exists)
3. **Network errors** - Logs warning but doesn't block form submission
4. **Missing fields** - Filters out undefined/null values before sending
5. **Token not configured** - Returns 500 error with clear message

## Testing

To test the integration:

1. **Navigate to any car listing** in AllCars
2. **Click "Check Availability"** button
3. **Fill out the form**:
   - Email (required)
   - Name (optional)
   - Phone (optional)
   - Postcode (optional)
   - Message (optional)
4. **Submit the form**
5. **Verify in HubSpot**: Go to HubSpot Contacts → Search for the email address you used
   - New contact should appear within seconds
   - All vehicle details should be populated

## Troubleshooting

### Contact not appearing in HubSpot?
- Check browser console for error logs
- Verify `HUBSPOT_ACCESS_TOKEN` is set in environment
- Ensure the access token has `crm.objects.contacts.write` permission
- Check server logs in `/api/send-to-hubspot` route

### Invalid property names?
- HubSpot uses lowercase with underscores for custom properties
- Built-in properties like `email`, `firstname` should match exactly
- Custom properties must exist in your HubSpot workspace first

### Duplicate contact errors?
- HubSpot uses email as the unique identifier
- If contact already exists, it will be updated (not rejected)
- The API response will indicate if it's an update vs. new creation

## Non-Blocking Implementation

The HubSpot integration is **non-blocking**:
- If HubSpot API fails, the form submission still succeeds
- Users always see the success confirmation
- Errors are only logged to server console
- No delay added to form submission process

This ensures poor connectivity or HubSpot outages never impact the user experience.

## Future Enhancements

Possible improvements:
1. Add webhook to sync back HubSpot deal updates to CDM
2. Create deals automatically for qualified contacts
3. Add custom fields for additional vehicle specifications
4. Enable two-way sync with CRM
5. Add retry logic for failed submissions

## Support

For issues or questions:
1. Check the server logs in the HubSpot API route
2. Verify HubSpot Private App token permissions
3. Confirm all required custom properties exist in HubSpot
4. Contact HubSpot support for API-level issues
