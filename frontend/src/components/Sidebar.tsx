import React from 'react';
import { useChat } from '../context/ChatContext';
import { UserButton } from '@clerk/clerk-react';

export const Sidebar: React.FC = () => {
  const { 
    sessions, 
    currentSession, 
    createNewSession, 
    switchSession 
  } = useChat();

  return (
    <div className="w-64 bg-chatgpt-darker text-white flex flex-col h-screen border-r border-gray-700">
      <div className="p-2">
        <button
          onClick={createNewSession}
          className="w-full flex items-center justify-center gap-3 px-3 py-3 text-sm rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Новий чат
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {sessions.map((session) => (
          <button
            key={session.session_id}
            onClick={() => switchSession(session.session_id)}
            className={`w-full text-left px-3 py-3 rounded-lg mb-1 transition-colors group ${
              currentSession === session.session_id
                ? 'bg-gray-700'
                : 'hover:bg-gray-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <div className="flex-1 truncate text-sm">
                {session.preview || 'Нова розмова'}
              </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="p-3 border-t border-gray-700">
        <UserButton afterSignOutUrl="/" />
      </div>
    </div>
  );
};

