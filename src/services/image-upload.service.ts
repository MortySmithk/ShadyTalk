import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImageUploadService {
  private http = inject(HttpClient);
  private apiKey = 'f3f55152104056eb69919a4da8d873cb';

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
