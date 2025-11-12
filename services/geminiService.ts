
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ParsedReceiptItem } from '../types';

// NOTE: This application runs entirely in the browser using JavaScript.
// The `process.env.API_KEY` syntax is a standard method for build tools
// to insert secrets, and does not mean this is a Node.js application.
// FIX: Per coding guidelines, API_KEY is assumed to be in process.env and passed directly to the constructor.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseReceipt = async (base64Image: string, mimeType: string): Promise<ParsedReceiptItem[]> => {
  const imagePart = {
    inlineData: {
      mimeType: mimeType,
      data: base64Image,
    },
  };
  
  const textPart = {
    text: "Analyze this receipt image and extract each item and its price. Return the result as a JSON array of objects, where each object has 'item' (string) and 'price' (number) keys. Omit taxes, tips, and total amounts."
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              item: {
                type: Type.STRING,
                description: 'The name of the purchased item.',
              },
              price: {
                type: Type.NUMBER,
                description: 'The price of the item.',
              },
            },
            required: ["item", "price"],
          },
        },
      },
    });

    const jsonString = response.text.trim();
    if (!jsonString) {
        throw new Error("Received an empty response from the API.");
    }

    const parsedData = JSON.parse(jsonString);

    if (!Array.isArray(parsedData)) {
      throw new Error("API did not return a valid array.");
    }
    
    // Validate structure
    return parsedData.filter(
        (item: any): item is ParsedReceiptItem => 
        typeof item === 'object' &&
        item !== null &&
        'item' in item && typeof item.item === 'string' &&
        'price' in item && typeof item.price === 'number'
    );
  } catch (error) {
    console.error("Error parsing receipt with Gemini:", error);
    throw new Error("Failed to communicate with the AI service or parse its response.");
  }
};
