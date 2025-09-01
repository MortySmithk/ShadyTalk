
import { Component, ChangeDetectionStrategy, inject, signal, WritableSignal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ImageUploadService } from '../../services/image-upload.service';
import { UserProfile } from '../../models/user.model';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule]
})
export class SettingsComponent {
  authService = inject(AuthService);
  imageUploadService = inject(ImageUploadService);
  user: WritableSignal<UserProfile | null> = this.authService.currentUserProfile;
  
  // Create editable fields based on the user signal
  editableDisplayName = signal('');
  editableUsername = signal('');
  editableStatus = signal('');
  
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  isSaving = signal(false);

  constructor() {
    // Keep editable fields in sync with the user profile signal
    effect(() => {
        const currentUser = this.user();
        if (currentUser) {
            this.editableDisplayName.set(currentUser.displayName);
            this.editableUsername.set(currentUser.username);
            this.editableStatus.set(currentUser.status);
        }
    });
  }

  async onProfileSave() {
    this.error.set(null);
    this.success.set(null);
    this.isSaving.set(true);
    try {
      const profileData: Partial<UserProfile> = {
        displayName: this.editableDisplayName(),
        username: this.editableUsername(),
        status: this.editableStatus(),
      };
      await this.authService.updateUserProfile(profileData);
      this.success.set('Profile updated successfully!');
    } catch (e) {
      this.error.set('Failed to update profile.');
      console.error(e);
    } finally {
        this.isSaving.set(false);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.error.set(null);
      this.success.set(null);
      this.isSaving.set(true);
      
      this.imageUploadService.uploadImage(file).subscribe({
        next: (url) => {
          this.authService.updateUserProfile({ photoURL: url })
            .then(() => this.success.set('Profile picture updated!'))
            .catch(() => this.error.set('Failed to save new profile picture.'))
            .finally(() => this.isSaving.set(false));
        },
        error: () => {
            this.error.set('Failed to upload image.');
            this.isSaving.set(false);
        }
      });
    }
  }

  onLogout() {
    this.authService.logout();
  }
}
