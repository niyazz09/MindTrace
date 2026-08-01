import { fetchAPI } from './api';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  crisis_flagged?: boolean;
}

export interface ChatSession {
  id: string;
  user_id: string;
  created_at: string;
  last_active: string;
  messages: ChatMessage[];
  context_snapshot?: Record<string, any>;
}

/**
 * Retrieve or create the context-grounded active chat session.
 */
export async function fetchChatSession(): Promise<ChatSession> {
  return fetchAPI('/api/v1/chat/session');
}

/**
 * Reset conversation thread history by deleting the active session.
 */
export async function clearChatSession(): Promise<null> {
  return fetchAPI('/api/v1/chat/session', {
    method: 'DELETE',
  });
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onCrisis: () => void;
  onComplete: (fullText: string) => void;
  onError: (errorMsg: string) => void;
}

/**
 * Send a chat prompt and parse the incoming SSE stream chunk-by-chunk.
 * Integrates an AbortSignal to support stopping generation.
 */
export async function streamChatMessage(
  sessionId: string,
  message: string,
  callbacks: StreamCallbacks,
  signal?: AbortSignal,
  aiStyle?: string,
  aiLength?: string,
  aiTone?: string
): Promise<void> {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const url = `${API_BASE_URL}/api/v1/chat/message`;
  
  const token = typeof window !== 'undefined' ? localStorage.getItem('mindtrace_token') : null;
  const headers = new Headers({
    'Content-Type': 'application/json',
  });
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ 
        session_id: sessionId, 
        message,
        ai_style: aiStyle,
        ai_length: aiLength,
        ai_tone: aiTone
      }),
      signal,
    });

    if (!response.ok) {
      let errDetail = 'Connection failed';
      try {
        const errJson = await response.json();
        errDetail = errJson.detail || errDetail;
      } catch {
        // Ignore fallback
      }
      throw new Error(errDetail);
    }

    if (!response.body) {
      throw new Error('Readable stream not supported by server.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let accumulatedText = '';
    let isCrisisFlagged = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      
      // Parse Server-Sent Events messages
      const parts = buffer.split('\n\n');
      // Save last incomplete part back to buffer
      buffer = parts.pop() || '';

      for (const part of parts) {
        const line = part.trim();
        if (line.startsWith('data: ')) {
          const rawData = line.slice(6); // Remove 'data: ' prefix
          
          if (rawData === '[CRISIS_DETECTED]') {
            isCrisisFlagged = true;
            callbacks.onCrisis();
            break;
          }
          
          accumulatedText += rawData;
          callbacks.onToken(rawData);
        }
      }

      if (isCrisisFlagged) break;
    }

    if (!isCrisisFlagged) {
      callbacks.onComplete(accumulatedText);
    }
  } catch (err: any) {
    if (err.name === 'AbortError') {
      // Stream stopped programmatically by AbortController
      return;
    }
    callbacks.onError(err.message || 'Network stream error.');
  }
}
