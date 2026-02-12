import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FactCheckResponse } from '../types';

// Initialize Gemini Client
// IMPORTANT: The API key must be available in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelId = "gemini-3-flash-preview";

export const checkFacts = async (text: string): Promise<FactCheckResponse> => {
  if (!text || text.trim().length < 10) {
    return { errors: [] };
  }

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      errors: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            originalText: {
              type: Type.STRING,
              description: "The exact substring from the user's text that contains the factual error.",
            },
            correction: {
              type: Type.STRING,
              description: "The corrected fact.",
            },
            explanation: {
              type: Type.STRING,
              description: "A brief explanation of why the original text is incorrect.",
            },
            sourceUrl: {
              type: Type.STRING,
              description: "The URL of the source used to verify the correction, if available via search grounding.",
            },
          },
          required: ["originalText", "correction", "explanation"],
        },
      },
    },
    required: ["errors"],
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Analyze the following text for factual accuracy. Identify any specific statements that are factually incorrect.
      
      Text to analyze:
      """
      ${text}
      """

      If you find errors, provide the exact text segment, the correction, and a brief explanation.
      Use Google Search to verify recent or specific claims.
      Only report definitive factual errors, not stylistic choices or opinions.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are a rigorous, helpful fact-checker. Your goal is to identify objective factual errors in the provided text.",
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      return { errors: [] };
    }

    try {
      const parsed = JSON.parse(jsonText) as FactCheckResponse;
      
      // If grounding chunks are present, we might want to log them or use them,
      // but for this specific schema, we asked the model to include sourceUrl in the JSON object itself if possible.
      // The model is smart enough to often map the search result to the explanation field or we can rely on its internal knowledge.
      
      return parsed;
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return { errors: [] };
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    return { errors: [] };
  }
};
