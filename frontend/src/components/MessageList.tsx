import React, { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';

export const MessageList: React.FC = () => {
  const { messages } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ 
      behavior: 'smooth' 
    });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-2xl px-4">
          <h1 className="text-4xl font-semibold text-gray-800 mb-4">
            Щоб розпочати опитування просто напишіть "привіт"
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.map((message) => {
        if (message.role === 'system') return null;
        
        return (
          <div
            key={message.id}
            className={`border-b border-gray-100 ${
              message.role === 'user' 
                ? 'bg-white' 
                : 'bg-chatgpt-gray'
            }`}
          >
            <div className="max-w-3xl mx-auto px-4 py-6">
              <div className="flex gap-4">
                <div className={`w-8 h-8 rounded-sm flex items-center justify-center flex-shrink-0 ${
                  message.role === 'user'
                    ? 'bg-chatgpt-green text-white'
                    : 'bg-chatgpt-green text-white'
                }`}>
                  {message.role === 'user' ? 'U' : 'A'}
                </div>
                <div className="flex-1 text-gray-800 leading-7 whitespace-pre-wrap">
                  {message.content || '...'}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

