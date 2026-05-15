import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const geminiService = {
  getChatResponse: async (prompt: string): Promise<string> => {
    if (!apiKey) {
      return "I'm currently in offline mode (API key missing). I can help you with tractor maintenance and seasonal crop advice!";
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        systemInstruction: "You are an agricultural expert for the Namma-Yantra Share app. Your goal is to help Indian farmers with advice on machinery, crop management (specifically for Karnataka/South India), maintenance of tractors and harvesters, and fertilizer suggestions. Keep responses helpful, concise, and professional.",
        contents: prompt,
      });

      return response.text || "I couldn't process that. Feel free to ask another question about farming!";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "My AI brain is a bit tired right now. Typical maintenance tip: Always check your tractor's oil levels before a long day in the field!";
    }
  }
};
