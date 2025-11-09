import React, { useState, useRef, useCallback } from 'react';
import type { ImageFile } from '../types';
import { SendIcon } from './icons/SendIcon';
import { UploadIcon } from './icons/UploadIcon';
import { BrainIcon } from './icons/BrainIcon';
import { SoundIcon } from './icons/SoundIcon';

interface ChatInputProps {
    onSendMessage: (prompt: string, imageFile: ImageFile | null, isDeepThinking: boolean, isVoiceOutput: boolean) => void;
    isLoading: boolean;
}

const ToggleButton: React.FC<{isActive: boolean, onClick: () => void, children: React.ReactNode, title: string}> = ({ isActive, onClick, children, title }) => (
    <button
        type="button"
        title={title}
        onClick={onClick}
        className={`p-2 rounded-full transition-colors ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}
    >
        {children}
    </button>
);

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
    const [prompt, setPrompt] = useState('');
    const [imageFile, setImageFile] = useState<ImageFile | null>(null);
    const [isDeepThinking, setIsDeepThinking] = useState(false);
    const [isVoiceOutput, setIsVoiceOutput] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSend = () => {
        if (isLoading || (!prompt.trim() && !imageFile)) return;
        onSendMessage(prompt, imageFile, isDeepThinking, isVoiceOutput);
        setPrompt('');
        setImageFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile({ file, preview: URL.createObjectURL(file) });
        }
    };

    const removeImage = useCallback(() => {
        setImageFile(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, []);

    return (
        <div className="bg-gray-800 rounded-xl p-2 flex flex-col gap-2">
            {imageFile && (
                <div className="relative w-24 h-24 m-2">
                    <img src={imageFile.preview} alt="Preview" className="w-full h-full object-cover rounded-md" />
                    <button onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">&times;</button>
                </div>
            )}
            <div className="flex items-end gap-2">
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-gray-400 hover:text-white"
                >
                    <UploadIcon className="h-6 w-6" />
                </button>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask NexoraX..."
                    className="flex-1 bg-transparent resize-none p-2 text-gray-200 placeholder-gray-500 focus:outline-none max-h-40"
                    rows={1}
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading}
                    className="p-2 rounded-full bg-blue-600 text-white disabled:bg-gray-600 hover:bg-blue-700 transition-colors"
                >
                    <SendIcon className="h-6 w-6" />
                </button>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-gray-700 pt-2 px-2">
                <span className="text-xs text-gray-500 mr-auto">Powered by Gemini</span>
                <ToggleButton isActive={isDeepThinking} onClick={() => setIsDeepThinking(!isDeepThinking)} title="Think Deeply">
                    <BrainIcon className="h-5 w-5" />
                </ToggleButton>
                <ToggleButton isActive={isVoiceOutput} onClick={() => setIsVoiceOutput(!isVoiceOutput)} title="Audio Spark">
                    <SoundIcon className="h-5 w-5" />
                </ToggleButton>
            </div>
        </div>
    );
};