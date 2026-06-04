import crypto from "crypto";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB3tlqsjXNRxVDBlZjPXKoAlHQyYdeURgo",
  authDomain: "kore-9e1cd.firebaseapp.com",
  projectId: "kore-9e1cd",
  storageBucket: "kore-9e1cd.firebasestorage.app",
  messagingSenderId: "970530197211",
  appId: "1:970530197211:web:ed2224d5e8279f327046fe",
  measurementId: "G-XDTVHMEX91"
};

// Initialize Firebase safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export interface GameInfo {
  gameTag: string;
  favoriteClass: string;
  mainAgent: string;
  platform: string;
  bio: string;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  username: string;
  phoneNumber?: string;
  isOnboarded: boolean;
  discordJoined: boolean;
  instagramFollowed: boolean;
  gameInfo?: GameInfo;
  teamId?: string | null;
  registeredEvents?: string[];
  otp?: string;
  otpExpires?: number;
}

export interface Team {
  id: string;
  name: string;
  ownerId: string;
  members: string[]; // User IDs
}

export interface Invite {
  id: string;
  teamId: string;
  teamName: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

export interface DbSchema {
  users: User[];
  teams: Team[];
  invites: Invite[];
}

// Read database from Firebase Firestore
export async function readDb(): Promise<DbSchema> {
  try {
    const docRef = doc(db, "system", "database");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        users: data.users || [],
        teams: data.teams || [],
        invites: data.invites || [],
      };
    } else {
      // Document does not exist, initialize it
      const initialDb: DbSchema = {
        users: [],
        teams: [],
        invites: [],
      };
      await setDoc(docRef, initialDb);
      return initialDb;
    }
  } catch (error) {
    console.error("Failed to read Firebase Firestore:", error);
    return { users: [], teams: [], invites: [] };
  }
}

// Write database to Firebase Firestore
export async function writeDb(dbState: DbSchema): Promise<void> {
  try {
    const docRef = doc(db, "system", "database");
    await setDoc(docRef, dbState);
  } catch (error) {
    console.error("Failed to write to Firebase Firestore:", error);
  }
}

// Hashing Password using native Node.js crypto
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHmac("sha256", salt).update(password).digest("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash) return false;
    const computedHash = crypto.createHmac("sha256", salt).update(password).digest("hex");
    return hash === computedHash;
  } catch (e) {
    return false;
  }
}
