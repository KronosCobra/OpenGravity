import { Groq } from 'groq-sdk';
import dotenv from 'dotenv';
import * as fs from 'fs';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Función original para el chat
export async function generateAgentResponse(systemPrompt: string, history: any[], newMessage: string) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: newMessage }
  ];

  const completion = await groq.chat.completions.create({
    messages: messages as any,
    model: 'llama-3.3-70b-versatile', 
  });

  return completion.choices[0]?.message?.content || 'Sin respuesta';
}

// NUEVA FUNCIÓN: Transcribir Audio usando Whisper en Groq
export async function transcribeAudio(filePath: string) {
  const transcription = await groq.audio.transcriptions.create({
    file: fs.createReadStream(filePath),
    model: "whisper-large-v3",
    language: "es", // Le decimos que es español para mayor exactitud
    response_format: "json"
  });
  
  return transcription.text;
}
