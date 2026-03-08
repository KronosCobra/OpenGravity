"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveMessage = saveMessage;
exports.getChatHistory = getChatHistory;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const fs_1 = require("fs");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const serviceAccount = JSON.parse((0, fs_1.readFileSync)(process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json', 'utf8'));
(0, app_1.initializeApp)({
    credential: (0, app_1.cert)(serviceAccount)
});
const db = (0, firestore_1.getFirestore)();
async function saveMessage(userId, role, content) {
    await db.collection('users').doc(userId).collection('messages').doc().set({
        role,
        content,
        timestamp: Date.now()
    });
}
async function getChatHistory(userId, limit = 10) {
    const snapshot = await db.collection('users')
        .doc(userId)
        .collection('messages')
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();
    const messages = [];
    snapshot.forEach(doc => messages.push(doc.data()));
    return messages.reverse();
}
//# sourceMappingURL=db.js.map