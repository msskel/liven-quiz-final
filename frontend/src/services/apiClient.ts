import axios from 'axios';
import { config } from '../config';
import { Session, SessionListItem, ChatRequest } from '../types';

const api = axios.create({
  baseURL: config.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const setAuthToken = (token: string) => {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const createSession = async (
  systemPrompt?: string
): Promise<{ session_id: string }> => {
  const response = await api.post('/api/sessions/new', {
    system_prompt: systemPrompt,
  });
  return response.data;
};

export const listSessions = async (): Promise<SessionListItem[]> => {
  const response = await api.get('/api/sessions');
  return response.data;
};

export const getSession = async (
  sessionId: string
): Promise<Session> => {
  const response = await api.get(`/api/sessions/${sessionId}`);
  return response.data;
};

export const streamChat = async (
  request: ChatRequest,
  onChunk: (chunk: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): Promise<void> => {
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  
  try {
    const token = api.defaults.headers.common['Authorization'];
    
    const response = await fetch(
      `${config.apiUrl}/api/chat/stream`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token as string,
        },
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No reader');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    
    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        if (buffer.trim()) {
          const lines = buffer.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                onComplete();
                return;
              }
              onChunk(data);
            }
          }
        }
        onComplete();
        return;
      }
      
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      
      buffer = lines.pop() || '';
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          
          if (data === '[DONE]') {
            onComplete();
            return;
          }
          
          if (data.startsWith('Error: ')) {
            onError(new Error(data));
            return;
          }
          
          onChunk(data);
        }
      }
    }
  } catch (error) {
    onError(error as Error);
  } finally {
    if (reader) {
      try {
        await reader.cancel();
      } catch (e) {
        // Ignore cancel errors
      }
    }
  }
};

