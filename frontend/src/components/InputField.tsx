import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';

export const InputField: React.FC = () => {
  const [input, setInput] = useState('');
  const { sendMessage, isStreaming, currentSession } = useChat();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isStreaming || !currentSession) {
      return;
    }

    const message = input.trim();
    setInput('');
    await sendMessage(message);
  };

  return (
    <div className="bg-white px-4 py-6 border-t">
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
        <div className="relative flex items-center bg-white border border-gray-300 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming || !currentSession}
            placeholder="Напишіть повідомлення"
            className="flex-1 px-4 py-3 bg-transparent focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isStreaming || !currentSession || !input.trim()}
            className="mr-2 p-2 rounded-lg bg-chatgpt-green text-white hover:bg-chatgpt-green-hover disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <svg 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </button>
        </div>
        <div className="text-xs text-gray-500 text-center mt-2">
          Liven Quiz Assistant може помилятися. Перевіряйте важливу інформацію.
        </div>
      </form>
    </div>
  );
};

