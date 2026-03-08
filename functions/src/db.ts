import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// ¡Firebase en la nube se conecta automáticamente sin contraseña!
initializeApp();

const db = getFirestore();

export async function saveMessage(userId: string, role: 'system' | 'user' | 'assistant', content: string) {
  await db.collection('users').doc(userId).collection('messages').doc().set({
    role,
    content,
    timestamp: Date.now()
  });
}

export async function getChatHistory(userId: string, limit: number = 10) {
  const snapshot = await db.collection('users')
    .doc(userId)
    .collection('messages')
    .orderBy('timestamp', 'desc')
    .limit(limit)
    .get();

  const messages: any[] = [];
  snapshot.forEach(doc => messages.push(doc.data()));
  return messages.reverse();
}
