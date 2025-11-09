export type MessageType = 'user' | 'ai';

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface Message {
    id: string;
    type: MessageType;
    text: string;
    sources?: GroundingSource[];
    image?: string;
    isLoading?: boolean;
}

export interface Project {
    id: string;
    name: string;
    messages: Message[];
}

export interface ImageFile {
    file: File;
    preview: string;
}