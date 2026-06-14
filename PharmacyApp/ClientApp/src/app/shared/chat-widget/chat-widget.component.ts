import { Component, ElementRef, inject, signal, ViewChild, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChatService } from '../../core/services/chat.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

@Component({
  selector: 'app-chat-widget',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <!-- Floating toggle button -->
    <button class="chat-fab" (click)="togglePanel()" [class.open]="isOpen()">
      <mat-icon>{{ isOpen() ? 'close' : 'chat' }}</mat-icon>
      <span>{{ isOpen() ? 'Close' : 'Ask AI' }}</span>
    </button>

    <!-- Chat panel -->
    @if (isOpen()) {
      <div class="chat-panel">
        <div class="chat-header">
          <mat-icon class="header-icon">psychology</mat-icon>
          <span>Pharmacy AI Assistant</span>
        </div>

        <div class="chat-messages" #scrollContainer>
          @for (msg of messages(); track $index) {
            <div class="chat-msg" [class.user]="msg.role === 'user'" [class.assistant]="msg.role === 'assistant'">
              {{ msg.text }}
            </div>
          }
          @if (loading()) {
            <div class="chat-msg assistant loading">
              <mat-spinner diameter="16"/>
              Thinking…
            </div>
          }
        </div>

        <div class="chat-input-row">
          <input
            type="text"
            [(ngModel)]="question"
            placeholder="Ask about medicines or sales…"
            (keydown.enter)="send()"
            [disabled]="loading()"
            class="chat-input"
          />
          <button mat-icon-button color="primary" (click)="send()" [disabled]="!question.trim() || loading()">
            <mat-icon>send</mat-icon>
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .chat-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #2563EB;
      color: white;
      border: none;
      border-radius: 50px;
      padding: 10px 18px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      z-index: 400;
      box-shadow: 0 10px 25px rgba(0,0,0,0.18);
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: 'Inter', system-ui, sans-serif;
      transition: background 0.15s, transform 0.15s;
      mat-icon { font-size: 18px; height: 18px; width: 18px; }
      &:hover { background: #1D4ED8; transform: translateY(-1px); }
      &.open { background: #64748B; }
    }

    .chat-panel {
      position: fixed;
      bottom: 80px;
      right: 24px;
      width: 380px;
      height: 500px;
      background: #ffffff;
      border: 1px solid #E2E5EF;
      border-radius: 14px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.15);
      display: flex;
      flex-direction: column;
      z-index: 399;
      overflow: hidden;
    }

    .chat-header {
      padding: 14px 16px;
      background: #2563EB;
      color: white;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      flex-shrink: 0;
      .header-icon { font-size: 18px; height: 18px; width: 18px; }
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .chat-msg {
      max-width: 85%;
      padding: 9px 13px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: 'Inter', system-ui, sans-serif;

      &.user {
        background: #2563EB;
        color: white;
        align-self: flex-end;
        border-bottom-right-radius: 4px;
      }
      &.assistant {
        background: #F5F6FA;
        color: #1A1D2E;
        align-self: flex-start;
        border: 1px solid #E2E5EF;
        border-bottom-left-radius: 4px;
      }
      &.loading {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #6B7280;
        font-style: italic;
      }
    }

    .chat-input-row {
      padding: 10px 12px;
      border-top: 1px solid #E2E5EF;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      background: #ffffff;
    }

    .chat-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #E2E5EF;
      border-radius: 8px;
      font-size: 13px;
      font-family: 'Inter', system-ui, sans-serif;
      outline: none;
      background: #F5F6FA;
      color: #1A1D2E;
      transition: border-color 0.15s;
      &:focus { border-color: #2563EB; background: white; }
      &:disabled { opacity: 0.6; }
    }
  `],
})
export class ChatWidgetComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollEl!: ElementRef<HTMLDivElement>;

  chatService = inject(ChatService);

  isOpen = signal(false);
  loading = signal(false);
  question = '';
  messages = signal<ChatMessage[]>([
    { role: 'assistant', text: 'Hi! Ask me anything about your medicines or sales.\n\nTry: "Which medicines expire this month?" or "What are the low stock items?"' }
  ]);

  private shouldScroll = false;

  togglePanel() { this.isOpen.update(v => !v); }

  send() {
    const q = this.question.trim();
    if (!q || this.loading()) return;
    this.question = '';
    this.messages.update(m => [...m, { role: 'user', text: q }]);
    this.loading.set(true);
    this.shouldScroll = true;

    this.chatService.ask(q).subscribe({
      next: (res) => {
        this.messages.update(m => [...m, {
          role: 'assistant',
          text: res.answer ?? res.error ?? 'No response received.'
        }]);
        this.loading.set(false);
        this.shouldScroll = true;
      },
      error: () => {
        this.messages.update(m => [...m, { role: 'assistant', text: 'Connection error. Please try again.' }]);
        this.loading.set(false);
        this.shouldScroll = true;
      },
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll && this.scrollEl) {
      this.scrollEl.nativeElement.scrollTop = this.scrollEl.nativeElement.scrollHeight;
      this.shouldScroll = false;
    }
  }
}
