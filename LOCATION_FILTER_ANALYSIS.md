# Location Filter Issue Analysis

## Problem Summary
When users enter a ZIP code in the location filter, the displayed location label is **incomplete** compared to the "Get my location" feature. It only shows ZIP code and city name instead of the full address with street, neighborhood, and state.

## Root Cause: Inconsistent Label Construction

### ZIP Code Path (`handleLocationApply` - Lines 434-438)
Currently constructs labels like:
```
"12345, San Francisco, CA"
```

**Code:**
```tsx
const parts: string[] = [];
if (geo.postcode) parts.push(geo.postcode);
const locality = geo.city ?? geo.town ?? geo.village ?? geo.county ?? null;
if (locality) parts.push(locality);
if (geo.state) parts.push(geo.state);
label = parts.filter(Boolean).join(', ');
```

**Missing components:**
- ❌ `house_number` + `road` (street address)
- ❌ `neighbourhood` (detailed area info)
- ❌ `suburb` (suburban area info)

---

### Geolocation Path (`handleGetMyLocation` - Lines 520-527)
Constructs complete labels like:
```
"123 Main St, Mission District, San Francisco, CA (94103)"
```

**Code:**
```tsx
if (geo?.house_number && geo?.road) parts.push(`${geo.house_number} ${geo.road}`);
else if (geo?.road) parts.push(geo.road);
if (geo?.neighbourhood) parts.push(geo.neighbourhood);
else if (geo?.suburb) parts.push(geo.suburb);
const locality = geo?.city ?? geo?.town ?? geo?.village ?? geo?.county;
if (locality) parts.push(locality);
if (geo?.state) parts.push(geo.state);
```

**Includes:**
- ✅ Street address (house number + road)
- ✅ Neighborhood or suburb
- ✅ City/town/village/county
- ✅ State
- ✅ ZIP code appended in format: `(12345)`

---

## Data Available from Nominatim Reverse Geocode
The `reverseGeocode()` function returns these components:
```typescript
{
  postcode?: string;
  house_number?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  country?: string;
}
```

All this data is being fetched but only partially used in the ZIP code path.

---

## Solution
Unify both code paths to use the **complete address construction logic**. The ZIP code path should match the geolocation path's comprehensive label building.

### Expected Output After Fix
- **ZIP Code Input:** "123 Main St, San Francisco, CA (94103)"
- **Geolocation:** "123 Main St, Mission District, San Francisco, CA (94103)"

Both will show complete, detailed location information.
