export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface Session {
  session_id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  messages: Message[];
}

export interface SessionListItem {
  session_id: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  preview?: string;
}

export interface ChatRequest {
  message: string;
  session_id: string;
  user_id: string;
}

export interface Config {
  apiUrl: string;
  clerkPublishableKey: string;
  defaultSystemPrompt: string;
}

