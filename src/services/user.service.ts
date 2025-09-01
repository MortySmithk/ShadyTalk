import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { UserProfile } from '../models/user.model';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private db: any = inject(FirebaseService).db;

  getUsers(): Observable<UserProfile[]> {
    return new Observable(subscriber => {
      const unsubscribe = this.db.collection('users').onSnapshot(
        (querySnapshot: any) => {
          const users: UserProfile[] = [];
          querySnapshot.forEach((doc: any) => {
            users.push(doc.data() as UserProfile);
          });
          subscriber.next(users);
        },
        (error: any) => {
          subscriber.error(error);
        }
      );
      // Return unsubscribe function
      return () => unsubscribe();
    });
  }

  getUser(uid: string): Observable<UserProfile | null> {
    return new Observable(subscriber => {
      const unsubscribe = this.db.collection('users').doc(uid).onSnapshot(
        (doc: any) => {
          if (doc.exists) {
            subscriber.next(doc.data() as UserProfile);
          } else {
            subscriber.next(null);
          }
        },
        (error: any) => {
          subscriber.error(error);
        }
      );
      // Return unsubscribe function
      return () => unsubscribe();
    });
  }
}
