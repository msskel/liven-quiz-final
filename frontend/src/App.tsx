import React from 'react';
import { 
  ClerkProvider, 
  SignedIn, 
  SignedOut, 
  SignIn 
} from '@clerk/clerk-react';
import { ChatProvider } from './context/ChatContext';
import { ChatInterface } from './components/ChatInterface';
import { config } from './config';

const App: React.FC = () => {
  const devMode = !config.clerkPublishableKey || 
    config.clerkPublishableKey.includes('your_');

  if (devMode) {
    return (
      <ChatProvider>
        <ChatInterface />
      </ChatProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={config.clerkPublishableKey}>
      <SignedIn>
        <ChatProvider>
          <ChatInterface />
        </ChatProvider>
      </SignedIn>
      
      <SignedOut>
        <div className="flex items-center justify-center h-screen bg-gray-50">
          <SignIn routing="hash" />
        </div>
      </SignedOut>
    </ClerkProvider>
  );
};

export default App;

