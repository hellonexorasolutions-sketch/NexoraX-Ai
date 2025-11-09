import React, { useRef, useEffect } from 'react';
import type { Message, ImageFile } from '../types';
import { Message as MessageComponent } from './Message';
import { ChatInput } from './ChatInput';

interface ChatWindowProps {
    messages: Message[];
    onSendMessage: (prompt: string, imageFile: ImageFile | null, isDeepThinking: boolean, isVoiceOutput: boolean) => void;
    isLoading: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, isLoading }) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div className="flex flex-col flex-1 h-full bg-gray-900">
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                {messages.map((message) => (
                    <MessageComponent key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 md:p-6 bg-gray-900 border-t border-gray-800">
                <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} />
            </div>
        </div>
    );
};
