import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-create-profile',
  templateUrl: './create-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule]
})
export class CreateProfileComponent {
  authService = inject(AuthService);
  displayName = '';
  username = '';
  error = signal<string | null>(null);

  async onCreateProfile() {
    this.error.set(null);
    if (!this.displayName || !this.username) {
      this.error.set('Please fill out both fields.');
      return;
    }
    // Simple validation for username
    if (!/^[a-zA-Z0-9_]{3,15}$/.test(this.username)) {
      this.error.set('Username must be 3-15 characters and can only contain letters, numbers, and underscores.');
      return;
    }
    try {
      // In a real app, you'd check if the username is unique first.
      await this.authService.createProfile(this.displayName, this.username);
    } catch (err: any) {
      this.error.set('An error occurred while creating your profile.');
    }
  }
}
