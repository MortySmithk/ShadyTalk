
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink]
})
export class SignupComponent {
  authService = inject(AuthService);
  email = '';
  password = '';
  confirmPassword = '';
  error = signal<string | null>(null);

  async onSignup() {
    this.error.set(null);
    if (this.password !== this.confirmPassword) {
      this.error.set('Passwords do not match.');
      return;
    }
    try {
      await this.authService.signup(this.email, this.password);
      // Navigation is handled by the auth state listener in AuthService
    } catch (err: any) {
      this.error.set(this.getFriendlyErrorMessage(err));
    }
  }

  private getFriendlyErrorMessage(error: any): string {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'This email address is already in use.';
      case 'auth/invalid-email':
        return 'The email address is not valid.';
      case 'auth/weak-password':
        return 'The password is too weak. It must be at least 6 characters.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
}
