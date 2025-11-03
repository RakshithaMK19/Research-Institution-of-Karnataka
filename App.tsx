import React, { useState, useEffect, useRef } from 'react';
import { Chat } from '@google/genai';
import { ChatMessage as ChatMessageType } from './types';
import { startChat, sendMessageToGemini } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { AcademicCapIcon, ArrowRightIcon, BookOpenIcon, LightBulbIcon } from './components/Icons';

// --- Landing Page Component ---
const LandingPage: React.FC<{ onNavigate: () => void }> = ({ onNavigate }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fadeIn">
            <header className="mb-10">
                <h1 className="text-5xl md:text-6xl font-extrabold text-sky-400 mb-4">
                    Karnataka: A Hub of Educational Excellence
                </h1>
                <p className="max-w-3xl mx-auto text-lg text-slate-300">
                    Discover the rich academic landscape of a state that pioneers in education, research, and innovation.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full mb-12">
                <InfoCard
                    icon={<BookOpenIcon className="w-10 h-10" />}
                    title="A Legacy of Learning"
                    description="From ancient centers of knowledge to modern universities, Karnataka has a storied history of prioritizing education and intellectual growth."
                />
                <InfoCard
                    icon={<LightBulbIcon className="w-10 h-10" />}
                    title="Innovation Powerhouse"
                    description="Home to prestigious institutions like IISc and a thriving tech ecosystem, the state is a global leader in scientific research and technological advancement."
                />
                <InfoCard
                    icon={<AcademicCapIcon className="w-10 h-10" />}
                    title="Diverse Opportunities"
                    description="Offering a vast array of disciplines from engineering and medicine to arts and social sciences, catering to every academic aspiration."
                />
            </div>

            <button
                onClick={onNavigate}
                className="group inline-flex items-center justify-center gap-3 bg-sky-600 text-white font-bold py-4 px-8 rounded-lg hover:bg-sky-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-sky-900/50"
            >
                Explore Research Institutions
                <ArrowRightIcon className="w-6 h-6 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
        </div>
    );
};

const InfoCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
    <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700 flex flex-col items-center transform transition-transform duration-300 hover:-translate-y-2">
        <div className="text-sky-400 mb-4">{icon}</div>
        <h3 className="text-xl font-bold text-slate-100 mb-2">{title}</h3>
        <p className="text-slate-400 text-sm">{description}</p>
    </div>
);


// --- Chat Screen Component ---
const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatInstance = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
        chatInstance.current = startChat();
        setMessages([
          {
            id: 'init',
            role: 'model',
            content: "Hello! I can provide information on research institutions in Karnataka. Which district are you interested in?",
          }
        ]);
    } catch (e: any) {
        setError(e.message || "Failed to initialize the chatbot. Please ensure your API_KEY is set.");
        console.error(e);
    }
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (messageText: string) => {
    if (!chatInstance.current) {
        setError("Chat session is not initialized.");
        return;
    }

    const userMessage: ChatMessageType = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText,
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const responseContent = await sendMessageToGemini(messageText, chatInstance.current);
      const modelMessage: ChatMessageType = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: responseContent,
      };
      setMessages(prev => [...prev, modelMessage]);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
        <header className="bg-slate-800/50 backdrop-blur-sm p-4 border-b border-slate-700 text-center shadow-md">
            <h1 className="text-2xl font-bold text-sky-400">Karnataka Research Institutions Chatbot</h1>
            <p className="text-sm text-slate-400">Powered by Google Gemini</p>
        </header>
        
        <main ref={chatContainerRef} className="flex-grow p-4 md:p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto">
                {messages.map(msg => (
                    <ChatMessage key={msg.id} message={msg} />
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3 my-4 justify-start">
                         <div className="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center animate-pulse">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="bg-slate-700 rounded-lg px-4 py-3 flex items-center space-x-2">
                           <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                           <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                           <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-300"></span>
                        </div>
                    </div>
                )}
                {error && (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg my-4 max-w-4xl mx-auto">
                        <p className="font-bold">Error:</p>
                        <p>{error}</p>
                    </div>
                )}
            </div>
        </main>

        <footer className="sticky bottom-0 left-0 right-0">
          <div className="max-w-4xl mx-auto">
            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          </div>
        </footer>
    </div>
  );
};


// --- Main App Component (Router) ---
type Screen = 'landing' | 'chat';

const App: React.FC = () => {
    const [screen, setScreen] = useState<Screen>('landing');

    const navigateToChat = () => {
        setScreen('chat');
    };

    return (
        <div className="h-screen bg-slate-900 text-slate-100 font-sans">
            {screen === 'landing' && <LandingPage onNavigate={navigateToChat} />}
            {screen === 'chat' && <ChatScreen />}
        </div>
    );
};

export default App;
