
import React from 'react';
import { ChatMessage as ChatMessageType, Institution } from '../types';
import { InstitutionCard } from './InstitutionCard';

interface ChatMessageProps {
  message: ChatMessageType;
}

const UserAvatar = () => (
    <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center font-bold text-slate-200">
        U
    </div>
);

const BotAvatar = () => (
    <div className="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center">
      <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    </div>
);

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const alignment = isUser ? 'justify-end' : 'justify-start';
  const bubbleColor = isUser ? 'bg-sky-700' : 'bg-slate-700';

  const renderContent = () => {
    if (Array.isArray(message.content)) {
      if (message.content.length === 0) {
        return <p>I couldn't find any research institutions matching your query.</p>;
      }
      return (
        <div className="flex flex-col items-center w-full">
          {message.content.map((inst, index) => (
            <InstitutionCard key={index} institution={inst} />
          ))}
        </div>
      );
    }
    return <p>{message.content}</p>;
  };

  return (
    <div className={`flex items-start gap-3 my-4 ${alignment}`}>
      {!isUser && <BotAvatar />}
      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`max-w-2xl rounded-lg px-4 py-3 ${bubbleColor}`}>
            {renderContent()}
        </div>
      </div>
      {isUser && <UserAvatar />}
    </div>
  );
};
