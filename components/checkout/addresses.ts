// Saved delivery addresses, stored on this device in localStorage.
// Shared by the account page (manage) and checkout (pick one to prefill).

export type SavedAddress = {
  id: string;
  label: string;
  name: string;
  phone: string;
  city: string;
  area: string;
  address: string;
  isDefault?: boolean;
};

const KEY = "glowify-addresses";

export function loadAddresses(): SavedAddress[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]") as SavedAddress[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAddresses(addresses: SavedAddress[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(addresses));
  } catch {
    // Storage full or unavailable — addresses simply won't persist.
  }
}

export function addAddress(address: Omit<SavedAddress, "id">): SavedAddress[] {
  const existing = loadAddresses();
  const entry: SavedAddress = {
    ...address,
    id: `addr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    isDefault: existing.length === 0 ? true : address.isDefault,
  };
  const next = entry.isDefault
    ? [...existing.map((a) => ({ ...a, isDefault: false })), entry]
    : [...existing, entry];
  saveAddresses(next);
  return next;
}
