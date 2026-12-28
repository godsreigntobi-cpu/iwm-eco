import { supabase } from './supabase-client.js';

const collectionByType = {
  property: 'properties', creator: 'creators', service: 'services', project: 'projects',
  booking: 'bookings', event: 'events', offer: 'offers', rental: 'rentals',
  maintenance: 'maintenance', inspection: 'inspections'
};
const viewPaths = {
  overview: '/', properties: '/properties', saved: '/saved', creative: '/creative',
  projects: '/projects', messages: '/messages', calendar: '/calendar', bookings: '/bookings', rentals: '/rentals',
  records: '/records', negotiations: '/negotiations', insights: '/insights', support: '/support',
  finance: '/finance', admin: '/admin', settings: '/settings'
};
const viewsByPath = Object.fromEntries(Object.entries(viewPaths).map(([view, path]) => [path, view]));
const typesByCollection = Object.fromEntries(Object.keys(collectionByType).map(type => [collectionByType[type], type]));

export function itemPath(type, id) {
  const collection = collectionByType[type];
  if (!collection || id === undefined || id === null || String(id).trim() === '') throw new Error('Invalid detail route');
  return `/${collection}/${encodeURIComponent(String(id))}`;
}

export function viewPath(view) {
  return viewPaths[view] || '/';
}

export function parseRoute(pathname = window.location.pathname) {
  let path;
  try { path = decodeURI(pathname); } catch { return { kind: 'invalid' }; }
  path = path.replace(/\/+$/, '') || '/';
  if (viewsByPath[path]) return { kind: 'view', view: viewsByPath[path], path };
  const match = path.match(/^\/([a-z-]+)\/([^/]+)$/);
  if (match && typesByCollection[match[1]]) {
    let id;
    try { id = decodeURIComponent(match[2]); } catch { return { kind: 'invalid', path }; }
    if (!id || id.includes('/') || id.length > 180 || /[\u0000-\u001f]/.test(id)) return { kind: 'invalid', path };
    return { kind: 'detail', type: typesByCollection[match[1]], id, path };
  }
  return { kind: 'invalid', path };
}

export function navigate(path, { replace = false } = {}) {
  if (replace) history.replaceState({}, '', path);
  else if (window.location.pathname !== path) history.pushState({}, '', path);
  window.dispatchEvent(new Event('iwm:navigate'));
}

class CentralDetailService {
  constructor() {
    this.localResolver = () => null;
    this.cache = new Map();
    this.selected = { type: null, id: null, data: null, status: 'idle', error: null };
  }
  configure(localResolver) { this.localResolver = localResolver; }
  invalidate() { this.cache.clear(); }
  prime(type, id, data) {
    const key = `${type}:${id}`;
    this.cache.set(key, { data, at: Date.now() });
    this.selected = { type, id: String(id), data, status: 'ready', error: null };
  }
  async select(type, id, { refresh = false } = {}) {
    if (!collectionByType[type] || typeof id !== 'string' || !id.trim() || id.length > 180) {
      this.selected = { type, id, data: null, status: 'invalid', error: 'This detail link is invalid.' };
      return this.selected;
    }
    const key = `${type}:${id}`;
    const cached = this.cache.get(key);
    if (!refresh && cached && Date.now() - cached.at < 30_000) {
      this.selected = { type, id, data: cached.data, status: cached.data ? 'ready' : 'unavailable', error: null };
      return this.selected;
    }
    this.selected = { type, id, data: null, status: 'loading', error: null };
    try {
      let data;
      if (type === 'booking') {
        if (!supabase) throw new Error('Bookings are unavailable until Supabase is configured.');
        const { data: row, error } = await supabase.from('bookings').select('*').eq('id', id).maybeSingle();
        if (error) throw error;
        data = row;
      } else data = this.localResolver(type, id);
      this.cache.set(key, { data: data || null, at: Date.now() });
      this.selected = { type, id, data: data || null, status: data ? 'ready' : 'unavailable', error: null };
    } catch (error) {
      this.selected = { type, id, data: null, status: 'error', error: error?.message || 'Could not load this item.' };
    }
    return this.selected;
  }
  async list(type) {
    if (type !== 'booking') return { data: [], error: new Error('Unsupported collection') };
    if (!supabase) return { data: [], error: new Error('Bookings are unavailable until Supabase is configured.') };
    const { data, error } = await supabase.from('bookings').select('id,service_title,property_id,preferred_date,status,created_at').order('created_at', { ascending: false });
    return { data: data || [], error };
  }
}

export const detailService = new CentralDetailService();
