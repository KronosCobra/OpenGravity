"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAgentResponse = generateAgentResponse;
const groq_sdk_1 = require("groq-sdk");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const groq = new groq_sdk_1.Groq({ apiKey: process.env.GROQ_API_KEY });
async function generateAgentResponse(systemPrompt, history, newMessage) {
    const messages = [
        { role: 'system', content: systemPrompt },
        ...history.map((msg) => ({ role: msg.role, content: msg.content })),
        { role: 'user', content: newMessage }
    ];
    const response = await groq.chat.completions.create({
        messages: messages,
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
    });
    return response.choices[0]?.message?.content || "No pude procesar la respuesta.";
}
//# sourceMappingURL=llm.js.map