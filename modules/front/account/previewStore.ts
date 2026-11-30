type Vehicle = { id: string; brand: string; model: string; trim: string; year?: string; usedAt: number };
type VehicleInput = Pick<Vehicle, 'brand' | 'model' | 'trim' | 'year'>;
export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('cartopart-' + key);
    return raw ? (JSON.parse(raw) ?? fallback) : fallback;
  } catch {
    return fallback;
  }
}
export function writeStore<T>(key: string, value: T) {
  try {
    localStorage.setItem('cartopart-' + key, JSON.stringify(value));
  } catch {}
}
function garageKey() {
  return 'garage-' + (readStore<{ session?: string }>('account', {}).session || 'guest');
}
function vehicles() {
  return readStore<Vehicle[]>(garageKey(), []);
}
function saveVehicles(list: Vehicle[], selected = readStore(garageKey() + '-selected', true)) {
  writeStore(garageKey() + '-selected', selected);
  writeStore(garageKey(), list);
  window.dispatchEvent(new Event('cartopart:garage'));
}
function same(a: VehicleInput, b: VehicleInput) {
  return (
    a.brand === b.brand && a.model === b.model && a.trim === b.trim && (a.year || '') === (b.year || '')
  );
}
export const garage = {
  list: vehicles,
  active: () => (readStore(garageKey() + '-selected', true) ? vehicles()[0] : undefined),
  clear: () => saveVehicles(vehicles(), false),
  label: (v: VehicleInput) => [v.brand, v.model, v.trim, v.year].filter(Boolean).join(' '),
  add(data: VehicleInput) {
    const list = vehicles(),
      match = list.find((v) => same(v, data));
    const vehicle = { ...data, id: match?.id || crypto.randomUUID(), usedAt: Date.now() };
    saveVehicles([vehicle, ...list.filter((v) => v.id !== vehicle.id)], true);
    return { vehicle, dup: !!match };
  },
  activate(id: string) {
    const list = vehicles(),
      v = list.find((item) => item.id === id);
    if (v) saveVehicles([{ ...v, usedAt: Date.now() }, ...list.filter((item) => item.id !== id)], true);
  },
  update(id: string, data: VehicleInput) {
    const list = vehicles();
    if (list.some((v) => v.id !== id && same(v, data))) return { ok: false, dup: true };
    saveVehicles(list.map((v) => (v.id === id ? { ...v, ...data } : v)));
    return { ok: true };
  },
  remove(id: string) {
    saveVehicles(vehicles().filter((v) => v.id !== id));
  },
  compat(product: { brand: string }, v: Vehicle) {
    if (product.brand === v.brand || product.brand === v.model) return 'yes';
    return ['هیوندای', 'کیا'].includes(product.brand) ? 'no' : 'unknown';
  },
};

type PreviewUser = {
  fname: string;
  lname: string;
  mobile: string;
  email: string;
  [key: string]: unknown;
};
type PreviewDatabase = { v: 1; session: string | null; users: Record<string, PreviewUser> };
export function hasPreviewAccount(mobile: string) {
  return !!readStore<PreviewDatabase>('account', { v: 1, session: null, users: {} }).users[mobile];
}
export function registerPreview(user: PreviewUser) {
  const db = readStore<PreviewDatabase>('account', { v: 1, session: null, users: {} });
  if (db.users[user.mobile]) return false;
  const now = Date.now();
  db.users[user.mobile] = {
    ...user,
    nid: '',
    birth: null,
    gender: '',
    role: '',
    joined: now,
    lastLogin: now,
    prefs: { smsOrder: true, smsOffer: true, emailNews: !!user.email, stock: true },
    legal: null,
    addresses: [],
    orders: [],
    reviews: [],
    vins: {},
    notify: [],
  };
  db.session = user.mobile;
  writeStore('account', db);
  return true;
}

export function signInPreview(mobile: string) {
  const db = readStore<PreviewDatabase>('account', { v: 1, session: null, users: {} });
  db.session = db.users[mobile] ? mobile : null;
  if (db.session) db.users[db.session].lastLogin = Date.now();
  writeStore('account', db);
}
