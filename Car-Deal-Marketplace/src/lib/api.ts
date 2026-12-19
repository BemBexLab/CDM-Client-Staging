// src/lib/api.ts
import { supabase } from './supabaseClient';

function normalizeApiUrl(rawUrl?: string) {
  const fallbackUrl = 'http://localhost:3000';
  const value = rawUrl?.trim();

  if (!value) {
    return fallbackUrl;
  }

  // Vercel serves the backend under the same origin, so `/api` is preferred
  // over a deployment-specific absolute URL.
  if (value.startsWith('/')) {
    return value.replace(/\/$/, '');
  }

  try {
    const url = new URL(value);

    // Guard against a common typo like http://localhost:3000.com
    if (
      url.hostname === 'localhost' &&
      url.port === '' &&
      url.pathname === '' &&
      /\.(com|net|org)$/i.test(url.host)
    ) {
      return fallbackUrl;
    }

    return url.origin.replace(/\/$/, '') + url.pathname.replace(/\/$/, '');
  } catch {
    return fallbackUrl;
  }
}

export const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);

function emptyListingsResponse(page: number, limit: number) {
  return {
    data: [],
    meta: {
      total: 0,
      page,
      limit,
      totalPages: 0,
    },
    unavailable: true,
  };
}

function emptyFilterOptionsResponse() {
  return {
    makes: [],
    bodyTypes: [],
    engines: [],
    modelsByMake: {},
    unavailable: true,
  };
}

// Helper to get authorization headers with fresh session
async function getAuthHeaders() {
  // Force refresh to get current session
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error) {
    console.error('Error getting session:', error);
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  } else {
    console.warn('No access token available for API request');
  }

  return headers;
}// REGISTER — show the server's exact message (no merging)
export async function registerDealer(data: {
  name: string;
  email: string;
  leadEmail?: string;
  password: string;
  phone?: string;
  zipCode?: string;
  role?: string;
  isDealer?: boolean;
}) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });

  const contentType = res.headers.get('content-type') || '';
  const bodyText = await res.text();
  let bodyJson: any = null;
  if (bodyText && contentType.includes('application/json')) {
    try { bodyJson = JSON.parse(bodyText); } catch {/* ignore parse errors */ }
  }

  if (!res.ok) {
    // If the backend sends an error with a message, pass it directly to the frontend
    let msg =
      (bodyJson && (Array.isArray(bodyJson.message) ? bodyJson.message[0] : bodyJson.message)) ||
      (bodyJson && bodyJson.error) ||
      bodyText ||
      '';

    // Handle conflict errors more precisely if no message is present
    if (res.status === 409 && !msg) msg = 'Email, phone, or dealer name is already taken';
    if (!msg) msg = `Registration failed (${res.status})`;

    const err: any = new Error(msg);
    err.status = res.status;
    err.data = bodyJson ?? bodyText;
    throw err;
  }

  return bodyJson ?? { ok: true };
}

// REGISTER BROKER (wrapper around /auth/register)
export async function registerBroker(data: {
  name: string;
  email: string;
  leadEmail?: string;
  password: string;
  phone?: string;
  zipCode?: string;
  role?: string;
  isBroker?: boolean;
}) {
  const payload = {
    ...data,
    role: data.role || 'BROKER',
    isBroker: data.isBroker ?? true,
  };

  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const contentType = res.headers.get('content-type') || '';
  const bodyText = await res.text();
  let bodyJson: any = null;
  if (bodyText && contentType.includes('application/json')) {
    try { bodyJson = JSON.parse(bodyText); } catch {/* ignore parse errors */ }
  }

  if (!res.ok) {
    let msg =
      (bodyJson && (Array.isArray(bodyJson.message) ? bodyJson.message[0] : bodyJson.message)) ||
      (bodyJson && bodyJson.error) ||
      bodyText ||
      '';

    if (res.status === 409 && !msg) msg = 'Email, phone, or broker name is already taken';
    if (!msg) msg = `Registration failed (${res.status})`;

    const err: any = new Error(msg);
    err.status = res.status;
    err.data = bodyJson ?? bodyText;
    throw err;
  }

  return bodyJson ?? { ok: true };
}



// LOGIN -> server sets HTTP-only cookie
export async function loginDealer(data: { email: string; password: string }) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // <-- IMPORTANT
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json(); // { ok: true, user: {...} } (no token needed)
}

// LOGOUT -> clear HTTP-only cookie
export async function logoutDealer() {
  const res = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// GET DEALER PROFILE (token-based)
export async function getDealerProfile() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${apiUrl}/dealer/profile`, {
      method: 'GET',
      credentials: 'include',
      headers,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Failed to fetch profile (${res.status})`);
    }

    const data = await res.json();
    return { ...data, logo: data.profileImage || "" };
  } catch (err: any) {
    console.error('Error in getDealerProfile:', err?.message || err);
    throw err;
  }
}

// GET BROKER PROFILE (token-based)
export async function getBrokerProfile() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${apiUrl}/broker/profile`, {
      method: 'GET',
      credentials: 'include',
      headers,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Failed to fetch broker profile (${res.status})`);
    }

    const data = await res.json();
    return { ...data, logo: data.profileImage || "" };
  } catch (err: any) {
    console.error('Error in getBrokerProfile:', err?.message || err);
    throw err;
  }
}

// UPDATE BROKER PROFILE (token-based)
export async function updateBrokerProfile(data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/broker/profile`, {
    method: 'PATCH',
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });

  const contentType = res.headers.get('content-type') || '';
  const bodyText = await res.text();

  if (res.ok) {
    return bodyText ? JSON.parse(bodyText) : { ok: true };
  }

  let message = bodyText;
  if (contentType.includes('application/json')) {
    try {
      const json = JSON.parse(bodyText);
      message = json.message || json.error || bodyText;
    } catch (e) {
      /* fallback */
    }
  }

  const err: any = new Error(message);
  err.status = res.status;
  err.response = bodyText;
  throw err;
}

// UPDATE DEALER PROFILE (token-based)
export async function updateDealerProfile(data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/dealer/profile`, {
    method: 'PATCH',
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });

  // Read response once
  const contentType = res.headers.get('content-type') || '';
  const bodyText = await res.text();

  if (res.ok) {
    return bodyText ? JSON.parse(bodyText) : { ok: true };
  }

  // Parse error message
  let message = bodyText;
  if (contentType.includes('application/json')) {
    try {
      const json = JSON.parse(bodyText);
      message = json.message || json.error || bodyText;
    } catch (e) {
      /* fallback */
    }
  }

  const err: any = new Error(message);
  err.status = res.status;
  err.response = bodyText;
  throw err;
}

// CREATE LISTING (token-based)
export async function submitListing(data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing`, {
    method: "POST",
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// LEASE LISTINGS (token-based)
export async function submitLeaseListing(data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/lease-listing`, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchMyLeaseListings() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/lease-listing/my-lease-listings`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateLeaseListing(id: string, data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/lease-listing/${id}`, {
    method: 'PATCH',
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteLeaseListing(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/lease-listing/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// PUBLIC: ALL LISTINGS
export async function fetchAllListings(dealerId?: string) {
  const params = new URLSearchParams();
  if (dealerId) {
    params.append('dealerId', dealerId);
  }

  const queryString = params.toString();
  const url = queryString ? `${API_URL}/listing?${queryString}` : `${API_URL}/listing`;

  const res = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 60 }, // Cache for 60 seconds (ISR)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// PUBLIC: PAGINATED LISTINGS
export async function fetchListingsPaginated(
  page: number = 1,
  limit: number = 12,
  filters?: {
    makes?: string[];
    models?: string[];
    conditions?: string[];
    engines?: string[];
    bodyTypes?: string[];
    minPrice?: number;
    maxPrice?: number;
    minMileage?: number;
    maxMileage?: number;
    minYear?: number;
    maxYear?: number;
    lat?: number;
    lon?: number;
    radius?: number;
  }
) {
  const params = new URLSearchParams();
  params.set('page', page.toString());
  params.set('limit', limit.toString());

  if (filters) {
    if (filters.makes?.length) params.set('makes', filters.makes.join(','));
    if (filters.models?.length) params.set('models', filters.models.join(','));
    if (filters.conditions?.length) params.set('conditions', filters.conditions.join(','));
    if (filters.engines?.length) params.set('engines', filters.engines.join(','));
    if (filters.bodyTypes?.length) params.set('bodyTypes', filters.bodyTypes.join(','));
    if (filters.minPrice !== undefined) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined) params.set('maxPrice', filters.maxPrice.toString());
    if (filters.minMileage !== undefined) params.set('minMileage', filters.minMileage.toString());
    if (filters.maxMileage !== undefined) params.set('maxMileage', filters.maxMileage.toString());
    if (filters.minYear !== undefined) params.set('minYear', filters.minYear.toString());
    if (filters.maxYear !== undefined) params.set('maxYear', filters.maxYear.toString());
    if (filters.lat !== undefined) params.set('lat', String(filters.lat));
    if (filters.lon !== undefined) params.set('lon', String(filters.lon));
    if (filters.radius !== undefined) params.set('radius', String(filters.radius));
  }

  const res = await fetch(`${API_URL}/listing?${params.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store', // Don't cache paginated requests to ensure fresh data
  });
  if (!res.ok) {
    const errorText = await res.text();
    if (res.status >= 500) {
      console.warn('fetchListingsPaginated: backend unavailable, returning empty result', errorText);
      return emptyListingsResponse(page, limit);
    }
    throw new Error(errorText);
  }
  return res.json();
}

// PUBLIC: PAGINATED LEASE LISTINGS
export async function fetchLeaseListingsPaginated(
  page: number = 1,
  limit: number = 12,
  filters?: {
    makes?: string[];
    models?: string[];
    minYear?: number;
    maxYear?: number;
    minMonthlyPayment?: number;
    maxMonthlyPayment?: number;
    maxDueAtSigning?: number;
    mileagePerYear?: number;
    maxMileagePerYear?: number;
    minLeaseTermMonths?: number;
    dealerId?: string;
    status?: string;
  }
) {
  const params = new URLSearchParams();
  params.set('page', page.toString());
  params.set('limit', limit.toString());

  if (filters) {
    if (filters.makes?.length) params.set('makes', filters.makes.join(','));
    if (filters.models?.length) params.set('models', filters.models.join(','));
    if (filters.minYear !== undefined) params.set('minYear', String(filters.minYear));
    if (filters.maxYear !== undefined) params.set('maxYear', String(filters.maxYear));
    if (filters.minMonthlyPayment !== undefined) params.set('minMonthlyPayment', String(filters.minMonthlyPayment));
    if (filters.maxMonthlyPayment !== undefined) params.set('maxMonthlyPayment', String(filters.maxMonthlyPayment));
    if (filters.maxDueAtSigning !== undefined) params.set('maxDueAtSigning', String(filters.maxDueAtSigning));
    if (filters.mileagePerYear !== undefined) params.set('mileagePerYear', String(filters.mileagePerYear));
    if (filters.maxMileagePerYear !== undefined) params.set('maxMileagePerYear', String(filters.maxMileagePerYear));
    if (filters.minLeaseTermMonths !== undefined) params.set('minLeaseTermMonths', String(filters.minLeaseTermMonths));
    if (filters.dealerId) params.set('dealerId', filters.dealerId);
    if (filters.status) params.set('status', filters.status);
  }

  const res = await fetch(`${API_URL}/lease-listing?${params.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Fetch filter options (makes, models) for lease listings
export async function fetchLeaseFilterOptions() {
  const res = await fetch(`${API_URL}/lease-listing/filter-options`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// PUBLIC: single lease listing
export async function fetchLeaseListingById(id: string) {
  const res = await fetch(`${API_URL}/lease-listing/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Get filter options (makes, models, body types, etc.) with counts
export async function fetchFilterOptions(conditions?: string[]) {
  const params = new URLSearchParams();
  if (conditions?.length) {
    params.set('conditions', conditions.join(','));
  }

  const res = await fetch(`${API_URL}/listing/filter-options?${params.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 300 }, // Cache for 5 minutes
  });
  if (!res.ok) {
    const errorText = await res.text();
    if (res.status >= 500) {
      console.warn('fetchFilterOptions: backend unavailable, returning empty filters', errorText);
      return emptyFilterOptionsResponse();
    }
    throw new Error(errorText);
  }
  return res.json();
}

// Server-side only: fetch listings with better caching for static generation
export async function fetchAllListingsSSR() {
  const res = await fetch(`${API_URL}/listing`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 60 }, // Revalidate every 60 seconds
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// FAVORITES (buyer-only)
export async function fetchMyFavorites() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/favorites/my`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to fetch favorites (${res.status})`);
  }
  return res.json();
}

export async function createFavorite(listingId: string) {
  const headers = await getAuthHeaders();
  // Also send listingId as a header in case body parsing fails on some clients
  headers['x-listing-id'] = listingId;
  const res = await fetch(`${API_URL}/favorites`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ listingId }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to create favorite (${res.status})`);
  }
  return res.json();
}

export async function removeFavoriteByListing(listingId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/favorites/listing/${listingId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to remove favorite (${res.status})`);
  }
  return res.json();
}

// PUBLIC: SINGLE LISTING
export async function fetchListingById(id: string) {
  const res = await fetch(`${API_URL}/listing/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// MY LISTINGS (token-based). Pass page/limit/filter params for fast dealer listing pages.
export async function fetchMyListings(
  page?: number,
  limit?: number,
  filters?: { search?: string; sort?: 'new' | 'old'; status?: string },
) {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams();
  if (page !== undefined) params.set('page', String(page));
  if (limit !== undefined) params.set('limit', String(limit));
  if (filters?.search) params.set('search', filters.search);
  if (filters?.sort) params.set('sort', filters.sort);
  if (filters?.status) params.set('status', filters.status);
  const query = params.toString();
  const res = await fetch(`${API_URL}/listing/my-listings${query ? `?${query}` : ''}`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// DEALER: Compact dashboard data (dates only for fast cards/charts)
export async function getDealerDashboardData() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/dealer/dashboard-data`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// DELETE LISTING (token-based)
export async function deleteListing(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing/${id}`, {
    method: "DELETE",
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// DELETE ALL LISTINGS FOR THE AUTHENTICATED DEALER (token-based)
export async function deleteAllMyListings() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing/my-listings/all`, {
    method: "DELETE",
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// UPDATE LISTING (token-based)
export async function updateListing(id: string, data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing/${id}`, {
    method: "PATCH",
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// PUBLIC: SINGLE DEALER PROFILE (public, no auth)
export async function fetchDealerPublicProfile(id: string) {
  const res = await fetch(`${API_URL}/dealer/public/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store', // always fetch fresh data
  });

  if (!res.ok) {
    const text = await res.text();
    let message = text;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        const json = JSON.parse(text);
        message = json.message || json.error || text;
      } catch { /* ignore parse errors */ }
    }
    const err: any = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

// PUBLIC: SINGLE BROKER PROFILE (public, no auth)
export async function fetchBrokerPublicProfile(id: string) {
  const res = await fetch(`${API_URL}/broker/public/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store', // always fetch fresh data
  });

  if (!res.ok) {
    const text = await res.text();
    let message = text;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        const json = JSON.parse(text);
        message = json.message || json.error || text;
      } catch { /* ignore parse errors */ }
    }
    const err: any = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

// Lead Submit
export async function createLead(data: { email: string; phone?: string; name?: string; listingId: string; dealerId: string; postCode?: string; message?: string }) {
  const res = await fetch(`${API_URL}/leads/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    // If the request failed, throw an error with the message returned from the response
    const bodyText = await res.text(); // Read response as text
    throw new Error(bodyText); // Throw the error message
  }

  // If the response is successful, parse and return JSON
  return await res.json();
}

// Create Lease Lead (public)
export async function createLeaseLead(data: { email: string; phone?: string; name?: string; listingId: string; dealerId?: string; address?: string; message?: string }) {
  const res = await fetch(`${API_URL}/leads/lease-submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// GET DEALER LEADS (token-based, protected route)
export async function fetchDealerLeads() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/leads/my-leads`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    const bodyText = await res.text();
    throw new Error(bodyText);
  }

  return await res.json();
}

// Fetch financing leads for a dealer (uses auth headers)
export async function fetchDealerFinanceEstimates(dealerId: string) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/finance-estimates/dealer/${dealerId}`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to fetch finance estimates (${res.status})`);
  }

  const json = await res.json();
  return json.data || [];
}

// Fetch all finance estimates (admin)
export async function fetchAllFinanceEstimates() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/finance-estimates`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to fetch finance estimates (${res.status})`);
  }

  const json = await res.json();
  return json.data || [];
}

// DELETE LEAD (token-based)
export async function deleteLead(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/leads/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to delete lead (${res.status})`);
  }
  return res.json();
}

// ACTIVATE LISTING (token-based)
export async function activateListing(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing/${id}/activate`, {
    method: "PATCH",
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// DEACTIVATE LISTING (token-based)
export async function archiveListing(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing/${id}/archive`, {
    method: "PATCH",
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function markListingAsSold(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/listing/${id}/sold`, {
    method: "PATCH",
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get all users (admin-only)
export async function getAdminUsers() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/users`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get all lease leads
export async function getAdminLeaseLeads() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-leads`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get all lease deal reservations
export async function getAdminLeaseDealReservations() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-deal-reservations`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Delete a lease deal reservation
export async function deleteAdminLeaseDealReservation(id: string) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-deal-reservations/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Update editable lease deal reservation fields
export async function updateAdminLeaseDealReservation(id: string, data: { contactStatus: string; notes: string }) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-deal-reservations/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Update lease lead status
export async function adminUpdateLeaseLeadStatus(id: string, status: string) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-leads/${id}/status`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function adminUpdateLeaseLead(id: string, data: any) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-leads/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Fetch lease leads for current dealer/broker
export async function fetchMyLeaseLeads() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/leads/my-lease-leads`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    const bodyText = await res.text();
    throw new Error(bodyText || `Failed to fetch lease leads (${res.status})`);
  }

  return await res.json();
}

// ADMIN: Push lease lead to broker/dealer via SMTP (server-side Next API)
export async function pushLeaseLead(lead: any) {
  const res = await fetch('/api/push-lease-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lead }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to push lease lead (${res.status})`);
  }

  const json = await res.json();

  // Also mark it as pushed in the database
  try {
    const headers = await getAuthHeaders();
    const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    await fetch(`${apiUrl}/admin/lease-leads/${lead.id}/push`, {
      method: 'PATCH',
      credentials: 'include',
      headers,
    });
  } catch (e) {
    console.warn('pushLeaseLead: failed to mark as pushed in DB', e);
  }

  // Also create a DB notification for the listing owner (dealer or broker)
  try {
    const headers = await getAuthHeaders();
    const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

    const payload: any = {
      type: 'lease.lead.pushed',
      message: `A lead was pushed to you: ${lead.name ?? lead.email ?? 'New lead'}`,
      data: { leadId: lead.id, leaseListingId: lead.leaseListing?.id || lead.leaseListingId },
      actorId: null,
    };

    if (lead.dealer?.id || lead.dealerId) {
      payload.recipientId = lead.dealer?.id || lead.dealerId;
    } else if (lead.broker?.id || lead.brokerId) {
      payload.recipientRole = 'SELLER';
      payload.data = { ...(payload.data || {}), brokerId: lead.broker?.id || lead.brokerId };
    }

    if (payload.recipientId || payload.recipientRole) {
      const r = await fetch(`${apiUrl}/admin/notifications`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(payload),
      });
      if (!r.ok) {
        const t = await r.text();
        console.warn('pushLeaseLead: failed to create DB notification', r.status, t);
      }
    }
  } catch (e) {
    console.warn('pushLeaseLead: error creating DB notification', e);
  }

  return json;
}

// ADMIN: Delete lease lead
export async function deleteLeaseLead(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/leads/lease/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// AUTHENTICATED: Get users (optionally filtered by role) — reads from `users` table
export async function getUsersByRole(role?: string) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const query = role ? `?role=${encodeURIComponent(role)}` : '';
  const res = await fetch(`${apiUrl}/users${query}`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// INVITES: Dealer creates invite for a buyer
export async function createInvite(buyerId: string, message?: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/invites`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ buyerId, message }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Get invites received by current authenticated user
export async function getReceivedInvites() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/invites/received`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Accept an invite (buyer)
export async function acceptInvite(inviteId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/invites/${inviteId}/accept`, {
    method: 'POST',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// INVITES: Get invites sent by current dealer
export async function getSentInvites() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/invites/sent`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Notifications (token-based)
export async function getAdminNotifications() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/notifications`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to fetch notifications (${res.status})`);
  }
  return res.json();
}

export async function markNotificationRead(notificationId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/notifications/${notificationId}/read`, {
    method: 'POST',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteAdminNotification(notificationId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/notifications/${notificationId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function clearAdminNotifications() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/notifications`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Dealer (current user) notifications
export async function getMyNotifications() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/notifications`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to fetch notifications (${res.status})`);
  }
  return res.json();
}

export async function markMyNotificationRead(notificationId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
    method: 'POST',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteMyNotification(notificationId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/notifications/${notificationId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function clearMyNotifications() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/notifications`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get users count by roles
export async function getAdminUsersCount() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/users/count`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Compact dashboard data (dates/roles only)
export async function getAdminDashboardData() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/dashboard-data`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get listings (admin-only). Pass filters to avoid loading/filtering the full inventory client-side.
export async function getAdminListings(
  page?: number,
  limit?: number,
  filters?: { search?: string; sort?: 'new' | 'old' },
) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const params = new URLSearchParams();
  if (page !== undefined) params.set('page', String(page));
  if (limit !== undefined) params.set('limit', String(limit));
  if (filters?.search) params.set('search', filters.search);
  if (filters?.sort) params.set('sort', filters.sort);
  const query = params.toString();
  const res = await fetch(`${apiUrl}/admin/listings${query ? `?${query}` : ''}`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get all lease listings (admin-only)
export async function getAdminLeaseListings() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-listings`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Update lease listing status (approve/archive)
export async function adminUpdateLeaseListingStatus(id: string, status: string) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-listings/${id}/status`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function approveLeaseListing(id: string) {
  return adminUpdateLeaseListingStatus(id, 'Active');
}

// ADMIN: Delete lease listing
export async function deleteAdminLeaseListing(id: string) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-listings/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get global lease config (admin-only)
export async function getAdminLeaseConfig() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-config`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Update global lease config (admin-only)
export async function updateAdminLeaseConfig(data: { contactNumber: string; reservePrice: number; disclaimer: string; brokerListingLimit?: number }) {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/admin/lease-config`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// PUBLIC: get global lease config (no auth required)
export async function getPublicLeaseConfig() {
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/lease-config`, { method: 'GET' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createLeaseReservationPayment(data: {
  leaseListingId: string;
  fullName: string;
  email: string;
  phone?: string;
  address1?: string;
  city?: string;
  state?: string;
  zip?: string;
  useDemoPayment?: boolean;
  paymentIntentId?: string;
}) {
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/payments/lease-reservation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function confirmLeaseReservationPayment(paymentIntentId: string) {
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/payments/lease-reservation/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ paymentIntentId }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get all leads (admin-only)
export async function getAdminLeads() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/leads`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Get listing by id (admin-only)
export async function getAdminListingById(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/listings/${id}`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ADMIN: Delete user (admin-only)
export async function deleteAdminUser(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/users/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to delete user (${res.status})`);
  }
  return res.json();
}

// ADMIN: Update user (admin-only) - updates dealer profile fields like `fakePhone`/`phone`
export async function updateAdminUser(id: string, data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/users/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to update user (${res.status})`);
  }

  return res.json();
}

// ADMIN: Change user role and migrate record between users/dealers as needed
export async function changeAdminUserRole(id: string, role: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/admin/users/${id}/role`, {
    method: 'PATCH',
    credentials: 'include',
    headers,
    body: JSON.stringify({ role }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to change user role (${res.status})`);
  }

  return res.json();
}

// TRADE-IN: Submit trade-in request
export async function submitTradeIn(data: {
  stateOfRegistration: string;
  licensePlateOrVin: string;
  zipCode: string;
  year: number;
  make: string;
  model: string;
  vin: string;
  trim?: string;
  mileage: number;
  mileageConfirmed: boolean;
  exteriorColor?: string;
  options: string[];
  ownershipStatus: string;
  accidentHistory: string;
  carCondition: string;
  tireCondition: string;
  wheelDamage: boolean;
  mechanicalDefects: boolean;
  drivingIssues: boolean;
  exteriorDamage: boolean;
  windshieldIssues: boolean;
  aftermarketParts: boolean;
  smokedIn: boolean;
  numberOfKeys: string;
  considerTradeIn: boolean;
  interestedIn: string[];
  lookingFor?: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}) {
  const res = await fetch(`${API_URL}/trade-in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to submit trade-in request (${res.status})`);
  }

  return res.json();
}

// FETCH TRADE-INS (admin/dealer view)
export async function fetchTradeIns() {
  const headers = await getAuthHeaders();
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const res = await fetch(`${apiUrl}/trade-in`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Failed to fetch trade-ins (${res.status})`);
  }

  return res.json();
}
