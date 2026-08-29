import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeFirestore,
  getFirestore,
  doc,
  getDoc,
  setDoc,
  getDocs,
  collection,
  deleteDoc,
  Firestore,
} from "firebase/firestore";
import fs from "fs";
import path from "path";

// Read Firebase config
let firebaseConfig: any = {
  projectId: "climbing-apogee-x4dh4",
  appId: "1:629252222530:web:8b8650e7ea84b9c95f87db",
  apiKey: "AIzaSyDf9FzA4USKiN1a8s2HYcxJAVeA-aBb4u0",
  authDomain: "climbing-apogee-x4dh4.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-inkpages-51d9d4fc-b7f4-4a23-98a3-8ebe474b7661",
  storageBucket: "climbing-apogee-x4dh4.firebasestorage.app",
  messagingSenderId: "629252222530",
};

try {
  const cfgPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(cfgPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
  }
} catch (e) {
  console.warn("Could not read firebase-applet-config.json, using defaults:", e);
}

let dbInstance: Firestore | null = null;

export function getFirestoreDB(): Firestore {
  if (dbInstance) return dbInstance;
  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  const databaseId = firebaseConfig.firestoreDatabaseId || "(default)";
  dbInstance = getFirestore(app, databaseId);
  return dbInstance;
}

/**
 * Save a single document to a collection in Firestore
 */
export async function saveDocument(collectionName: string, docId: string, data: any) {
  try {
    const firestore = getFirestoreDB();
    const cleanDocId = String(docId).replace(/\//g, "_");
    const docRef = doc(firestore, collectionName, cleanDocId);
    // Sanitize undefined fields which Firestore dislikes
    const sanitized = JSON.parse(JSON.stringify(data));
    await setDoc(docRef, sanitized, { merge: true });
    console.log(`[Firestore] Successfully saved document: ${collectionName}/${cleanDocId}`);
  } catch (err) {
    console.error(`[Firestore] Failed to save document [${collectionName}/${docId}]:`, err);
  }
}

/**
 * Delete a single document from a collection in Firestore
 */
export async function deleteDocument(collectionName: string, docId: string) {
  try {
    const firestore = getFirestoreDB();
    const cleanDocId = String(docId).replace(/\//g, "_");
    const docRef = doc(firestore, collectionName, cleanDocId);
    await deleteDoc(docRef);
    console.log(`[Firestore] Successfully deleted document: ${collectionName}/${cleanDocId}`);
  } catch (err) {
    console.error(`[Firestore] Failed to delete document [${collectionName}/${docId}]:`, err);
  }
}

/**
 * Fetch all documents in a collection from Firestore
 */
export async function fetchCollection(collectionName: string): Promise<any[]> {
  try {
    const firestore = getFirestoreDB();
    const colRef = collection(firestore, collectionName);
    const snapshot = await getDocs(colRef);
    const items: any[] = [];
    snapshot.forEach((d) => {
      const data = d.data();
      if (data.chunks && Array.isArray(data.chunks) && !data.base64) {
        data.base64 = data.chunks.join("");
      }
      items.push(data);
    });
    console.log(`[Firestore] Fetched ${items.length} documents from ${collectionName}`);
    return items;
  } catch (err) {
    console.error(`[Firestore] Failed to fetch collection [${collectionName}]:`, err);
    return [];
  }
}

/**
 * Fetch a single document from Firestore
 */
export async function fetchDocument(collectionName: string, docId: string): Promise<any | null> {
  try {
    const firestore = getFirestoreDB();
    const cleanDocId = String(docId).replace(/\//g, "_");
    const docRef = doc(firestore, collectionName, cleanDocId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data.chunks && Array.isArray(data.chunks) && !data.base64) {
        data.base64 = data.chunks.join("");
      }
      return data;
    }
    return null;
  } catch (err) {
    console.error(`[Firestore] Failed to fetch document [${collectionName}/${docId}]:`, err);
    return null;
  }
}
