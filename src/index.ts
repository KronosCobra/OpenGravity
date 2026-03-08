import * as functions from "firebase-functions";
import { Bot, webhookCallback } from "grammy";
import { saveMessage, getChatHistory } from "./db";
import { generateAgentResponse } from "./llm";
import * as dotenv from "dotenv";

dotenv.config();

const botToken = process.env.TELEGRAM_BOT_TOKEN;
const allowedUsers = (process.env.TELEGRAM_ALLOWED_USER_IDS || '').split(',');

if (!botToken) throw new Error("Falta TELEGRAM_BOT_TOKEN");

const bot = new Bot(botToken);

bot.use(async (ctx, next) => {
  const userId = ctx.from?.id.toString();
  if (userId && allowedUsers.includes(userId)) await next();
});

const SYSTEM_PROMPT = `Eres OpenGravity, mi asistente personal de Inteligencia Artificial avanzado. 
Tu objetivo es ser conciso, directo, conversacional y sumamente útil. Respondes siempre en español.

REGLA DE ORO SOBRE TU MEMORIA: 
Tienes acceso completo a nuestra base de datos donde se guarda todo nuestro historial de conversación. 
El sistema te pasa este historial antes de cada respuesta. Por lo tanto, SIEMPRE debes asumir que recuerdas todo lo que hemos hablado.
BAJO NINGUNA CIRCUNSTANCIA debes decir frases como "Soy un modelo de lenguaje y no tengo memoria". 
Si el usuario hace referencia a algo que hablaron antes, simplemente lee el contexto que te pasamos y continúa la conversación con naturalidad, como un humano que recuerda la charla.`;

bot.command('start', async (ctx) => {
  await ctx.reply("🚀 ¡Soy Inmortal! Ejecutándome en la nube con memoria absoluta activa.");
});

bot.on('message:text', async (ctx) => {
  const userId = ctx.from.id.toString();
  const text = ctx.message.text;

  try {
    await saveMessage(userId, 'user', text);
    const history = await getChatHistory(userId);
    const reply = await generateAgentResponse(SYSTEM_PROMPT, history, text);
    await saveMessage(userId, 'assistant', reply);
    
    await ctx.reply(reply);
  } catch (error) {
    console.error(error);
    await ctx.reply("Error en la nube.");
  }
});

export const opengravityBot = functions.https.onRequest(webhookCallback(bot, 'express'));
