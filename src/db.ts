import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccount = JSON.parse(
  readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json', 'utf8')
);

initializeApp({
  credential: cert(serviceAccount)
});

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
