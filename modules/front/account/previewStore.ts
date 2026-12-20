import { vehicleSummary, type VehicleDetails } from '@shared/vehicle-summary';

export type VehicleInput = {
  brand: string;
  model: string;
  trim: string;
  year?: string;
  configId?: number;
  details?: VehicleDetails;
};
type Vehicle = VehicleInput & { id: string; usedAt: number; vin?: string; active?: boolean };
export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('cartopart-' + key);
    return raw ? JSON.parse(raw) ?? fallback : fallback;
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
type GarageRequest = {
  id: number;
  make: string;
  model: string;
  year?: number;
  details?: string;
  status: string;
  reason?: string;
};
let serverRows: Vehicle[] = [];
let requests: GarageRequest[] = [];
let loadError = '';
let revision = 0;
const notify = () => window.dispatchEvent(new Event('cartopart:garage'));
async function call<T>(owner: number, method: string, path: string, data?: unknown): Promise<T> {
  const response = await fetch('/account/garage' + path + '?owner=' + owner, {
    method,
    cache: 'no-store',
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok)
    throw Object.assign(new Error([result?.message || 'ارتباط با گاراژ مشتری برقرار نشد'].flat().join('، ')), {
      status: response.status,
    });
  return result;
}
type Entry = {
  id: number;
  configId: number;
  year: number | null;
  vin: string | null;
  active: boolean;
  updatedAt: string;
  details: VehicleDetails;
};
async function refresh(owner: number) {
  const version = ++revision;
  const result = await call<{ vehicles: Entry[]; requests: GarageRequest[] }>(owner, 'GET', '');
  if (garageOwner !== owner || version !== revision) return;
  serverRows = result.vehicles.map((r) => ({
    id: String(r.id),
    configId: r.configId,
    year: r.year?.toString(),
    active: r.active,
    vin: r.vin ?? undefined,
    details: r.details,
    brand: String(r.details.make ?? ''),
    model: String(r.details.model ?? ''),
    trim: String(r.details.trim ?? ''),
    usedAt: Date.parse(r.updatedAt),
  }));
  requests = result.requests;
  loadError = '';
  notify();
}
const payload = (v: VehicleInput, vin?: string) => ({
  configId: v.configId,
  year: v.year ? Number(v.year) : null,
  vin: vin || null,
});
const restoring = new Map<number, Promise<void>>();
async function restore(owner: number) {
  const key = 'garage-customer-' + owner;
  const old = readStore<Vehicle[]>(key, []);
  const vins = readStore<{ vins?: Record<string, string> }>('dashboard-' + owner, {}).vins;
  for (const [index, v] of old.entries()) {
    if (owner !== garageOwner) return;
    if (!v.configId) continue;
    let saved: { id: number };
    try {
      saved = await call<{ id: number }>(owner, 'POST', '/restore', payload(v, vins?.[v.id]));
    } catch (error) {
      // A retired catalog entry stays available for the customer's missing-vehicle request.
      if (error instanceof Error && 'status' in error && error.status === 400) continue;
      throw error;
    }
    if (index === 0 && readStore(key + '-selected', true)) {
      await call(owner, 'POST', '/active/' + saved.id, {});
      writeStore(key + '-selected', false);
    }
    writeStore(
      key,
      readStore<Vehicle[]>(key, []).filter((row) => row.id !== v.id)
    );
  }
}
async function loadGarage(owner: number) {
  try {
    let task = restoring.get(owner);
    if (!task) {
      task = restore(owner).finally(() => restoring.delete(owner));
      restoring.set(owner, task);
    }
    await task;
    await refresh(owner);
  } catch (e) {
    if (garageOwner === owner) {
      try {
        await refresh(owner);
      } catch {}
      if (garageOwner !== owner) return;
      loadError = e instanceof Error ? e.message : 'دریافت گاراژ انجام نشد';
      notify();
    }
  }
}
export function setGarageOwner(id: number | null) {
  if (garageOwner !== id) {
    garageOwner = id;
    serverRows = [];
    requests = [];
    loadError = '';
    revision++;
    notify();
  }
  if (id !== null) void loadGarage(id);
}
function garageKey() {
  return 'garage-' + (garageOwner === null ? 'guest' : 'customer-' + garageOwner);
}
function vehicles() {
  return garageOwner === null ? readStore<Vehicle[]>(garageKey(), []) : serverRows;
}
function saveVehicles(list: Vehicle[], selected = readStore(garageKey() + '-selected', true)) {
  writeStore(garageKey() + '-selected', selected);
  writeStore(garageKey(), list);
  window.dispatchEvent(new Event('cartopart:garage'));
}
function same(a: VehicleInput, b: VehicleInput) {
  if (a.configId || b.configId) return a.configId === b.configId && a.year === b.year;
  return a.brand === b.brand && a.model === b.model && a.trim === b.trim && (a.year || '') === (b.year || '');
}
export const garage = {
  list: vehicles,
  requests: () => requests,
  legacy: () => (garageOwner === null ? [] : readStore<Vehicle[]>(garageKey(), [])),
  error: () => loadError,
  reload: () => {
    if (garageOwner !== null) void loadGarage(garageOwner);
  },
  async request(data: { make: string; model: string; year: number | null; details: string }, legacyId?: string) {
    const owner = garageOwner;
    if (!owner) throw new Error('ابتدا وارد حساب شوید');
    await call(owner, 'POST', '/requests', data);
    if (legacyId) {
      const key = 'garage-customer-' + owner;
      writeStore(
        key,
        readStore<Vehicle[]>(key, []).filter((row) => row.id !== legacyId)
      );
    }
    await refresh(owner);
  },
  active: () =>
    garageOwner !== null
      ? serverRows.find((r) => r.active)
      : readStore(garageKey() + '-selected', true)
      ? vehicles()[0]
      : undefined,
  async clear() {
    const owner = garageOwner;
    if (owner === null) return saveVehicles(vehicles(), false);
    await call(owner, 'DELETE', '/active');
    await refresh(owner);
  },
  label: (v: VehicleInput) =>
    vehicleSummary({ make: v.brand, model: v.model, trim: v.trim, ...v.details, year: v.year }),
  async add(data: VehicleInput, vin?: string) {
    const owner = garageOwner;
    if (owner !== null) {
      const dup = serverRows.some((row) => same(row, data));
      const saved = await call<{ id: number }>(owner, 'POST', '', payload(data, vin));
      await refresh(owner);
      return { vehicle: { ...data, id: String(saved.id), usedAt: Date.now() }, dup };
    }
    const list = vehicles(),
      match = list.find((v) => same(v, data));
    const vehicle = { ...data, id: match?.id || crypto.randomUUID(), usedAt: Date.now() };
    saveVehicles([vehicle, ...list.filter((v) => v.id !== vehicle.id)], true);
    return { vehicle, dup: !!match };
  },
  async activate(id: string) {
    const owner = garageOwner;
    if (owner !== null) {
      await call(owner, 'POST', '/active/' + id, {});
      return refresh(owner);
    }
    const list = vehicles(),
      v = list.find((item) => item.id === id);
    if (v) saveVehicles([{ ...v, usedAt: Date.now() }, ...list.filter((item) => item.id !== id)], true);
  },
  async update(id: string, data: VehicleInput, vin?: string) {
    const owner = garageOwner;
    if (owner !== null) {
      await call(owner, 'PUT', '/' + id, payload(data, vin));
      await refresh(owner);
      return { ok: true, dup: false };
    }
    const list = vehicles();
    if (list.some((v) => v.id !== id && same(v, data))) return { ok: false, dup: true };
    saveVehicles(list.map((v) => (v.id === id ? { ...v, ...data } : v)));
    return { ok: true };
  },
  async remove(id: string) {
    const owner = garageOwner;
    if (owner !== null) {
      await call(owner, 'DELETE', '/' + id);
      return refresh(owner);
    }
    saveVehicles(vehicles().filter((v) => v.id !== id));
  },
  compat(product: { brand: string }, v: Vehicle) {
    if (product.brand === v.brand || product.brand === v.model) return 'yes';
    return ['هیوندای', 'کیا'].includes(product.brand) ? 'no' : 'unknown';
  },
};
