import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImageUploadService {
  private http = inject(HttpClient);
  // Chave de API atualizada
  private apiKey = '0abbcfb0827a1b3373c121728b7bdb05';

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('image', file);

    return this.http.post<any>(`https://api.imgbb.com/1/upload?key=${this.apiKey}`, formData).pipe(
      map(response => {
        if (response && response.data && response.data.url) {
          return response.data.url;
        }
        throw new Error('Image upload failed, invalid response.');
      })
    );
  }
}