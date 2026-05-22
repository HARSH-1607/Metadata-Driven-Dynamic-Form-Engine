import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { FieldOption } from '../interfaces/form-metadata.interface';

@Injectable({
  providedIn: 'root',
})
export class MockRestValidationService {
  // Simulates username verification with simulated remote latency
  validateUsername(username: string): Observable<boolean> {
    const takenUsernames = ['admin', 'root', 'taken', 'harsh-taken'];
    const isTaken = takenUsernames.includes(username.trim().toLowerCase());
    // Simulate an 800ms API call latency
    return of(isTaken).pipe(
      delay(800),
      map((taken) => !taken) // Returns true if valid (not taken)
    );
  }

  // Simulates promo/coupon code validation with remote latency
  validatePromoCode(code: string): Observable<boolean> {
    const validPromoCodes = ['SUPERFORM', 'DEEPMIND', 'ANGULAR2026', 'FREE50'];
    const isValid = validPromoCodes.includes(code.trim().toUpperCase());
    // Simulate a 1000ms API call latency
    return of(isValid).pipe(
      delay(1000)
    );
  }

  // Simulates email registration checking
  validateEmail(email: string): Observable<boolean> {
    const registeredEmails = ['admin@example.com', 'test@test.com', 'harsh@example.com'];
    const isTaken = registeredEmails.includes(email.trim().toLowerCase());
    // Simulate a 600ms API call latency
    return of(isTaken).pipe(
      delay(600),
      map((taken) => !taken) // Returns true if valid (not registered)
    );
  }

  // Simulates fetching select options dynamically from a simulated URL
  fetchOptions(url: string): Observable<FieldOption[]> {
    let options: FieldOption[] = [];

    if (url.includes('/api/countries')) {
      options = [
        { label: 'United States', value: 'us' },
        { label: 'Canada', value: 'ca' },
        { label: 'United Kingdom', value: 'uk' },
        { label: 'Japan', value: 'jp' },
        { label: 'Germany', value: 'de' },
        { label: 'India', value: 'in' },
      ];
    } else if (url.includes('/api/roles')) {
      options = [
        { label: 'Frontend Developer', value: 'frontend' },
        { label: 'Backend Developer', value: 'backend' },
        { label: 'Fullstack Architect', value: 'architect' },
        { label: 'UI/UX Designer', value: 'designer' },
        { label: 'Project Manager', value: 'pm' },
      ];
    } else if (url.includes('/api/departments')) {
      options = [
        { label: 'Engineering', value: 'engineering' },
        { label: 'Product & Design', value: 'product' },
        { label: 'Marketing & Sales', value: 'marketing' },
        { label: 'Human Resources', value: 'hr' },
      ];
    } else {
      options = [
        { label: 'Dynamic Option 1', value: 'opt1' },
        { label: 'Dynamic Option 2', value: 'opt2' },
      ];
    }

    // Simulate 500ms network latency
    return of(options).pipe(delay(500));
  }
}
