import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DetailRecord, DetailService } from '../core/detail.service';

@Component({
  standalone: true, imports: [RouterLink],
  template: `
    <section class="hero hero-cinematic">
      <div class="hero-photo"><img src="https://images.unsplash.com/photo-1744907895363-d351aa6019ef?auto=format&fit=crop&w=1800&q=86" alt="Aerial view of a coastal city" (error)="fallback($event)"></div>
      <div class="hero-copy"><div class="hero-label"><span></span>IWM · PROPERTY COMMAND CENTRE</div><h2>Good {{ timeOfDay() }}.</h2><p>Find a place that fits your next chapter. Explore the city and keep every property step connected.</p><a class="btn btn-primary" routerLink="/properties">Explore properties ↗</a></div>
      <div class="hero-aside"><span class="hero-aside-label">LAGOS, NIGERIA · AERIAL VIEW</span><span class="hero-scroll"><i></i> SCROLL TO DISCOVER</span></div>
    </section>
    <section class="page-head"><div><div class="page-kicker">YOUR WORKSPACE</div><h1>Overview</h1><p>A clear view of listings and creative work.</p></div><div class="head-actions"><a class="btn btn-primary" routerLink="/properties">Browse properties</a><a class="btn" routerLink="/creative">Find a creator</a></div></section>
    <section class="stat-grid"><a class="stat-card dashboard-stat" routerLink="/properties"><div class="stat-top">Property listings</div><div class="stat-value">{{ properties.length }}</div><div class="stat-foot">Browse current opportunities</div></a><a class="stat-card dashboard-stat" routerLink="/projects"><div class="stat-top">Creative projects</div><div class="stat-value">{{ projects.length }}</div><div class="stat-foot">Open project details</div></a><a class="stat-card dashboard-stat" routerLink="/bookings"><div class="stat-top">Booking requests</div><div class="stat-value">↗</div><div class="stat-foot">View requests in Supabase</div></a><a class="stat-card dashboard-stat" routerLink="/calendar"><div class="stat-top">Appointments</div><div class="stat-value">{{ events.length }}</div><div class="stat-foot">Open the workspace calendar</div></a></section>
    <section class="dashboard-grid"><div class="panel"><div class="panel-head"><h3>Properties you manage</h3><a class="text-link" routerLink="/properties">View all →</a></div><div class="property-list">@for (property of properties.slice(0, 4); track property.id) { <button class="property-row dashboard-row" type="button" (click)="details.open('property', property.id)"><span class="property-thumb"><img [src]="image(property)" [alt]="property.title"></span><span><span class="prop-title">{{ property.title }}</span><span class="prop-meta">{{ property['city'] }} · {{ property['beds'] }} beds · {{ property['size'] }} m²</span></span><strong class="prop-price">₦{{ number(property['price']) }}</strong></button> }</div></div>
      <div class="panel"><div class="panel-head"><h3>Creative projects</h3><a class="text-link" routerLink="/projects">View projects →</a></div>@for (project of projects; track project.id) { <button class="activity-item dashboard-event" type="button" (click)="details.open('project', project.id)"><span class="activity-icon">✳</span><span class="activity-copy"><strong>{{ project.title }}</strong><br>{{ project['creator'] }} · {{ project['status'] }}</span></button> }</div>
    </section>
  `
})
export class DashboardComponent {
  readonly properties: DetailRecord[];
  readonly projects: DetailRecord[];
  readonly events: DetailRecord[];
  constructor(readonly details: DetailService) { this.properties = details.list('property'); this.projects = details.list('project'); this.events = details.list('event'); }
  timeOfDay(): string { const hour = new Date().getHours(); return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'; }
  number(value: unknown): string { return Number(value || 0).toLocaleString('en-NG'); }
  image(item: Record<string, unknown>): string { return String(item['image'] || '/property-fallback.svg'); }
  fallback(event: Event): void { (event.target as HTMLImageElement).src = '/aerial-city.svg'; }
}
