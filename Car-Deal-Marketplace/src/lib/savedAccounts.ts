// Simple localStorage helpers for storing recently-used accounts
export interface SavedAccount {
  id?: string;
  email: string;
  name?: string;
  image?: string;
  provider?: string;
  accessToken?: string | null;
  refreshToken?: string | null;
}

const KEY = 'cdm:savedAccounts';
const SELECTED = 'cdm:selectedAccount';

export function getSavedAccounts(): SavedAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedAccount[];
    // sanitize stored entries by removing any sensitive tokens
    const sanitized = parsed.map(({ accessToken, refreshToken, ...rest }) => ({ ...rest } as SavedAccount));
    // If any stored entry contained tokens, overwrite storage with sanitized version
    const hadTokens = parsed.some(p => p.accessToken || p.refreshToken);
    if (hadTokens) {
      try { window.localStorage.setItem(KEY, JSON.stringify(sanitized)); } catch (e) { /* noop */ }
    }
    return sanitized;
  } catch (e) {
    return [];
  }
}

export function saveAccount(a: SavedAccount) {
  if (typeof window === 'undefined') return;
  try {
    const arr = getSavedAccounts();
    // remove any existing with same email
    const filtered = arr.filter(x => x.email !== a.email);
    // never persist access/refresh tokens to storage
    const { accessToken, refreshToken, ...safe } = a as any;
    filtered.unshift({ ...safe });
    // keep most recent 5
    const sliced = filtered.slice(0, 5);
    window.localStorage.setItem(KEY, JSON.stringify(sliced));
  } catch (e) {
    // noop
  }
}

export function removeSavedAccount(email: string) {
  if (typeof window === 'undefined') return;
  try {
    const arr = getSavedAccounts().filter(x => x.email !== email);
    window.localStorage.setItem(KEY, JSON.stringify(arr));
  } catch (e) { }
}

export function setSelectedAccount(a: SavedAccount | null) {
  if (typeof window === 'undefined') return;
  try {
    if (!a) {
      window.localStorage.removeItem(SELECTED);
    } else {
      // never persist access/refresh tokens on selected account
      const { accessToken, refreshToken, ...safe } = a as any;
      window.localStorage.setItem(SELECTED, JSON.stringify(safe));
    }
  } catch (e) { }
}

export function getSelectedAccount(): SavedAccount | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SELECTED);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedAccount;
    // ensure no tokens are returned
    const { accessToken, refreshToken, ...safe } = parsed as any;
    return safe as SavedAccount;
  } catch (e) { return null; }
}

export default { getSavedAccounts, saveAccount, removeSavedAccount, setSelectedAccount, getSelectedAccount };
