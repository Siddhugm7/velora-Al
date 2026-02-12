
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Project {
  id: string;
  name: string;
  html: string;
  chatHistory: Message[];
  createdAt: number;
}

export interface Settings {
  apiUrl: string;
  apiKey: string;
  modelId: string;
}

export type ViewMode = 'preview' | 'code';
