import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DetailRecord, DetailService, EntityKind } from '../core/detail.service';
import { AuthActionService } from '../core/auth-action.service';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true, imports: [RouterLink, UpperCasePipe],
  template: `
    @if (state().status === 'loading') { <section class="page-head"><div><div class="page-kicker">DETAIL VIEW</div><h1>Loading record…</h1><p>Retrieving the selected item.</p></div></section><div class="detail-loading" role="status">Loading detail…</div> }
    @else if (state().status === 'error' || state().status === 'empty' || !item()) {
      <section class="page-head"><div><div class="page-kicker">DETAIL VIEW</div><h1>{{ label() }} unavailable</h1><p>This record may have moved, is unavailable, or you may not have access.</p></div><div class="head-actions"><a class="btn" [routerLink]="backPath()">← Back</a></div></section>
      <div class="empty-state detail-unavailable"><strong>{{ state().message || 'No record found for this link.' }}</strong><p>Check the address or return to the related workspace.</p>@if (kind() === 'booking' && !auth.authenticated()) { <a class="btn btn-primary" routerLink="/login" [queryParams]="{ returnUrl: router.url }">Sign in to view</a> }</div>
    }
    @else {
      <section class="page-head"><div><div class="page-kicker">{{ label() | uppercase }}</div><h1>{{ title() }}</h1><p>{{ subtitle() }}</p></div><div class="head-actions"><a class="btn" [routerLink]="backPath()">← Back to {{ backLabel() }}</a></div></section>
      <section class="panel detail-panel">
        @if (kind() === 'property') {
          <img class="detail-image" [src]="value('image') || '/property-fallback.svg'" [alt]="title()" (error)="fallback($event)">
          <div class="detail-facts"><span>{{ money(value('price')) }}</span><span>{{ value('size') }} m²</span><span>{{ value('beds') || '—' }} beds · {{ value('baths') || '—' }} baths</span><span>{{ value('verified') }}</span></div>
          <p>{{ value('description') }}</p>
          <div class="modal-actions"><button class="btn" type="button" (click)="copyLink()">Copy link</button><a class="btn btn-primary" routerLink="/messages">Send inquiry</a></div>
        } @else if (kind() === 'service') {
          <img class="detail-image" [src]="value('image') || '/creative-service.svg'" [alt]="title()" (error)="fallback($event, '/creative-service.svg')">
          <div class="detail-facts"><span>{{ value('category') }}</span><span>{{ money(value('price')) }} · {{ value('unit') }}</span><span>★ {{ value('rating') }}</span></div><p>{{ value('detail') }}</p>
          <p class="muted">Creator: <button class="creator-link" type="button" (click)="openCreator()">{{ value('creator') }}</button></p>
          <a class="btn btn-primary" [routerLink]="['/services', state().id, 'book']">Request a booking</a>
        } @else if (kind() === 'creator') {
          <div class="detail-facts"><span>Creator profile</span><span>★ {{ value('rating') || '—' }}</span></div>
          <h2>Services</h2><div class="detail-related">@for (service of services(); track service.id) { <button class="related-item" type="button" (click)="details.open('service', service.id)"><strong>{{ service.title }}</strong><span>{{ money(service['price']) }} · {{ service['unit'] }}</span></button> }</div>
        } @else if (kind() === 'project') {
          <div class="detail-facts"><span>Creator · {{ value('creator') }}</span><span>Status · {{ value('status') }}</span><span>Due · {{ value('due') }}</span><span>Budget · {{ money(value('amount')) }}</span></div><p>{{ value('brief') || 'No project brief has been provided.' }}</p><button class="btn btn-quiet" type="button" (click)="openProperty(value('property'))">Open linked property {{ value('property') }}</button>
        } @else if (kind() === 'booking') {
          <div class="detail-facts"><span>Service · {{ value('service_title') }}</span><span>Property · {{ value('property_id') }}</span><span>Preferred date · {{ value('preferred_date') }}</span><span>Status · {{ value('status') }}</span></div><p>{{ value('brief') }}</p><p class="footer-note">Contact: {{ value('requester_name') }} · {{ value('requester_email') }}</p>
        } @else {
          <div class="detail-facts">@for (entry of entries(); track entry[0]) { <span><strong>{{ entry[0] }}</strong> · {{ entry[1] }}</span> }</div>
        }
      </section>
    }
  `
})
export class DetailComponent {
  readonly kind = signal<EntityKind>('property');
  readonly isPublic = signal(false);
  get state() { return this.details.selected; }
  readonly item = computed(() => this.state().item);
  readonly label = computed(() => ({ property: 'Property', service: 'Creative service', creator: 'Creator', project: 'Project', booking: 'Booking', event: 'Appointment', offer: 'Offer', rental: 'Rental', maintenance: 'Maintenance request', inspection: 'Inspection' }[this.kind()]));
  readonly services = computed(() => ((this.item()?.['services'] as DetailRecord[] | undefined) || []));
  readonly entries = computed(() => Object.entries(this.item() || {}).filter(([key, v]) => key !== 'id' && typeof v !== 'object').map(([key, v]) => [key.replaceAll('_', ' '), String(v)] as [string, string]));
  private readonly destroyRef = inject(DestroyRef);
  private readonly authActions = inject(AuthActionService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  constructor(private readonly route: ActivatedRoute, readonly details: DetailService) {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const kind = this.route.snapshot.data['entity'] as EntityKind;
      const id = params.get('id') || '';
      this.kind.set(kind);
      this.isPublic.set(Boolean(this.route.snapshot.data['public']));
      void this.details.select(kind, id);
    });
  }
  title(): string { const item = this.item(); return String(item?.title || item?.name || item?.['service_title'] || item?.id || this.label()); }
  subtitle(): string { const item = this.item(); return [item?.['city'], item?.['type'], item?.['category'], item?.['status']].filter(Boolean).join(' · '); }
  value(key: string): string { return String(this.item()?.[key] ?? ''); }
  money(value: unknown): string { return `₦${Number(value || 0).toLocaleString('en-NG')}`; }
  backPath(): string { if (this.isPublic()) return '/welcome'; return ({ property: '/properties', service: '/creative', creator: '/creative', project: '/projects', booking: '/bookings', event: '/calendar', offer: '/negotiations', rental: '/rentals', maintenance: '/rentals', inspection: '/records' } as Record<EntityKind, string>)[this.kind()]; }
  backLabel(): string { return this.kind() === 'service' || this.kind() === 'creator' ? 'creative hub' : this.backPath().slice(1); }
  openCreator(): void { const service = this.item(); const creator = String(service?.['creator'] || ''); const record = this.details.list('creator').find(item => item.name === creator); if (record) this.details.open('creator', record.id); }
  openProperty(id: string): void { if (id) this.details.open('property', id); }
  fallback(event: Event, source = '/property-fallback.svg'): void { (event.target as HTMLImageElement).src = source; }
  async copyLink(): Promise<void> {
    if (!await this.authActions.requireSession(this.router.url, 'register')) return;
    await navigator.clipboard.writeText(location.href);
  }
}
