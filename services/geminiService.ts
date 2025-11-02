
import { GoogleGenAI, Modality } from "@google/genai";
import { fileToBase64 } from "../utils/fileUtils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateStoryFromImage = async (imageFile: File): Promise<string> => {
  const { base64, mimeType } = await fileToBase64(imageFile);

  const imagePart = {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
  
  const textPart = {
    text: "Analyze the mood and scene of this image, then write a compelling opening paragraph to a story set in this world. Be imaginative and descriptive."
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [imagePart, textPart] },
  });

  return response.text;
};


export const textToSpeech = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text: `Say expressively: ${text}` }] }],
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

  if (!base64Audio) {
    throw new Error("No audio data returned from API.");
  }
  
  return base64Audio;
};
