
import { GoogleGenAI, Modality } from "@google/genai";
import type { EditedImageResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function editImageWithNanoBanana(
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<EditedImageResult> {

  const model = 'gemini-2.5-flash-image-preview';

  const imagePart = {
    inlineData: {
      data: base64ImageData,
      mimeType: mimeType,
    },
  };

  const textPart = {
    text: prompt,
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let imageUrl = '';
    let text = '';

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes = part.inlineData.data;
          imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        } else if (part.text) {
          text += part.text;
        }
      }
    }
    
    if (!imageUrl) {
        throw new Error("API response did not include an image. The model may have refused the request.");
    }

    return { imageUrl, text };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error(`Failed to edit image. ${error instanceof Error ? error.message : String(error)}`);
  }
}
