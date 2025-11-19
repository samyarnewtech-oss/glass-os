import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize the client only if the key exists, otherwise we handle it gracefully in the component
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const sendMessageToGemini = async (history: { role: 'user' | 'model', text: string }[], newMessage: string): Promise<string> => {
  if (!ai) {
    return "Error: API_KEY is missing in the environment variables.";
  }

  try {
    // We use the 'gemini-2.5-flash' model for quick, responsive chat
    const model = 'gemini-2.5-flash';
    
    const chat = ai.chats.create({
      model: model,
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "No response text generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return `Error: ${error.message || "Something went wrong."}`;
  }
};

export const enhanceSketch = async (base64Image: string): Promise<string> => {
  if (!ai) {
    throw new Error("API_KEY is missing.");
  }

  try {
    // Remove the data URL prefix to get just the base64 string
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/png',
            },
          },
          {
            text: 'Refine this sketch. Make the lines bold, clean, smooth and professional. Maintain the original composition, colors, and subject exactly, but improve the artistic quality significantly.',
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }

    throw new Error("No image data returned from Gemini.");
  } catch (error: any) {
    console.error("Gemini Image Gen Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  if (!ai) {
    throw new Error("API_KEY is missing.");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }

    throw new Error("No image generated.");
  } catch (error: any) {
    console.error("Gemini Text-to-Image Error:", error);
    throw error;
  }
};