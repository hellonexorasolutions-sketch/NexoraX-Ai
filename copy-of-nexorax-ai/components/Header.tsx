import React from 'react';

interface HeaderProps {
    onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
    return (
        <header className="flex items-center h-16 px-4 bg-black border-b border-gray-800 md:hidden">
            <button onClick={onMenuClick} className="text-gray-400 hover:text-white">
                 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
            <h1 className="text-lg font-bold text-white ml-4">NexoraX AI</h1>
        </header>
    );
};
