import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect,
  useRef
} from 'react';
import { useUser, useAuth } from '@clerk/clerk-react';
import { 
  createSession, 
  listSessions, 
  getSession,
  streamChat,
  setAuthToken 
} from '../services/apiClient';
import { Session, SessionListItem, Message } from '../types';
import { config } from '../config';

interface ChatContextType {
  currentSession: string | null;
  sessions: SessionListItem[];
  messages: Message[];
  isStreaming: boolean;
  createNewSession: () => Promise<void>;
  switchSession: (sessionId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  loadSessions: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(
  undefined
);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useUser();
  const auth = useAuth();
  const [currentSession, setSession] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [authToken, setToken] = useState<string | null>(null);
  const streamContentRef = useRef<string>('');
  const updateTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const devMode = !config.clerkPublishableKey || 
    config.clerkPublishableKey.includes('your_');

  useEffect(() => {
    if (devMode) {
      console.log('Using dev mode');
      setToken('dev_token');
      setAuthToken('dev_token');
      return;
    }
    
    if (auth?.isSignedIn && auth?.getToken) {
      console.log('Fetching Clerk token...');
      auth.getToken().then(token => {
        console.log('Got Clerk token:', token ? 'yes' : 'no');
        setToken(token);
        setAuthToken(token || '');
      }).catch(err => {
        console.error('Failed to get token:', err);
      });
    } else {
      console.log('Auth state:', { 
        isSignedIn: auth?.isSignedIn, 
        hasGetToken: !!auth?.getToken 
      });
    }
  }, [devMode, auth?.isSignedIn]);

  useEffect(() => {
    if (authToken) {
      console.log('Auth token set, loading sessions...');
      loadSessions().then((sessionList) => {
        console.log('Sessions loaded:', sessionList?.length || 0);
        if (!sessionList || sessionList.length === 0) {
          console.log('No sessions found, creating first session');
          createNewSession(true);
        } else {
          console.log('Setting current session to last session');
          setSession(sessionList[0].session_id);
          switchSession(sessionList[0].session_id);
        }
      });
    }
  }, [authToken]);

  const loadSessions = async () => {
    try {
      const sessionList = await listSessions();
      setSessions(sessionList);
      return sessionList;
    } catch (error) {
      console.error('Failed to load sessions:', error);
      return [];
    }
  };

  const createNewSession = async (isFirstSession: boolean = false) => {
    try {
      console.log('Creating new session with token:', authToken ? 'set' : 'NOT SET');
      console.log('System prompt being sent:', config.defaultSystemPrompt.substring(0, 100) + '...');
      if (!authToken) {
        console.error('Cannot create session: no auth token');
        return;
      }
      const result = await createSession(
        config.defaultSystemPrompt
      );
      const sessionId = result.session_id;
      console.log(`Created session: ${sessionId}`);
      setSession(sessionId);
      setMessages([]);
      await loadSessions();
      
      if (isFirstSession) {
        const userId = devMode ? 'dev_user_123' : user?.id;
        if (userId) {
          setTimeout(() => {
            sendMessage('Розпочати опитування', sessionId);
          }, 200);
        }
      }
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const switchSession = async (sessionId: string) => {
    try {
      const session = await getSession(sessionId);
      setSession(sessionId);
      setMessages(session.messages || []);
    } catch (error) {
      console.error('Failed to load session:', error);
      await loadSessions();
      console.log('Creating replacement session...');
      await createNewSession();
    }
  };

  const sendMessage = async (content: string, sessionIdOverride?: string) => {
    const activeSessionId = sessionIdOverride || currentSession;
    if (!activeSessionId) {
      console.error('No current session');
      return;
    }
    
    const userId = devMode ? 'dev_user_123' : user?.id;
    console.log(`Sending message: session=${activeSessionId}, userId=${userId}, devMode=${devMode}`);
    if (!userId) {
      console.error('No userId');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsStreaming(true);

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, assistantMessage]);

    streamContentRef.current = '';

    const updateMessage = (content: string) => {
      setMessages(prev => {
        const updated = [...prev];
        const msgIndex = updated.findIndex(m => m.id === assistantMessageId);
        if (msgIndex !== -1) {
          updated[msgIndex] = {
            ...updated[msgIndex],
            content: content
          };
        }
        return updated;
      });
    };

    await streamChat(
      {
        message: content,
        session_id: activeSessionId,
        user_id: userId,
      },
      (chunk) => {
        streamContentRef.current += chunk;
        
        if (updateTimerRef.current) {
          clearTimeout(updateTimerRef.current);
        }
        
        updateTimerRef.current = setTimeout(() => {
          updateMessage(streamContentRef.current);
        }, 50);
      },
      () => {
        if (updateTimerRef.current) {
          clearTimeout(updateTimerRef.current);
        }
        updateMessage(streamContentRef.current);
        setIsStreaming(false);
        loadSessions();
      },
      (error) => {
        console.error('Stream error:', error);
        if (updateTimerRef.current) {
          clearTimeout(updateTimerRef.current);
        }
        setIsStreaming(false);
        if (error.message.includes('Session not found')) {
          console.log('Session missing, creating new session...');
          createNewSession();
        }
      }
    );
  };

  return (
    <ChatContext.Provider
      value={{
        currentSession,
        sessions,
        messages,
        isStreaming,
        createNewSession,
        switchSession,
        sendMessage,
        loadSessions,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};

