import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ChatMessage, ChatPreview, UserProfile } from '../models/user.model';
import { FirebaseService } from './firebase.service';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private firebaseService = inject(FirebaseService);
  private userService = inject(UserService);
  private db: any = this.firebaseService.db;

  getChatId(uid1: string, uid2: string): string {
    return [uid1, uid2].sort().join('_');
  }

  getMessages(chatId: string): Observable<ChatMessage[]> {
    return new Observable(subscriber => {
      const unsubscribe = this.db.collection('chats').doc(chatId).collection('messages').orderBy('timestamp', 'asc')
        .onSnapshot(
          (querySnapshot: any) => {
            const messages: ChatMessage[] = [];
            querySnapshot.forEach((doc: any) => {
              messages.push({ id: doc.id, ...doc.data() } as ChatMessage);
            });
            subscriber.next(messages);
          },
          (error: any) => {
            subscriber.error(error);
          }
        );
      return () => unsubscribe();
    });
  }

  async sendMessage(chatId: string, message: ChatMessage, participants: string[]): Promise<void> {
    const chatRef = this.db.collection('chats').doc(chatId);
    await chatRef.collection('messages').add(message);
    // Also update the parent chat doc for sorting/last message preview
    await chatRef.set({
      participants,
      lastMessage: message.text || 'Image',
      lastTimestamp: message.timestamp,
    }, { merge: true });
  }
  
  async sendImage(chatId: string, senderId: string, imageUrl: string, participants: string[]): Promise<void> {
    const message: ChatMessage = {
      senderId: senderId,
      imageUrl: imageUrl,
      text: '',
      timestamp: this.firebaseService.FieldValue.serverTimestamp(),
    };
    await this.sendMessage(chatId, message, participants);
  }

  getChatList(userId: string): Observable<ChatPreview[]> {
    const chatsCollection = this.db.collection('chats')
      .where('participants', 'array-contains', userId)
      .orderBy('lastTimestamp', 'desc');

    return new Observable<any[]>(subscriber => {
      const unsubscribe = chatsCollection.onSnapshot(
        querySnapshot => {
          const chats: any[] = [];
          querySnapshot.forEach(doc => {
            chats.push({ id: doc.id, ...doc.data() });
          });
          subscriber.next(chats);
        },
        error => subscriber.error(error)
      );
      return () => unsubscribe();
    }).pipe(
      switchMap(chats => {
        if (chats.length === 0) {
          return of([]);
        }

        const chatPreviewsObservables = chats.map(chat => {
          const partnerId = chat.participants.find((p: string) => p !== userId);
          if (!partnerId) return of(null);
          
          return this.userService.getUser(partnerId).pipe(
            map(partner => {
              if (!partner) return null; // Handle case where partner profile doesn't exist
              return {
                chatId: chat.id,
                partner: partner as UserProfile,
                lastMessage: chat.lastMessage,
                lastTimestamp: chat.lastTimestamp,
              } as ChatPreview;
            })
          );
        });

        return combineLatest(chatPreviewsObservables).pipe(
          map(previews => previews.filter(p => p !== null) as ChatPreview[])
        );
      })
    );
  }
}