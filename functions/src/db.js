"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveMessage = saveMessage;
exports.getChatHistory = getChatHistory;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
// ¡Firebase en la nube se conecta automáticamente sin contraseña!
(0, app_1.initializeApp)();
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