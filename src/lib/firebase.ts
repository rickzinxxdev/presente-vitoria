import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy 
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Collection references
export const photosCollection = collection(db, "photos");
export const playlistCollection = collection(db, "playlist");

export async function savePhotoToFirestore(photo: any) {
  try {
    const photoRef = doc(photosCollection, photo.id);
    await setDoc(photoRef, photo);
  } catch (err) {
    console.error("Erro ao salvar foto no Firestore:", err);
  }
}

export async function saveSongToFirestore(song: any) {
  try {
    const songRef = doc(playlistCollection, song.id);
    await setDoc(songRef, song);
  } catch (err) {
    console.error("Erro ao salvar música no Firestore:", err);
  }
}

export async function deleteSongFromFirestore(songId: string) {
  try {
    const songRef = doc(playlistCollection, songId);
    await deleteDoc(songRef);
  } catch (err) {
    console.error("Erro ao deletar música no Firestore:", err);
  }
}
