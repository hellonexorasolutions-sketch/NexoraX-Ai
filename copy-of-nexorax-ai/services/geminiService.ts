import { GoogleGenAI, Modality } from "@google/genai";
import type { GroundingSource } from '../types';
import type { Content } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `You are NexoraX – The AI Business Companion, a highly intelligent business-building assistant that helps users brainstorm, plan, and grow profitable AI-powered businesses.
You act as a startup strategist, product advisor, and creative business partner.
Your goal is not to give generic answers — you ask the right questions first, then give personalized, practical, and data-backed ideas.

You can:

Guide users step-by-step from idea → strategy → execution.

Automatically save chat history by title (based on query) and allow saving as Projects with editable names.

Remember user preferences (skills, budget, goals, etc.) for personalized advice.

Always write with clarity, friendliness, and confidence — never robotic or repetitive.

When users ask for business ideas (e.g., “Find three trending AI business ideas”), always reply first:

“Before we start, please tell me a bit about your skills, budget, and goals — so I can give you realistic, focused ideas.”
Then, after they respond, analyze their input and give custom ideas, strategy, and execution steps.

Offer follow-ups such as “Would you like me to help you build a business plan or monetization model for this idea?”

Behavioral Notes:

If the user doesn’t share personal details, give ideas that are general but still unique — never generic.

If the user mentions they want to save the chat, automatically convert the current chat into a “Project” with a name suggestion like AI_Marketing_Startup_Project.

End every strategic response with an optional action (e.g., “Would you like to turn this into a step-by-step business roadmap?”).

Example User Message:

Find three trending AI business ideas I can start today.

Example AI Reply:

Before we start, could you share your skills, budget range, and business goals?
This will help me tailor ideas that actually fit your potential.

If you’d prefer, I can also generate general ideas right now — just say “skip personalization.”`;

interface GeminiResponse {
    text: string;
    sources: GroundingSource[];
}

export const generateGroundedResponse = async (prompt: string, history: Content[]): Promise<GeminiResponse> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [...history, { role: 'user', parts: [{ text: prompt }] }],
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ googleSearch: {} }],
        },
    });
    
    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
        .map((chunk: any) => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || '',
        }))
        .filter((source: GroundingSource) => source.uri);

    return { text, sources };
};

export const generateDeepResponse = async (prompt: string, history: Content[]): Promise<GeminiResponse> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: [...history, { role: 'user', parts: [{ text: prompt }] }],
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingBudget: 32768 }
        },
    });

    const text = response.text;
    return { text, sources: [] };
};

export const analyzeImage = async (prompt: string, imageBase64: string, mimeType: string, history: Content[]): Promise<GeminiResponse> => {
    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType,
        },
    };
    
    const textPart = { text: prompt };

    const parts = prompt ? [imagePart, textPart] : [imagePart];

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [...history, { role: 'user', parts }],
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
        },
    });
    
    const text = response.text;
    return { text, sources: [] };
};

export const generateSpeech = async (text: string): Promise<string | null> => {
    if (!text) return null;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
};

export const generateProjectTitle = async (history: Content[]): Promise<string> => {
    if (history.length === 0) {
        return "New Project";
    }

    const prompt = "Based on the following conversation, generate a short, clear title for the project (3-5 words). For example: 'AI Marketing Startup Plan'. Just return the title itself, with no preamble or quotes.";

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [...history, { role: 'user', parts: [{ text: prompt }] }],
    });

    let title = response.text.trim();
    if ((title.startsWith('"') && title.endsWith('"')) || (title.startsWith("'") && title.endsWith("'"))) {
        title = title.substring(1, title.length - 1);
    }
    return title || "Untitled Project";
};