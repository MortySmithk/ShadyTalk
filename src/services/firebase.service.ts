import { Injectable } from '@angular/core';
import { firebaseConfig } from '../config/firebase.config';

declare var firebase: any;

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  auth: any;
  db: any;
  FieldValue: any;

  constructor() {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    this.auth = firebase.auth();
    this.db = firebase.firestore();
    this.FieldValue = firebase.firestore.FieldValue;
  }
}
