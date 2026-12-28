import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DetailRecord, DetailService, EntityKind } from '../core/detail.service';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-head"><div><div class="page-kicker">IWM WORKSPACE</div><h1>{{ title() }}</h1><p>Open an item to see its detail view. Routes are shareable and restore on refresh.</p></div></section>
    @if (kind() === 'service' || kind() === 'property') { <div class="filters"><input class="filter-input" [value]="query()" (input)="query.set($any($event.target).value)" placeholder="Search records…"><span class="muted">{{ filtered().length }} results</span></div> }
    @if (kind() === 'booking' && !auth.authenticated()) { <div class="empty-state">Sign in to view your booking requests. <a routerLink="/login" [queryParams]="{ returnUrl: '/bookings' }">Sign in</a></div> }
    @else {
    @if (loading()) { <div class="detail-loading" role="status">Loading records…</div> }
    @if (error()) { <div class="empty-state" role="alert">{{ error() }}</div> }
    @if (!loading() && !error() && filtered().length === 0) { <div class="empty-state">No records are available in this workspace yet.</div> }
    @if (!loading() && filtered().length) {
      <div class="property-grid" [class.canvas-grid]="kind() === 'service'">
        @for (item of filtered(); track item.id) {
          <article class="listing-card route-card" tabindex="0" role="link" (click)="open(item)" (keydown.enter)="open(item)" (keydown.space)="open(item); $event.preventDefault()">
            @if (item['image']) { <div class="listing-media"><img [src]="image(item)" [alt]="titleOf(item)" (error)="fallback($event)"></div> }
            <div class="listing-info"><div class="chip">{{ item['category'] || item['status'] || kind() }}</div><h3>{{ titleOf(item) }}</h3><div class="listing-location">{{ subtitle(item) }}</div><div class="listing-foot"><strong>{{ price(item) }}</strong><button class="mini-btn" type="button" (click)="$event.stopPropagation(); open(item)">Open details</button></div></div>
          </article>
        }
      </div>
    }
    }
  `
})
export class CollectionComponent {
  readonly kind = signal<EntityKind>('property');
  readonly title = signal('Workspace');
  readonly records = signal<DetailRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly query = signal('');
  readonly filtered = computed(() => this.records().filter(item => `${item.title || item.name || ''} ${item['city'] || ''} ${item['category'] || ''} ${item['service_title'] || ''}`.toLowerCase().includes(this.query().toLowerCase())));
  private readonly destroyRef = inject(DestroyRef);
  constructor(private readonly route: ActivatedRoute, private readonly details: DetailService, readonly auth: AuthService) {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data => { void this.load(data['entity'] as EntityKind, String(data['title'] || 'Workspace')); });
  }
  async load(kind: EntityKind, title: string): Promise<void> {
    this.kind.set(kind); this.title.set(title); this.loading.set(true); this.error.set(''); this.query.set('');
    if (kind === 'booking' && !this.auth.authenticated()) {
      this.records.set([]); this.loading.set(false); return;
    }
    try { this.records.set(kind === 'booking' ? await this.details.listBookings() : this.details.list(kind)); }
    catch { this.error.set('Records could not be loaded. Sign in with an authorized account or try again later.'); }
    finally { this.loading.set(false); }
  }
  open(item: DetailRecord): void { this.details.open(this.kind(), item.id); }
  titleOf(item: DetailRecord): string { return String(item.title || item.name || item['service_title'] || item.id); }
  subtitle(item: DetailRecord): string { return [item['city'], item['type'], item['preferred_date'], item['property_id']].filter(Boolean).join(' · '); }
  price(item: DetailRecord): string { return item['price'] ? `₦${Number(item['price']).toLocaleString('en-NG')}` : String(item['status'] || ''); }
  image(item: DetailRecord): string { return String(item['image'] || 'property-fallback.svg'); }
  fallback(event: Event): void { const image = event.target as HTMLImageElement; image.src = 'property-fallback.svg'; }
}
