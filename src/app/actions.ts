'use server'

import { revalidatePath } from 'next/cache'
import { routeChat, type RouteChatInput } from '@/ai/flows/route-chat'

// In a real app, you would initialize and use the Firebase Admin SDK here.
// import { getFirestore } from 'firebase-admin/firestore';
// import { initializeApp, getApps, cert } from 'firebase-admin/app';

// if (!getApps().length) {
//   initializeApp({
//      credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!))
//   });
// }
// const db = getFirestore();

export async function submitFeedback(prevState: any, formData: FormData) {
  const message = formData.get('message') as string

  if (!message.trim()) {
    return { error: 'Feedback message cannot be empty.' }
  }

  try {
    console.log('Feedback submitted:', { message: message.trim() })
    // In a real app, you would save this to Firestore.
    // const uid = 'some-authenticated-user-id'; // You would get this from auth context
    // await db.collection('feedback').add({
    //   uid,
    //   message: message.trim(),
    //   ts: new Date(),
    // });
    
    revalidatePath('/feedback')
    return { success: 'Thanks for helping us improve LLM Central!' }
  } catch (error) {
    console.error('Error submitting feedback:', error)
    return { error: 'Failed to submit feedback. Please try again.' }
  }
}

export async function getModelForMessage(message: string, tier: 'Standard' | 'Reasoning'): Promise<string> {
  try {
    const input: RouteChatInput = { message, tier };
    const result = await routeChat(input);
    console.log(`Routing to ${result.model} for tier ${tier}`);
    return result.model;
  } catch (error) {
    console.error("Error routing chat:", error);
    // Fallback model in case of error
    const fallback = tier === 'Reasoning' ? 'openai/gpt-4o' : 'googleai/gemini-2.0-flash';
    console.log(`Routing failed, falling back to ${fallback}`);
    return fallback;
  }
}
