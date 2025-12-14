import { GoogleGenAI, Type } from "@google/genai";
import { Question, Difficulty } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateQuizQuestions = async (topic: string, count: number = 5, difficulty?: string): Promise<Omit<Question, 'id'>[]> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Cannot generate questions.");
  }

  const model = 'gemini-2.5-flash';
  
  let difficultyPrompt = "varied difficulty levels (Easy, Medium, Hard)";
  if (difficulty && difficulty !== 'Mixed') {
      difficultyPrompt = `a difficulty level of "${difficulty}"`;
  }

  const prompt = `Generate ${count} multiple-choice quiz questions about "${topic}". 
  The questions should have ${difficultyPrompt}.
  Provide 4 options for each question and specify the correct answer exactly as written in the options.
  The subject field should be "${topic}".
  For each question, assign a difficulty: "Easy", "Medium", or "Hard".`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] }
            },
            required: ["subject", "text", "options", "correctAnswer", "difficulty"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as Omit<Question, 'id'>[];
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};
