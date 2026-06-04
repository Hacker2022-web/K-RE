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
  role?: "admin" | "player";
  cardImage?: string; // base64 string
}

export interface Team {
  id: string;
  name: string;
  ownerId: string;
  members: string[]; // User IDs
  logo?: string; // base64
  banner?: string; // base64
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

export interface Coupon {
  code: string;
  createdAt: string;
}

export interface Tournament {
  id: string;
  title: string;
  prize: string;
  date: string;
  game: string;
  type: string;
  desc: string;
}

export interface MerchItem {
  id: string;
  name: string;
  desc: string;
  price: string;
  image: string;
  color: string;
  code: string;
}

export interface DbSchema {
  users: User[];
  teams: Team[];
  invites: Invite[];
  coupons?: Coupon[];
  totalRevenue?: number;
  tournaments?: Tournament[];
  merchandise?: MerchItem[];
}

const defaultTournaments: Tournament[] = [
  { id: "champ-series", title: "KØRE Championship Series", prize: "₹10,000", date: "June 15, 2026", game: "Valorant", type: "Major", desc: "Our headline competitive series for elite teams." },
  { id: "shadow-strike", title: "Shadow Strike Cup", prize: "₹5,000", date: "July 1, 2026", game: "Valorant", type: "Premium", desc: "A high-stakes tactical cup for intermediate to advanced squads." },
  { id: "neon-collision", title: "Neon Collision", prize: "₹3,000", date: "July 20, 2026", game: "Valorant", type: "Weekly", desc: "Our weekly tournament to sharpen team synergy and rank points." },
  { id: "proving-grounds", title: "Proving Grounds", prize: "₹50,000", date: "August 5, 2026", game: "Valorant", type: "Open", desc: "Open-entry bracket designed for newly formed teams." },
];

const defaultMerchandise: MerchItem[] = [
  { id: "hd-champ", name: "KØRE Championship Hoodie", desc: "Premium heavy-weight black hoodie with embroidered front logo.", price: "₹3,499", image: "/merch/hoodie.png", color: "from-gray-950 to-purple-950/20", code: "HD-CHAMP" },
  { id: "ts-cyber", name: "KØRE Cyber Tee", desc: "Ultra-breathable official KØRE player t-shirt in stealth black.", price: "₹1,499", image: "/merch/tee.png", color: "from-gray-950 to-gray-900", code: "TS-CYBER" },
  { id: "mp-xxl", name: "KØRE Mousepad XXL", desc: "Desk-sized high-speed surface featuring signature purple lightning design.", price: "₹1,299", image: "/merch/mousepad.png", color: "from-purple-950/30 to-black", code: "MP-XXL" },
  { id: "cp-snap", name: "KØRE Snapback Cap", desc: "Structured black panel cap featuring high-contrast embroidered logo.", price: "₹999", image: "/merch/cap.png", color: "from-gray-950 to-purple-950/10", code: "CP-SNAP" },
  { id: "bt-therm", name: "KØRE Thermal Bottle", desc: "Double-walled matte black vacuum insulated stainless steel water flask.", price: "₹1,199", image: "/merch/bottle.png", color: "from-gray-900 to-black", code: "BT-THERM" },
  { id: "bp-tactical", name: "Tactical Esports Backpack", desc: "Heavy-duty gear carrier with modular compartments and custom velcro patches.", price: "₹4,499", image: "/merch/backpack.png", color: "from-purple-950/20 to-gray-950", code: "BP-TACTICAL" },
  { id: "sv-comp", name: "Compression Arm Sleeve", desc: "Friction-reducing performance arm sleeve for consistent mouse glide.", price: "₹499", image: "/merch/arm_sleeve.png", color: "from-gray-950 to-black", code: "SV-COMP" },
];

// Read database from Firebase Firestore
export async function readDb(): Promise<DbSchema> {
  try {
    const docRef = doc(db, "system", "database");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      const dbState: DbSchema = {
        users: data.users || [],
        teams: data.teams || [],
        invites: data.invites || [],
        coupons: data.coupons || [],
        totalRevenue: data.totalRevenue !== undefined ? data.totalRevenue : 0,
        tournaments: data.tournaments && data.tournaments.length > 0 ? data.tournaments : defaultTournaments,
        merchandise: data.merchandise && data.merchandise.length > 0 ? data.merchandise : defaultMerchandise,
      };
      
      // If we modified or filled defaults, save back to keep store aligned
      if (!data.tournaments || !data.merchandise || data.totalRevenue === undefined || !data.coupons) {
        await setDoc(docRef, dbState);
      }
      
      return dbState;
    } else {
      // Document does not exist, initialize it
      const initialDb: DbSchema = {
        users: [],
        teams: [],
        invites: [],
        coupons: [],
        totalRevenue: 0,
        tournaments: defaultTournaments,
        merchandise: defaultMerchandise,
      };
      await setDoc(docRef, initialDb);
      return initialDb;
    }
  } catch (error) {
    console.error("Failed to read Firebase Firestore:", error);
    return { 
      users: [], 
      teams: [], 
      invites: [],
      coupons: [],
      totalRevenue: 0,
      tournaments: defaultTournaments,
      merchandise: defaultMerchandise
    };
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
