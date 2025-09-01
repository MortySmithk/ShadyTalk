import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UserProfile } from '../models/user.model';
import { FirebaseService } from './firebase.service';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);
  auth: any = inject(FirebaseService).auth;
  db: any = inject(FirebaseService).db;
  currentUser = signal<any | null>(null);
  currentUserProfile = signal<UserProfile | null>(null);
  isLoading = signal<boolean>(true);

  constructor() {
    this.auth.onAuthStateChanged(async (user: any) => {
      this.currentUser.set(user);
      if (user) {
        await this.loadUserProfile(user.uid);
        if (this.router.url.includes('/signup')) {
            this.router.navigate(['/create-profile']);
        } else if (!this.router.url.startsWith('/app') && !this.router.url.includes('/create-profile')) {
            this.router.navigate(['/app']);
        }
      } else {
        this.currentUserProfile.set(null);
        if (this.router.url.startsWith('/app') || this.router.url.startsWith('/create-profile')) {
          this.router.navigate(['/welcome']);
        }
      }
      this.isLoading.set(false);
    });
  }

  async signup(email: string, password: string): Promise<any> {
    this.isLoading.set(true);
    try {
      return await this.auth.createUserWithEmailAndPassword(email, password);
    } finally {
      this.isLoading.set(false);
    }
  }

  async login(email: string, password: string): Promise<any> {
    this.isLoading.set(true);
    try {
      const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
      await this.router.navigate(['/app']);
      return userCredential;
    } finally {
      this.isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/welcome']);
  }

  async createProfile(displayName: string, username: string): Promise<void> {
    this.isLoading.set(true);
    const user = this.currentUser();
    if (!user) throw new Error("User not logged in.");

    try {
      await user.updateProfile({ displayName });
      
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName,
        username,
        photoURL: `https://i.pravatar.cc/150?u=${user.uid}`,
        status: "Hey there! I am using ShadyTalk.",
      };

      await this.db.collection('users').doc(user.uid).set(userProfile);
      this.currentUserProfile.set(userProfile);
      await this.router.navigate(['/app']);
    } catch(error) {
        console.error("Profile creation failed", error);
        throw error;
    } finally {
        this.isLoading.set(false);
    }
  }

  async loadUserProfile(uid: string): Promise<void> {
    try {
      const doc = await this.db.collection('users').doc(uid).get();
      if (doc.exists) {
        this.currentUserProfile.set(doc.data() as UserProfile);
      } else {
        console.log('No user profile found in Firestore.');
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  }

  async updateUserProfile(profileData: Partial<UserProfile>): Promise<void> {
    const user = this.currentUser();
    if (!user) {
        console.error("Update failed: User not logged in.");
        throw new Error("User not logged in.");
    }

    this.isLoading.set(true);
    try {
      await this.db.collection('users').doc(user.uid).update(profileData);

      const authProfileUpdates: { displayName?: string, photoURL?: string } = {};
      if (profileData.displayName) {
        authProfileUpdates.displayName = profileData.displayName;
      }
      if (profileData.photoURL) {
        authProfileUpdates.photoURL = profileData.photoURL;
      }
      
      if (Object.keys(authProfileUpdates).length > 0) {
        await user.updateProfile(authProfileUpdates);
      }
      
      await this.loadUserProfile(user.uid);
    } catch (error) {
      // !! MUDANÇA IMPORTANTE AQUI !!
      // Isso irá nos mostrar o código de erro exato do Firebase.
      console.error("DETAILED FIREBASE ERROR:", error); 
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }
}