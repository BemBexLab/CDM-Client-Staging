import { API_URL } from './api';

type AnyProfile = any;

export type ResolvedProfile = {
  profile: AnyProfile | null;
  role: string | null;
  source: 'broker' | 'dealer' | 'user' | null;
};

async function readProfile(url: string, token: string) {
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'include',
  });

  if (!res.ok) return null;

  try {
    return await res.json();
  } catch {
    return null;
  }
}

function normalizeRole(role: any) {
  return String(role || '').toUpperCase();
}

export async function resolveAuthProfile(accessToken: string): Promise<ResolvedProfile> {
  const apiUrl = API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const [dealerProfile, brokerProfile] = await Promise.all([
    readProfile(`${apiUrl}/dealer/profile`, accessToken),
    readProfile(`${apiUrl}/broker/profile`, accessToken),
  ]);

  const dealerRole = normalizeRole(dealerProfile?.role);
  const brokerRole = normalizeRole(brokerProfile?.role);

  if (dealerRole === 'ADMIN') {
    return { profile: dealerProfile, role: dealerRole, source: 'dealer' };
  }

  if (brokerRole === 'ADMIN') {
    return { profile: brokerProfile, role: brokerRole, source: 'broker' };
  }

  if (brokerRole === 'BROKER') {
    return { profile: brokerProfile, role: brokerRole, source: 'broker' };
  }

  if (dealerRole === 'SELLER') {
    return { profile: dealerProfile, role: dealerRole, source: 'dealer' };
  }

  if (dealerProfile) {
    return { profile: dealerProfile, role: dealerRole || 'BUYER', source: 'dealer' };
  }

  if (brokerProfile) {
    return { profile: brokerProfile, role: brokerRole || 'BUYER', source: 'broker' };
  }

  return { profile: null, role: null, source: null };
}
