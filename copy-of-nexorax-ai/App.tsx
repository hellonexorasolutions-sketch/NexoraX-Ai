import React, { useState, useMemo, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { Header } from './components/Header';
import { Project, Message, ImageFile } from './types';
import { generateGroundedResponse, generateDeepResponse, analyzeImage, generateSpeech, generateProjectTitle } from './services/geminiService';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { fileToBase64 } from './utils/fileUtils';

const App: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([
        {
            id: '1',
            name: 'Chat History',
            messages: [
                {
                    id: 'welcome-1',
                    type: 'ai',
                    text: "Welcome to NexoraX AI. I'm your personal co-founder, here to help you build the next million-dollar idea. What's on your mind today?",
                },
            ],
        },
    ]);
    const [currentProjectId, setCurrentProjectId] = useState<string>('1');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    const { playAudio } = useAudioPlayer();

    const currentMessages = useMemo(() => {
        return projects.find(p => p.id === currentProjectId)?.messages || [];
    }, [projects, currentProjectId]);
    
    const currentProjectHistory = useMemo(() => {
       return projects.find(p => p.id === currentProjectId)?.messages
         .filter(m => m.type === 'user' || m.type === 'ai')
         .map(m => ({
            role: m.type === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
         })) || [];
    }, [projects, currentProjectId]);

    const addMessageToProject = useCallback((projectId: string, message: Message) => {
        setProjects(prevProjects =>
            prevProjects.map(project =>
                project.id === projectId
                    ? { ...project, messages: [...project.messages, message] }
                    : project
            )
        );
    }, []);

    const updateLastMessageInProject = useCallback((projectId: string, message: Partial<Message>) => {
        setProjects(prevProjects =>
            prevProjects.map(project => {
                if (project.id === projectId) {
                    const newMessages = [...project.messages];
                    const lastMessageIndex = newMessages.length - 1;
                    if (lastMessageIndex >= 0) {
                        newMessages[lastMessageIndex] = { ...newMessages[lastMessageIndex], ...message };
                    }
                    return { ...project, messages: newMessages };
                }
                return project;
            })
        );
    }, []);

    const addNewProject = (name: string) => {
        const newProject: Project = {
            id: crypto.randomUUID(),
            name,
            messages: [{
                id: crypto.randomUUID(),
                type: 'ai',
                text: `This is your new project: "${name}". Let's start brainstorming!`
            }]
        };
        setProjects(prev => [...prev, newProject]);
        setCurrentProjectId(newProject.id);
    };

    const handleRenameProject = useCallback((projectId: string, newName: string) => {
        if (!newName.trim()) return;
        setProjects(prevProjects =>
            prevProjects.map(project =>
                project.id === projectId ? { ...project, name: newName.trim() } : project
            )
        );
    }, []);

    const handleSendMessage = async (prompt: string, imageFile: ImageFile | null, isDeepThinking: boolean, isVoiceOutput: boolean) => {
        if (!prompt && !imageFile) return;
        
        const userMessage: Message = {
            id: crypto.randomUUID(),
            type: 'user',
            text: prompt,
            image: imageFile ? imageFile.preview : undefined,
        };
        addMessageToProject(currentProjectId, userMessage);
        const projectIdForCommandContext = currentProjectId;
        
        const updatedProjectHistory = [...currentProjectHistory, { role: 'user', parts: [{ text: prompt }] }];


        // Command parsing logic
        if (!imageFile) {
            const newProjectRegex = /^(start a new project called|save this as project:)\s+(.+)/i;
            const renameProjectRegex = /^rename project\s+(.+)\s+to\s+(.+)/i;
            const listProjectsRegex = /^list all my projects/i;
            const openProjectRegex = /^open project:\s+(.+)/i;
            const saveChatRegex = /^save this (chat|project)/i;
            
            let match;

            match = prompt.match(newProjectRegex);
            if (match) {
                const projectName = match[2].trim();
                addNewProject(projectName);
                return;
            }

            match = prompt.match(renameProjectRegex);
            if (match) {
                const oldName = match[1].trim();
                const newName = match[2].trim();
                const projectToRename = projects.find(p => p.name.toLowerCase() === oldName.toLowerCase());
                
                let responseText: string;
                if (projectToRename) {
                    setProjects(prev => prev.map(p => p.id === projectToRename.id ? { ...p, name: newName } : p));
                    responseText = `OK, I've renamed project "${oldName}" to "${newName}".`;
                } else {
                    responseText = `Sorry, I couldn't find a project named "${oldName}".`;
                }
                addMessageToProject(projectIdForCommandContext, { id: crypto.randomUUID(), type: 'ai', text: responseText });
                return;
            }

            match = prompt.match(listProjectsRegex);
            if (match) {
                const projectList = projects.map(p => `- ${p.name}`).join('\n');
                const responseText = projects.length > 0 
                    ? `Here are your projects:\n${projectList}`
                    : "You don't have any projects yet.";
                addMessageToProject(projectIdForCommandContext, { id: crypto.randomUUID(), type: 'ai', text: responseText });
                return;
            }
    
            match = prompt.match(openProjectRegex);
            if (match) {
                const projectName = match[1].trim();
                const projectToOpen = projects.find(p => p.name.toLowerCase() === projectName.toLowerCase());

                if (projectToOpen) {
                    setCurrentProjectId(projectToOpen.id);
                    const confirmationMessage: Message = { id: crypto.randomUUID(), type: 'ai', text: `OK, I've opened the project: "${projectName}".` };
                    addMessageToProject(projectToOpen.id, confirmationMessage);
                } else {
                    const errorMessage: Message = { id: crypto.randomUUID(), type: 'ai', text: `Sorry, I couldn't find a project named "${projectName}".` };
                    addMessageToProject(projectIdForCommandContext, errorMessage);
                }
                return;
            }

            match = prompt.match(saveChatRegex);
            if (match) {
                setIsLoading(true);
                try {
                    const projectToSave = projects.find(p => p.id === projectIdForCommandContext);
                    if (!projectToSave) {
                        throw new Error("Could not find the current project to save.");
                    }

                    const newName = await generateProjectTitle(updatedProjectHistory);
                    
                    const projectMessages = projects.find(p => p.id === projectIdForCommandContext)?.messages || [];

                    const newProject: Project = {
                        id: crypto.randomUUID(),
                        name: newName,
                        messages: [
                            ...projectMessages,
                            {
                                id: crypto.randomUUID(),
                                type: 'ai',
                                text: `OK, I've saved this as a new project: "${newName}".`
                            }
                        ]
                    };

                    setProjects(prev => [...prev, newProject]);
                    setCurrentProjectId(newProject.id);

                } catch (error) {
                    console.error("Error saving project:", error);
                    const errorMessageText = error instanceof Error ? error.message : "An unknown error occurred.";
                    const errorMsg: Message = { id: crypto.randomUUID(), type: 'ai', text: `Error saving project: ${errorMessageText}` };
                    addMessageToProject(projectIdForCommandContext, errorMsg);
                } finally {
                    setIsLoading(false);
                }
                return;
            }
        }
        
        // Regular message logic if no command was handled
        setIsLoading(true);

        const thinkingMessage: Message = {
            id: crypto.randomUUID(),
            type: 'ai',
            text: '',
            isLoading: true,
        };
        addMessageToProject(currentProjectId, thinkingMessage);

        try {
            let responseText = '';
            let sources = [];

            if (imageFile) {
                const base64Data = await fileToBase64(imageFile.file);
                const result = await analyzeImage(prompt, base64Data, imageFile.file.type, updatedProjectHistory);
                responseText = result.text;
            } else if (isDeepThinking) {
                const result = await generateDeepResponse(prompt, updatedProjectHistory);
                responseText = result.text;
            } else {
                const result = await generateGroundedResponse(prompt, updatedProjectHistory);
                responseText = result.text;
                sources = result.sources;
            }

            updateLastMessageInProject(currentProjectId, { text: responseText, sources, isLoading: false });

            if (isVoiceOutput && responseText) {
                const audioData = await generateSpeech(responseText);
                if (audioData) {
                    playAudio(audioData);
                }
            }
        } catch (error) {
            console.error("Error generating response:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            updateLastMessageInProject(currentProjectId, { text: `Error: ${errorMessage}`, isLoading: false });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen bg-black text-gray-200">
            <Sidebar 
                projects={projects} 
                currentProjectId={currentProjectId}
                onSelectProject={setCurrentProjectId}
                onNewProject={addNewProject}
                onRenameProject={handleRenameProject}
                isOpen={isSidebarOpen}
                setIsOpen={setSidebarOpen}
            />
            <div className="flex flex-col flex-1">
                <Header onMenuClick={() => setSidebarOpen(!isSidebarOpen)} />
                <ChatWindow 
                    messages={currentMessages} 
                    onSendMessage={handleSendMessage} 
                    isLoading={isLoading} 
                />
            </div>
        </div>
    );
};

export default App;