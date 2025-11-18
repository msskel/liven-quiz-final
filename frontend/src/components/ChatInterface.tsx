import React, { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { MessageList } from './MessageList';
import { InputField } from './InputField';
import { useChat } from '../context/ChatContext';

export const ChatInterface: React.FC = () => {
  const { currentSession, sessions } = useChat();

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {currentSession ? (
          <>
            <MessageList />
            <InputField />
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-700 mb-4">
                Ласкаво просимо до Liven Quiz
              </h2>
              <p className="text-gray-500">
                Створюємо вашу першу сесію...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

