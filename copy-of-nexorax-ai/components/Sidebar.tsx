import React, { useState } from 'react';
import type { Project } from '../types';
import { FolderIcon } from './icons/FolderIcon';
import { NexoraXLogo } from './icons/NexoraXLogo';
import { EditIcon } from './icons/EditIcon';

interface SidebarProps {
    projects: Project[];
    currentProjectId: string;
    onSelectProject: (id: string) => void;
    onNewProject: (name: string) => void;
    onRenameProject: (id: string, newName: string) => void;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ projects, currentProjectId, onSelectProject, onNewProject, onRenameProject, isOpen, setIsOpen }) => {
    const [newProjectName, setNewProjectName] = useState('');
    const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');

    const handleNewProject = () => {
        if (newProjectName.trim()) {
            onNewProject(newProjectName.trim());
            setNewProjectName('');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleNewProject();
        }
    };

    const handleStartEditing = (project: Project) => {
        setEditingProjectId(project.id);
        setEditingName(project.name);
    };

    const handleCancelEditing = () => {
        setEditingProjectId(null);
        setEditingName('');
    };

    const handleSaveEditing = () => {
        if (editingProjectId && editingName.trim()) {
            onRenameProject(editingProjectId, editingName.trim());
        }
        handleCancelEditing();
    };
    
    const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSaveEditing();
        } else if (e.key === 'Escape') {
            handleCancelEditing();
        }
    };


    return (
        <>
            <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-black/95 backdrop-blur-sm transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex flex-col border-r border-gray-800 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between h-16 px-4 border-b border-gray-800">
                    <div className="flex items-center gap-2">
                         <NexoraXLogo className="h-8 w-8 text-blue-400" />
                        <h1 className="text-xl font-bold text-white">NexoraX AI</h1>
                    </div>
                </div>
                <div className="flex flex-col p-2 space-y-1">
                    <input
                        type="text"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="New project..."
                        className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                     <button
                        onClick={handleNewProject}
                        className="w-full bg-blue-600 text-white rounded-md px-3 py-2 text-sm font-semibold hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        Create Project
                    </button>
                </div>
                <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
                    {projects.map(project => (
                        <div
                            key={project.id}
                             className={`group w-full flex items-center justify-between rounded-md text-sm font-medium transition-colors ${
                                currentProjectId === project.id && editingProjectId !== project.id
                                    ? 'bg-blue-500/20 text-blue-300'
                                    : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
                            }`}
                        >
                            {editingProjectId === project.id ? (
                                <input
                                    type="text"
                                    value={editingName}
                                    onChange={(e) => setEditingName(e.target.value)}
                                    onKeyDown={handleEditKeyDown}
                                    onBlur={handleSaveEditing}
                                    className="w-full bg-gray-700 border border-gray-600 rounded-md mx-2 my-1 px-2 py-1 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    autoFocus
                                />
                            ) : (
                                <>
                                    <button
                                        onClick={() => {
                                            onSelectProject(project.id);
                                            setIsOpen(false);
                                        }}
                                        className="flex-1 flex items-center gap-3 text-left px-3 py-2"
                                    >
                                        <FolderIcon className="h-5 w-5 flex-shrink-0" />
                                        <span className="truncate">{project.name}</span>
                                    </button>
                                    <button 
                                        onClick={() => handleStartEditing(project)} 
                                        title="Rename project"
                                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-gray-500 hover:text-white transition-opacity mr-2 p-1"
                                    >
                                        <EditIcon className="h-4 w-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    ))}
                </nav>
            </div>
            {isOpen && <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setIsOpen(false)}></div>}
        </>
    );
};