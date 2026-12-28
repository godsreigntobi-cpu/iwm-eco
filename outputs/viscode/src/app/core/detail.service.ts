import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthActionService } from './auth-action.service';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

export type EntityKind = 'property' | 'creator' | 'service' | 'project' | 'booking' | 'event' | 'offer' | 'rental' | 'maintenance' | 'inspection';
export interface DetailRecord { id: string; title?: string; name?: string; [key: string]: unknown }
export interface DetailState { kind: EntityKind | null; id: string | null; item: DetailRecord | null; status: 'idle' | 'loading' | 'ready' | 'empty' | 'error'; message?: string }

const services: DetailRecord[] = [
  { id: 'SV-1', title: 'Property photography', category: 'PHOTOGRAPHY', creator: 'Tunde Okafor', rating: '4.9', price: 250000, unit: 'per session', detail: 'Editorial interior and exterior coverage, edited delivery, and a client review round.', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-2', title: 'Cinematic video tour', category: 'VIDEOGRAPHY', creator: 'Nneka Eze', rating: '5.0', price: 650000, unit: 'per property', detail: 'A guided property film with stabilized footage, colour grade and delivery versions.', image: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-3', title: 'Drone and aerial media', category: 'DRONE & AERIAL', creator: 'Studio North', rating: '4.8', price: 420000, unit: 'per session', detail: 'Aerial property context with location-aware framing and a curated edit.', image: 'https://images.unsplash.com/photo-1769552521330-1b0b10a4c943?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=78&w=1400' },
  { id: 'SV-4', title: 'Virtual tours', category: 'VIRTUAL TOURS', creator: 'Vista Works', rating: '4.9', price: 380000, unit: 'per property', detail: 'Interactive remote walkthrough coverage organized around the property layout.', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-5', title: 'Video editing', category: 'VIDEO EDITING', creator: 'Nneka Eze', rating: '4.9', price: 180000, unit: 'per edit', detail: 'A polished edit with a clear story, captions and export formats for property pages.', image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-6', title: 'Graphic design', category: 'GRAPHIC DESIGN', creator: 'Studio North', rating: '4.8', price: 150000, unit: 'per brief', detail: 'Property brochures, listing graphics and clear branded materials for the campaign.', image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-7', title: 'Branding', category: 'BRANDING', creator: 'Northline Studio', rating: '5.0', price: 320000, unit: 'per project', detail: 'A coherent identity direction for property teams and service providers.', image: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-8', title: 'Property marketing', category: 'PROPERTY MARKETING', creator: 'Mira Creative', rating: '4.9', price: 225000, unit: 'per campaign', detail: 'A practical launch package for a property listing across approved channels.', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=82' },
  { id: 'SV-9', title: 'Social media content', category: 'SOCIAL CONTENT', creator: 'Mira Creative', rating: '4.8', price: 175000, unit: 'per package', detail: 'A set of property-led social assets with a consistent visual system.', image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=82' }
];
const properties: DetailRecord[] = [
  { id: 'IWM-1042', title: 'Courtyard House', type: 'Residential · House', city: 'Ikoyi, Lagos', price: 485000000, currency: '₦', beds: 4, baths: 4, size: 365, verified: 'Verified', description: 'A quiet contemporary home around a planted courtyard, with generous natural light, a private garden and a two-car garage.', image: 'https://images.unsplash.com/photo-1762811054947-605b20298615?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=78&w=1400' },
  { id: 'IWM-1037', title: 'Palm Residence', type: 'Residential · Apartment', city: 'Victoria Island, Lagos', price: 12500000, currency: '₦', beds: 3, baths: 3, size: 210, verified: 'Verified', description: 'Bright apartment with a shaded balcony, secure access and shared resident facilities.', image: 'https://images.unsplash.com/photo-1766916138109-5289659dcbea?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=78&w=1400' },
  { id: 'IWM-1028', title: 'The Grove Duplex', type: 'Residential · Duplex', city: 'Lekki Phase 1, Lagos', price: 320000000, currency: '₦', beds: 5, baths: 5, size: 420, verified: 'Pending', description: 'Family duplex with an open living room, flexible work space and landscaped outdoor areas.', image: 'https://images.unsplash.com/photo-1766603636483-84b2a2b8ee89?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=78&w=1400' }
];
const projects: DetailRecord[] = [
  { id: 'PR-2204', title: 'Palm Residence — photo package', creator: 'Tunde Okafor', property: 'IWM-1037', status: 'Client review', due: 'Dec 30', amount: 450000, stage: 'Review', rights: 'Standard marketing license' },
  { id: 'PR-2191', title: 'Courtyard House — video tour', creator: 'Nneka Eze', property: 'IWM-1042', status: 'Production', due: 'Jan 04', amount: 850000, stage: 'Production', rights: 'Pending agreement' }
];
const events: DetailRecord[] = [
  { id: 'EV-1', title: 'Property viewing', date: '2026-12-28', time: '10:30', detail: 'Courtyard House · Ikoyi' },
  { id: 'EV-2', title: 'Creator project review', date: '2026-12-28', time: '14:00', detail: 'Palm Residence photo set' }
];
const offers: DetailRecord[] = [{ id: 'OF-812', title: 'Courtyard House offer', property: 'IWM-1042', from: 'Kemi Adebayo', amount: 465000000, currency: '₦', status: 'Counteroffer', expires: '2027-01-02' }];

@Injectable({ providedIn: 'root' })
export class DetailService {
  readonly selected = signal<DetailState>({ kind: null, id: null, item: null, status: 'idle' });
  private readonly cache = new Map<string, DetailRecord | null>();
  private selectionSequence = 0;
  constructor(private readonly supabase: SupabaseService, private readonly router: Router, private readonly authActions: AuthActionService, private readonly auth: AuthService) {}

  list(kind: EntityKind): DetailRecord[] {
    const sources: Partial<Record<EntityKind, DetailRecord[]>> = {
      property: properties, service: services, project: projects, event: events, offer: offers,
      creator: this.creators(), rental: [], maintenance: [], inspection: []
    };
    return sources[kind] ?? [];
  }
  async select(kind: EntityKind, id: string, refresh = false): Promise<DetailState> {
    const sequence = ++this.selectionSequence;
    if (!id || id.length > 180 || /[\u0000-\u001f/]/.test(id)) {
      this.selected.set({ kind, id, item: null, status: 'error', message: 'This detail link is invalid.' });
      return this.selected();
    }
    const key = `${kind}:${id}`;
    if (!refresh && this.cache.has(key)) {
      const item = this.cache.get(key) ?? null;
      this.selected.set({ kind, id, item, status: item ? 'ready' : 'empty' });
      return this.selected();
    }
    this.selected.set({ kind, id, item: null, status: 'loading' });
    try {
      let item: DetailRecord | null = null;
      if (kind === 'booking') {
        if (!this.auth.authenticated()) throw new Error('Sign in to view this booking.');
        const client = this.supabase.client;
        if (!client) throw new Error('Booking details are not configured for this deployment.');
        const { data, error } = await client.from('bookings').select('*').eq('id', id).maybeSingle();
        if (error) throw error;
        item = data as DetailRecord | null;
      } else item = this.findLocal(kind, id);
      this.cache.set(key, item);
      if (sequence === this.selectionSequence) this.selected.set({ kind, id, item, status: item ? 'ready' : 'empty' });
    } catch (error) {
      const message = error instanceof Error && error.message === 'Sign in to view this booking.'
        ? error.message
        : 'This record could not be loaded or is not available to your account.';
      if (sequence === this.selectionSequence) this.selected.set({ kind, id, item: null, status: 'error', message });
    }
    return this.selected();
  }
  open(kind: EntityKind, id: string): void {
    ++this.selectionSequence;
    const local = kind === 'booking' ? null : this.findLocal(kind, id);
    if (local) { this.cache.set(`${kind}:${id}`, local); this.selected.set({ kind, id, item: local, status: 'ready' }); }
    void this.router.navigate([`/${this.collection(kind)}`, id]);
  }
  async createBooking(input: { serviceId: string; serviceTitle: string; propertyId: string; date: string; brief: string; name: string; email: string }): Promise<boolean> {
    if (!await this.authActions.requireSession(this.router.url, 'register')) return false;
    const client = this.supabase.client;
    if (!client) throw new Error('Supabase is not configured for this deployment.');
    const { data: { user } } = await client.auth.getUser();
    if (!user) throw new Error('Your session expired. Sign in again to submit this booking.');
    const { error } = await client.from('bookings').insert([{
      service_id: input.serviceId, service_title: input.serviceTitle, property_id: input.propertyId,
      preferred_date: input.date, brief: input.brief.trim(), requester_name: input.name.trim(),
      requester_email: input.email.trim(), requester_id: user?.id ?? null
    }]);
    if (error) throw new Error(`Your booking could not be submitted. ${error.message}`);
    return true;
  }
  async listBookings(): Promise<DetailRecord[]> {
    if (!await this.authActions.requireSession(this.router.url, 'login')) return [];
    const client = this.supabase.client;
    if (!client) throw new Error('Supabase is not configured for this deployment.');
    const { data, error } = await client.from('bookings').select('id,service_title,property_id,preferred_date,status,created_at').order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as DetailRecord[];
  }
  private findLocal(kind: EntityKind, id: string): DetailRecord | null {
    const items = this.list(kind);
    const slug = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return items.find(item => item.id === id || slug(String(item.title ?? item.name ?? '')) === id) ?? null;
  }
  private creators(): DetailRecord[] {
    const grouped = new Map<string, DetailRecord>();
    for (const service of services) {
      const name = String(service['creator']);
      const id = name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const entry = grouped.get(id) ?? { id, name, rating: service['rating'], services: [] as DetailRecord[] };
      (entry['services'] as DetailRecord[]).push(service); grouped.set(id, entry);
    }
    return [...grouped.values()];
  }
  private collection(kind: EntityKind): string {
    return { property: 'properties', creator: 'creators', service: 'services', project: 'projects', booking: 'bookings', event: 'events', offer: 'offers', rental: 'rentals', maintenance: 'maintenance', inspection: 'inspections' }[kind];
  }
}
