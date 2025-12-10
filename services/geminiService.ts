
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BIZGENIE_SYSTEM_PROMPT, CHATBOT_SYSTEM_PROMPT, INVOICE_GEN_SYSTEM_PROMPT } from "../constants";

// Resolve API key in both Vite (frontend) and Node contexts
const getApiKey = () => {
  if (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_KEY) {
    return ((import.meta as any).env?.VITE_API_KEY as string);
  }
  // SSR / tests fallback
  if (typeof process !== 'undefined' && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  return null;
};

export const isAiConfigured = () => {
  return Boolean(getApiKey());
};

// Initialize Gemini
const createAIClient = () => {
    try {
        const apiKey = getApiKey();
        if (!apiKey) {
            console.warn("API_KEY/VITE_API_KEY is missing from environment.");
            return null;
        }
        return new GoogleGenAI({ apiKey });
    } catch (error) {
        console.error("Failed to initialize GoogleGenAI", error);
        return null;
    }
};

const ai = createAIClient();

// Helper to clean Markdown code blocks from JSON string
const cleanJson = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const generateResponse = async (
  prompt: string, 
  base64Image?: string, 
  mimeType: string = "image/jpeg",
  schema?: Schema
) => {
  if (!ai) {
    throw new Error("API Key not configured");
  }

  const modelId = "gemini-2.5-flash"; // Using Flash for JSON tasks as per prompt guide

  const parts: any[] = [{ text: prompt }];
  if (base64Image) {
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64Image,
      },
    });
  }

  const config: any = {
    systemInstruction: BIZGENIE_SYSTEM_PROMPT,
    responseMimeType: "application/json",
  };

  if (schema) {
      config.responseSchema = schema;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: config,
    });
    
    if (!response.text) return null;
    return JSON.parse(cleanJson(response.text));
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateInvoiceDraft = async (prompt: string) => {
  if (!ai) throw new Error("API Key not configured");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [{ text: prompt }] },
      config: {
        systemInstruction: INVOICE_GEN_SYSTEM_PROMPT,
        responseMimeType: "application/json"
      }
    });
    
    if (!response.text) return null;
    return JSON.parse(cleanJson(response.text));
  } catch (error) {
    console.error("Gemini Invoice Gen Error:", error);
    throw error;
  }
};

export const createChatSession = () => {
  if (!ai) return null;
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: CHATBOT_SYSTEM_PROMPT,
    },
  });
};


