
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink]
})
export class LoginComponent {
  authService = inject(AuthService);
  email = '';
  password = '';
  error = signal<string | null>(null);

  async onLogin() {
    this.error.set(null);
    if (!this.email || !this.password) {
      this.error.set('Please enter both email and password.');
      return;
    }
    try {
      await this.authService.login(this.email, this.password);
    } catch (err: any) {
      this.error.set(this.getFriendlyErrorMessage(err));
    }
  }
  
  private getFriendlyErrorMessage(error: any): string {
    switch (error.code) {
      case 'auth/invalid-email':
        return 'The email address is not valid.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
}
