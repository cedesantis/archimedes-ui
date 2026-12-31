export interface AnswerRow {
  label: string;
  value: string;
}

export interface AnswerTable {
  headers: string[];
  rows: string[][];
}

export interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
  title?: string;
  rows?: AnswerRow[];
  table?: AnswerTable;
  note?: string;
  pending?: boolean;
}
