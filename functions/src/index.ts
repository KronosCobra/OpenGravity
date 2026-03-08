import { onRequest } from "firebase-functions/v2/https";
import { Bot, webhookCallback } from "grammy";
import { saveMessage, getChatHistory } from "./db";
import { generateAgentResponse, transcribeAudio } from "./llm";
import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

dotenv.config();

const botToken = process.env.TELEGRAM_BOT_TOKEN;
const allowedUsers = (process.env.TELEGRAM_ALLOWED_USER_IDS || '').split(',');

if (!botToken) throw new Error("Falta TELEGRAM_BOT_TOKEN");

const bot = new Bot(botToken);

bot.use(async (ctx, next) => {
  const userId = ctx.from?.id?.toString();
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
  await ctx.reply("🚀 ¡Soy Inmortal y ahora puedo escucharte! Envíame una nota de voz.");
});

// NUEVO: Escuchar notas de voz 🎙️
bot.on('message:voice', async (ctx) => {
  const userId = ctx.from.id.toString();
  
  try {
    // 1. Avisar que estamos procesando
    const statusMsg = await ctx.reply("⏳ *Escuchando y transcribiendo...*", { parse_mode: "Markdown" });

    // 2. Obtener URL de descarga desde Telegram
    const fileId = ctx.message.voice.file_id;
    const fileInfo = await ctx.api.getFile(fileId);
    const fileUrl = `https://api.telegram.org/file/bot${botToken}/${fileInfo.file_path}`;

    // 3. Descargar temporalmente en la nube de Firebase (/tmp)
    const tempFilePath = path.join(os.tmpdir(), `${fileId}.ogg`);
    const response = await fetch(fileUrl);
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(tempFilePath, Buffer.from(buffer));

    // 4. Enviar a Groq para convertir a texto
    const transcribedText = await transcribeAudio(tempFilePath);
    
    // 5. Limpiar el archivo para no saturar memoria
    fs.unlinkSync(tempFilePath);

    // 6. Mostrar el texto que entendió y proceder con la IA
    await ctx.api.editMessageText(ctx.chat.id, statusMsg.message_id, `🎙️ *Tu audio:* "${transcribedText}"`, { parse_mode: "Markdown" });

    // 7. Lógica normal de memoria e IA
    await saveMessage(userId, 'user', transcribedText);
    const history = await getChatHistory(userId);
    const reply = await generateAgentResponse(SYSTEM_PROMPT, history, transcribedText);
    await saveMessage(userId, 'assistant', reply);
    
    await ctx.reply(reply);

  } catch (error) {
    console.error(error);
    await ctx.reply("❌ Ups, hubo un error al procesar tu nota de voz.");
  }
});

// Escuchar texto normal ✍️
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
    await ctx.reply("Error en la nube al procesar texto.");
  }
});

export const opengravityBot = onRequest(
    { timeoutSeconds: 300, memory: "256MiB" },
    webhookCallback(bot, 'express') as any
);
