import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { AuthActionService } from '../core/auth-action.service';
import { DetailRecord, DetailService } from '../core/detail.service';

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-head"><div><div class="page-kicker">CREATIVE MARKETPLACE</div><h1>Request a booking</h1><p>{{ service?.title || 'Select a creative service' }}</p></div><div class="head-actions"><a class="btn" routerLink="/creative">← Back to creative hub</a></div></section>
    @if (!service) { <div class="empty-state">This service is unavailable.</div> }
    @else {
      <section class="panel booking-panel"><form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <label class="field">Service<input [value]="service?.title" readonly></label>
          <label class="field">Linked property<select formControlName="propertyId" required><option value="">Choose a property</option>@for (property of properties; track property.id) { <option [value]="property.id">{{ property.id }} · {{ property.title }}</option> }</select></label>
          <label class="field">Preferred date<input type="date" [min]="today" formControlName="date" required></label>
          <label class="field">Your name<input formControlName="name" autocomplete="name" required></label>
          <label class="field">Email address<input type="email" formControlName="email" autocomplete="email" required></label>
          <label class="field full">Project brief<textarea formControlName="brief" minlength="10" required></textarea></label>
        </div>
        @if (error()) { <p class="auth-error" role="alert">{{ error() }}</p> }
        @if (success()) { <p class="auth-message" role="status">Booking submitted. The IWM team will follow up by email.</p> }
        <div class="modal-actions"><button class="btn btn-primary" type="submit" [disabled]="form.invalid || busy()">{{ busy() ? 'Submitting…' : 'Submit booking request' }}</button></div>
      </form></section>
    }
  `
})
export class BookingFormComponent {
  private readonly auth = inject(AuthService);
  private readonly authActions = inject(AuthActionService);
  private readonly router = inject(Router);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly success = signal(false);
  readonly today = new Date().toISOString().slice(0, 10);
  readonly properties: DetailRecord[];
  readonly form = new FormGroup({
    propertyId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    date: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    name: new FormControl(String(this.auth.user()?.user_metadata?.['name'] || ''), { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl(String(this.auth.user()?.email || ''), { nonNullable: true, validators: [Validators.required, Validators.email] }),
    brief: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10)] })
  });
  service: DetailRecord | null = null;
  constructor(private readonly route: ActivatedRoute, private readonly details: DetailService) {
    this.properties = this.details.list('property');
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.service = this.details.list('service').find(item => item.id === id) || null;
  }
  async submit(): Promise<void> {
    if (!await this.authActions.requireSession(this.router.url, 'register')) return;
    if (!this.service || this.form.invalid) return;
    this.busy.set(true); this.error.set(''); this.success.set(false);
    const value = this.form.getRawValue();
    try {
      const created = await this.details.createBooking({ serviceId: this.service.id, serviceTitle: String(this.service.title), propertyId: value.propertyId, date: value.date, brief: value.brief, name: value.name, email: value.email });
      if (!created) return;
      this.success.set(true); this.form.controls.brief.reset('');
    } catch (error) { this.error.set(error instanceof Error ? error.message : 'Your booking could not be submitted. Please try again.'); }
    finally { this.busy.set(false); }
  }
}
