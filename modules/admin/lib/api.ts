// Server-side only: read admin API endpoints with `Authorization: Bearer <this request's admin token>`.
import { notFound, redirect } from 'next/navigation';
import { backendFetch } from '@shared/backend';
import { adminToken } from './auth';

/** GET /api/admin<path>. 401 → login page, 404 → the panel's 404. */
export async function adminGet<T>(path: string): Promise<T> {
  const res = await backendFetch(`/admin${path}`, { token: await adminToken() });
  if (res.status === 401) redirect('/admin/login');
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`GET /api/admin${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

export function listPath(
  path: string,
  state: { page: number; pageSize?: number; q: string; sort?: string; dir: string },
  filters: Record<string, string> = {},
) {
  const params = new URLSearchParams({ page: String(state.page) });
  if (state.pageSize && state.pageSize !== 20) params.set('size', String(state.pageSize));
  if (state.q) params.set('q', state.q);
  if (state.sort) { params.set('sort', state.sort); params.set('dir', state.dir); }
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  return path + '/page?' + params;
}

export function adminList<T>(path: string, state: Parameters<typeof listPath>[1], filters?: Record<string, string>) {
  return adminGet<{ rows: T[]; total: number }>(listPath(path, state, filters));
}

/** "12" → 12; anything else → 404. For [id] route params. */
export function idParam(value: string): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return id;
}
