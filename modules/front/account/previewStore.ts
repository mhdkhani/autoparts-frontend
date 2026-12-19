import { vehicleSummary, type VehicleDetails } from '@shared/vehicle-summary';

export type VehicleInput = { brand: string; model: string; trim: string; year?: string; configId?: number; details?: VehicleDetails };
type Vehicle = VehicleInput & { id: string; usedAt: number };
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
let garageOwner: number | null = null;
export function setGarageOwner(id: number | null) {
  if (garageOwner === id) return;
  garageOwner = id;
  window.dispatchEvent(new Event('cartopart:garage'));
}
function garageKey() {
  return 'garage-' + (garageOwner === null ? 'guest' : 'customer-' + garageOwner);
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
  if (a.configId || b.configId) return a.configId === b.configId && a.year === b.year;
  return (
    a.brand === b.brand && a.model === b.model && a.trim === b.trim && (a.year || '') === (b.year || '')
  );
}
export const garage = {
  list: vehicles,
  active: () => (readStore(garageKey() + '-selected', true) ? vehicles()[0] : undefined),
  clear: () => saveVehicles(vehicles(), false),
  label: (v: VehicleInput) => vehicleSummary({ make: v.brand, model: v.model, trim: v.trim, ...v.details, year: v.year }),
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
