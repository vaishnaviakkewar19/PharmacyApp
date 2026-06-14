import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);

  ask(question: string) {
    return this.http.post<{ answer?: string; error?: string }>('/api/chat', { question });
  }
}
