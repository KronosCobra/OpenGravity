"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.opengravityBot = void 0;
const functions = __importStar(require("firebase-functions"));
const grammy_1 = require("grammy");
const db_1 = require("./db");
const llm_1 = require("./llm");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const botToken = process.env.TELEGRAM_BOT_TOKEN;
const allowedUsers = (process.env.TELEGRAM_ALLOWED_USER_IDS || '').split(',');
if (!botToken)
    throw new Error("Falta TELEGRAM_BOT_TOKEN");
const bot = new grammy_1.Bot(botToken);
bot.use(async (ctx, next) => {
    const userId = ctx.from?.id.toString();
    if (userId && allowedUsers.includes(userId))
        await next();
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
        await (0, db_1.saveMessage)(userId, 'user', text);
        const history = await (0, db_1.getChatHistory)(userId);
        const reply = await (0, llm_1.generateAgentResponse)(SYSTEM_PROMPT, history, text);
        await (0, db_1.saveMessage)(userId, 'assistant', reply);
        await ctx.reply(reply);
    }
    catch (error) {
        console.error(error);
        await ctx.reply("Error en la nube.");
    }
});
exports.opengravityBot = functions.https.onRequest((0, grammy_1.webhookCallback)(bot, 'express'));
//# sourceMappingURL=index.js.map