import React from 'react';
// FIX: Alias the imported `Message` type to `MessageType` to avoid a name collision with the exported `Message` component.
import type { Message as MessageType } from '../types';
import { NexoraXLogo } from './icons/NexoraXLogo';
import { UserIcon } from './icons/UserIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface MessageProps {
    // FIX: Use the aliased `MessageType` to type the message prop.
    message: MessageType;
}

export const Message: React.FC<MessageProps> = ({ message }) => {
    const isAi = message.type === 'ai';

    return (
        <div className={`flex gap-4 items-start ${isAi ? '' : 'flex-row-reverse'}`}>
            <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${isAi ? 'bg-blue-500/20' : 'bg-gray-700'}`}>
                {isAi ? <NexoraXLogo className="h-6 w-6 text-blue-400" /> : <UserIcon className="h-6 w-6 text-gray-300" />}
            </div>
            <div className={`p-4 rounded-xl max-w-2xl ${isAi ? 'bg-gray-800 rounded-tl-none' : 'bg-blue-600 rounded-tr-none'}`}>
                 {message.isLoading ? (
                     <div className="flex items-center justify-center gap-2">
                        <SpinnerIcon className="h-5 w-5 animate-spin" />
                        <span className="text-gray-400">NexoraX is thinking...</span>
                    </div>
                 ) : (
                    <>
                        {message.image && (
                            <img src={message.image} alt="User upload" className="rounded-lg mb-3 max-w-xs" />
                        )}
                        <p className="whitespace-pre-wrap text-white">{message.text}</p>
                        {message.sources && message.sources.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-gray-700">
                                <h4 className="text-xs font-semibold text-gray-400 mb-2">Sources:</h4>
                                <ul className="space-y-1">
                                    {message.sources.map((source, index) => (
                                        <li key={index}>
                                            <a
                                                href={source.uri}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-400 hover:text-blue-300 text-sm break-all"
                                            >
                                                {source.title || source.uri}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </>
                 )}
            </div>
        </div>
    );
};
