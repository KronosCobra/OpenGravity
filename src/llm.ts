import { Groq } from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAgentResponse(systemPrompt: string, history: any[], newMessage: string) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((msg) => ({ role: msg.role, content: msg.content })),
    { role: 'user', content: newMessage }
  ];

  const response = await groq.chat.completions.create({
    messages: messages as any,
    model: "llama-3.3-70b-versatile",
    temperature: 0.5,
  });

  return response.choices[0]?.message?.content || "No pude procesar la respuesta.";
}
