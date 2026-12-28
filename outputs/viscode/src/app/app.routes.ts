import { Routes } from '@angular/router';
import { authGuard, childAuthGuard } from './core/auth.guard';
import { AppShellComponent } from './layout/app-shell.component';
import { AuthPageComponent } from './pages/auth-page.component';
import { CollectionComponent } from './pages/collection.component';
import { DashboardComponent } from './pages/dashboard.component';
import { DetailComponent } from './pages/detail.component';
import { BookingFormComponent } from './pages/booking-form.component';
import { PublicHomeComponent } from './pages/public-home.component';
import { SimplePageComponent } from './pages/simple-page.component';

export const routes: Routes = [
  { path: 'login', component: AuthPageComponent, data: { mode: 'login' } },
  { path: 'register', component: AuthPageComponent, data: { mode: 'register' } },
  { path: 'forgot-password', component: AuthPageComponent, data: { mode: 'reset' } },
  { path: 'reset-password', component: AuthPageComponent, data: { mode: 'update' } },
  { path: 'welcome', component: PublicHomeComponent },
  { path: 'public/properties/:id', component: DetailComponent, data: { entity: 'property', public: true } },
  { path: 'public/creators/:id', component: DetailComponent, data: { entity: 'creator', public: true } },
  {
    path: '', component: AppShellComponent, canActivate: [authGuard], canActivateChild: [childAuthGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent, title: 'IWM · Overview' },
      { path: 'properties', component: CollectionComponent, data: { entity: 'property', title: 'Property marketplace' } },
      { path: 'properties/:id', component: DetailComponent, data: { entity: 'property' } },
      { path: 'saved', component: CollectionComponent, data: { entity: 'property', title: 'Saved properties' } },
      { path: 'creative', component: CollectionComponent, data: { entity: 'service', title: 'Creative hub' } },
      { path: 'services/:id', component: DetailComponent, data: { entity: 'service' } },
      { path: 'services/:id/book', component: BookingFormComponent, title: 'Request a booking' },
      { path: 'creators/:id', component: DetailComponent, data: { entity: 'creator' } },
      { path: 'projects', component: CollectionComponent, data: { entity: 'project', title: 'Creative projects' } },
      { path: 'projects/:id', component: DetailComponent, data: { entity: 'project' } },
      { path: 'bookings', component: CollectionComponent, data: { entity: 'booking', title: 'Bookings' } },
      { path: 'bookings/:id', component: DetailComponent, data: { entity: 'booking' } },
      { path: 'messages', component: SimplePageComponent, data: { title: 'Messages', description: 'Conversations connected to your properties and creative work.' } },
      { path: 'calendar', component: CollectionComponent, data: { entity: 'event', title: 'Calendar & bookings' } },
      { path: 'events/:id', component: DetailComponent, data: { entity: 'event' } },
      { path: 'rentals', component: CollectionComponent, data: { entity: 'rental', title: 'Rentals & maintenance' } },
      { path: 'rentals/:id', component: DetailComponent, data: { entity: 'rental' } },
      { path: 'maintenance/:id', component: DetailComponent, data: { entity: 'maintenance' } },
      { path: 'records', component: CollectionComponent, data: { entity: 'inspection', title: 'Inspections & passport' } },
      { path: 'inspections/:id', component: DetailComponent, data: { entity: 'inspection' } },
      { path: 'negotiations', component: CollectionComponent, data: { entity: 'offer', title: 'Offers & negotiations' } },
      { path: 'offers/:id', component: DetailComponent, data: { entity: 'offer' } },
      { path: 'insights', component: SimplePageComponent, data: { title: 'Intelligence & trust', description: 'Verification, records, and transparent property context.' } },
      { path: 'support', component: SimplePageComponent, data: { title: 'Support & integrations', description: 'Support requests and connected services.' } },
      { path: 'finance', component: CollectionComponent, data: { entity: 'offer', title: 'Financial activity', roles: ['admin', 'agent', 'owner'] } },
      { path: 'admin', component: SimplePageComponent, data: { title: 'Admin centre', description: 'Workspace administration and review queues.', roles: ['admin'] } },
      { path: 'settings', component: SimplePageComponent, data: { title: 'Settings', description: 'Manage your account and workspace preferences.' } }
    ]
  },
  { path: 'forbidden', component: SimplePageComponent, data: { title: 'Access unavailable', description: 'Your account does not have permission to open this area.' } },
  { path: '**', redirectTo: 'welcome' }
];
