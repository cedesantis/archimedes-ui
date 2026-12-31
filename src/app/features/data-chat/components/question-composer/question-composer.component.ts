import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-question-composer',
  templateUrl: './question-composer.component.html',
  styleUrl: './question-composer.component.css',
})
export class QuestionComposerComponent {
  @Input() disabled = false;
  protected draft = '';

  @Output() questionSubmitted = new EventEmitter<string>();

  protected submitQuestion(): void {
    const question = this.draft.trim();
    if (!question) return;

    this.questionSubmitted.emit(question);
    this.draft = '';
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.submitQuestion();
    }
  }
}
