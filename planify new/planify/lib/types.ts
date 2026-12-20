export interface User {
  id: string;
  email?: string;
  name?: string;
  image?: string;
}

export interface AuthSession {
  user: User;
  expires: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Document {
  id: string;
  name: string;
  type: string;
  content?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}