import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection, 
  doc, 
  setDoc, 
  deleteDoc 
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);

let firestoreInstance;
try {
  firestoreInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  }, firebaseConfig.firestoreDatabaseId);
} catch (e) {
  firestoreInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = firestoreInstance;

// Collection references
export const photosCollection = collection(db, "photos");
export const playlistCollection = collection(db, "playlist");
export const datesCollection = collection(db, "dates");

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const message = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: message,
    authInfo: {
      userId: null,
      email: null,
    },
    operationType,
    path
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

export async function savePhotoToFirestore(photo: any): Promise<boolean> {
  try {
    const photoRef = doc(photosCollection, photo.id);
    await setDoc(photoRef, photo);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `photos/${photo.id}`);
    return false;
  }
}

export async function saveSongToFirestore(song: any) {
  try {
    const songRef = doc(playlistCollection, song.id);
    await setDoc(songRef, song);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `playlist/${song.id}`);
  }
}

export async function saveDateItemToFirestore(dateItem: any) {
  try {
    const dateRef = doc(datesCollection, dateItem.id);
    await setDoc(dateRef, dateItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `dates/${dateItem.id}`);
  }
}

export async function deleteSongFromFirestore(songId: string) {
  try {
    const songRef = doc(playlistCollection, songId);
    await deleteDoc(songRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `playlist/${songId}`);
  }
}

export async function deletePhotoFromFirestore(photoId: string) {
  try {
    const photoRef = doc(photosCollection, photoId);
    await deleteDoc(photoRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `photos/${photoId}`);
  }
}

export async function deleteDateItemFromFirestore(dateId: string) {
  try {
    const dateRef = doc(datesCollection, dateId);
    await deleteDoc(dateRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `dates/${dateId}`);
  }
}
