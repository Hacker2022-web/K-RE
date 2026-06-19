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

export interface UserBadge {
  name: string;
  icon: string;
  tooltip: string;
  theme: string;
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
  youtubeSubscribed?: boolean;
  gameInfo?: GameInfo;
  teamId?: string | null;
  registeredEvents?: string[];
  otp?: string;
  otpExpires?: number;
  role?: "admin" | "player" | "management" | "princess";
  cardImage?: string; // base64 string
  badges?: UserBadge[];
}

export interface Team {
  id: string;
  name: string;
  ownerId: string;
  members: string[]; // User IDs
  logo?: string; // base64
  banner?: string; // base64
  managerId?: string | null;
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
  maxUses?: number;
  usesCount?: number;
}

export interface BracketMatch {
  id: string;          // e.g. "QF-1", "SF-1", "F-1"
  round: "Quarter-Final" | "Semi-Final" | "Final";
  team1: string;       // team name (pulled from registered teams or manual)
  team2: string;
  winner?: string;     // set when admin marks result
  score1?: string;     // optional score
  score2?: string;
  scheduledAt?: string; // ISO date-time string for match scheduling
}

export interface BracketData {
  rounds: string[];           // ["Quarter-Final", "Semi-Final", "Final"]
  matches: BracketMatch[];
  teamCount: number;          // 4 or 8
}

export interface Tournament {
  id: string;
  title: string;
  prize: string;
  date: string;
  game: string;
  type: string;
  desc: string;
  price?: number;
  bracket?: BracketData;
}

export interface MerchItem {
  id: string;
  name: string;
  desc: string;
  price: string;
  image: string;
  color: string;
  code: string;
  category?: string;
}

export interface Message {
  id: string;
  teamId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  portfolio?: string;
  role?: string;
  createdAt: string;
}

export interface PookieSettings {
  heartsRain: boolean;
  pinkThemeLock: boolean;
  pookieAudio: boolean;
  sakuraRain: boolean;
  scanlines: boolean;
  glitchMode: boolean;
  soundboard: boolean;
  cursorTrail: boolean;
}

export interface Broadcast {
  id: string;
  text: string;
  active: boolean;
  createdAt: string;
}

export interface InstagramPost {
  id: string;
  caption: string;
  imageUrl: string;
  link: string;
  createdAt: string;
  status: "posted" | "scheduled";
}

export interface DbSchema {
  users: User[];
  teams: Team[];
  invites: Invite[];
  coupons?: Coupon[];
  totalRevenue?: number;
  tournaments?: Tournament[];
  merchandise?: MerchItem[];
  messages?: Message[];
  enquiries?: Enquiry[];
  pookieSettings?: PookieSettings;
  broadcasts?: Broadcast[];
  instagramPosts?: InstagramPost[];
}

const defaultTournaments: Tournament[] = [
  { id: "champ-series", title: "KØRE Championship Series", prize: "₹10,000", date: "June 15, 2026", game: "Valorant", type: "Major", desc: "Our headline competitive series for elite teams." },
  { id: "shadow-strike", title: "Shadow Strike Cup", prize: "₹5,000", date: "July 1, 2026", game: "Valorant", type: "Premium", desc: "A high-stakes tactical cup for intermediate to advanced squads." },
  { id: "neon-collision", title: "Neon Collision", prize: "₹3,000", date: "July 20, 2026", game: "Valorant", type: "Weekly", desc: "Our weekly tournament to sharpen team synergy and rank points." },
  { id: "proving-grounds", title: "Proving Grounds", prize: "₹50,000", date: "August 5, 2026", game: "Valorant", type: "Open", desc: "Open-entry bracket designed for newly formed teams." },
];

const defaultMerchandise: MerchItem[] = [
  // T-Shirts
  { id: "ts-classic", name: "Classic Logo Black T-Shirt", desc: "Classic KØRE t-shirt in comfortable pre-shrunk cotton.", price: "₹1,499", image: "/merch/ts_classic.png", color: "from-gray-950 to-purple-950/20", code: "TS-CLASSIC", category: "T-Shirts" },
  { id: "ts-back", name: "Back Print Purple Impact T-Shirt", desc: "Stealth black tee featuring neon purple KØRE insignia back-print.", price: "₹1,699", image: "/merch/ts_back.png", color: "from-purple-950/20 to-black", code: "TS-BACK", category: "T-Shirts" },
  { id: "ts-brush", name: "Brush Stroke White T-Shirt", desc: "Clean white streetwear tee with distressed brush stroke branding.", price: "₹1,499", image: "/merch/ts_brush.png", color: "from-gray-900 to-gray-950", code: "TS-BRUSH", category: "T-Shirts" },
  { id: "ts-lightning", name: "Lightning All Over T-Shirt", desc: "High-contrast t-shirt featuring signature purple electrical storm motifs.", price: "₹1,899", image: "/merch/ts_lightning.png", color: "from-purple-900/30 to-black", code: "TS-LIGHTNING", category: "T-Shirts" },
  { id: "ts-acid", name: "Acid Wash Grey T-Shirt", desc: "Relaxed fit vintage acid washed cotton tee with clean branding.", price: "₹1,799", image: "/merch/ts_classic.png", color: "from-zinc-900 to-black", code: "TS-ACID", category: "T-Shirts" },
  { id: "ts-oversized", name: "Oversized Sand T-Shirt", desc: "Street-inspired heavy drop-shoulder tee in curated sand colorway.", price: "₹1,699", image: "/merch/ts_classic.png", color: "from-amber-950/10 to-black", code: "TS-OVERSIZED", category: "T-Shirts" },
  { id: "ts-gamer", name: "Red Gamer Edit T-Shirt", desc: "Stealth black player jersey featuring crimson highlights and graphic print.", price: "₹1,899", image: "/merch/ts_classic.png", color: "from-red-950/20 to-black", code: "TS-GAMER", category: "T-Shirts" },
  { id: "ts-anime", name: "Anime Edit White T-Shirt", desc: "Premium white tee featuring hand-drawn anime graphic styling.", price: "₹1,899", image: "/merch/ts_brush.png", color: "from-indigo-950/10 to-black", code: "TS-ANIME", category: "T-Shirts" },

  // Hoodies
  { id: "hd-classic", name: "Classic Logo Black Hoodie", desc: "Heavyweight drop-shoulder fleece hoodie with embroidered chest logo.", price: "₹3,499", image: "/merch/hd_classic.png", color: "from-gray-950 to-purple-950/20", code: "HD-CLASSIC", category: "Hoodies" },
  { id: "hd-back", name: "Back Print Purple Hoodie", desc: "Signature black hoodie featuring large purple core design on the back.", price: "₹3,699", image: "/merch/hd_back.png", color: "from-purple-950/20 to-black", code: "HD-BACK", category: "Hoodies" },
  { id: "hd-lightning", name: "Lightning All Over Hoodie", desc: "All-over sublimation print hoodie featuring signature lightning storms.", price: "₹3,899", image: "/merch/hd_back.png", color: "from-purple-900/30 to-black", code: "HD-LIGHTNING", category: "Hoodies" },
  { id: "hd-minimal", name: "Minimal Black Hoodie", desc: "Ultra-clean, stealth black hoodie with tonal embossed brand signature.", price: "₹3,299", image: "/merch/hd_classic.png", color: "from-gray-900 to-black", code: "HD-MINIMAL", category: "Hoodies" },
  { id: "hd-gamer", name: "Gamer Edit Black Hoodie", desc: "Special edition esports tournament hoodie with athletic details.", price: "₹3,999", image: "/merch/hd_classic.png", color: "from-purple-950/30 to-zinc-950", code: "HD-GAMER", category: "Hoodies" },
  { id: "hd-clean", name: "Clean Logo White Hoodie", desc: "Premium warm white cotton-fleece hoodie with high-density logo print.", price: "₹3,499", image: "/merch/hd_classic.png", color: "from-zinc-900 to-black", code: "HD-CLEAN", category: "Hoodies" },

  // Jackets
  { id: "jk-bomber", name: "Stealth Bomber Jacket", desc: "Water-resistant matte black shell jacket with tactical modular pocket structures.", price: "₹4,999", image: "/merch/jk_bomber.png", color: "from-zinc-900 to-purple-950/10", code: "JK-BOMBER", category: "Jackets" },
  { id: "jk-varsity", name: "Varsity Black & Purple Jacket", desc: "Retro-modern collegiate varsity jacket with wool blend and leather details.", price: "₹4,499", image: "/merch/jk_bomber.png", color: "from-purple-950/20 to-black", code: "JK-VARSITY", category: "Jackets" },
  { id: "jk-tech", name: "Tactical Techwear Jacket", desc: "Modular utility cargo windbreaker featuring multiple strap hooks and adjustments.", price: "₹5,999", image: "/merch/jk_bomber.png", color: "from-gray-900 to-black", code: "JK-TECH", category: "Jackets" },

  // Caps & Beanies
  { id: "cp-snapback", name: "Snapback Cap Black/Purple", desc: "Classic high-crown structured cap with purple contrast visor detailing.", price: "₹999", image: "/merch/cp_snapback.png", color: "from-gray-950 to-purple-950/10", code: "CP-SNAPBACK", category: "Caps & Beanies" },
  { id: "cp-dad", name: "Stealth Dad Cap Black", desc: "Unstructured low-profile cotton baseball cap with embroidered logo.", price: "₹899", image: "/merch/cp_snapback.png", color: "from-gray-900 to-black", code: "CP-DAD", category: "Caps & Beanies" },
  { id: "cp-beanie", name: "Stealth Knit Beanie Black", desc: "Double-layer ribbed knit beanie for warmth and comfort on stage.", price: "₹799", image: "/merch/cp_snapback.png", color: "from-zinc-900 to-black", code: "CP-BEANIE", category: "Caps & Beanies" },

  // Accessories
  { id: "ac-wristbands", name: "Quoted Silicone Wristbands", desc: "Dual pack of high-grade silicone bands embossed with KØRE design mottos.", price: "₹299", image: "/merch/arm_sleeve.png", color: "from-purple-950/20 to-gray-950", code: "AC-WRISTBANDS", category: "Accessories" },
  { id: "ac-keychain", name: "Chrono Metal Keychain", desc: "Die-cast metallic keychain featuring our embossed signature core motif.", price: "₹499", image: "/merch/bottle.png", color: "from-zinc-900 to-black", code: "AC-KEYCHAIN", category: "Accessories" },
  { id: "ac-stickers", name: "Cyber Sticker Pack", desc: "Set of 6 weather-proof holographic decals for laptops, consoles, and gear.", price: "₹249", image: "/merch/arm_sleeve.png", color: "from-purple-900/10 to-black", code: "AC-STICKERS", category: "Accessories" },
  { id: "ac-deskmat", name: "Lightning Deskmat XXL", desc: "Desk-sized high-speed surface featuring signature purple lightning design.", price: "₹1,499", image: "/merch/mousepad.png", color: "from-purple-950/30 to-black", code: "AC-DESKMAT", category: "Accessories" },
  { id: "ac-box", name: "Limited Edition Collector Box", desc: "Exclusive collector box containing curated premium apparel, keychain, and stickers.", price: "₹9,999", image: "/merch/backpack.png", color: "from-purple-950/40 to-black", code: "AC-BOX", category: "Accessories" }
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
        messages: data.messages || [],
        enquiries: data.enquiries || [],
        pookieSettings: {
          heartsRain: false,
          pinkThemeLock: false,
          pookieAudio: false,
          sakuraRain: false,
          scanlines: false,
          glitchMode: false,
          soundboard: false,
          cursorTrail: false,
          ...(data.pookieSettings || {})
        },
        broadcasts: data.broadcasts || [],
        instagramPosts: data.instagramPosts || [],
      };
      
      // If we modified or filled defaults, or have old database records, force-migrate Firestore
      const hasOldMerch = data.merchandise && data.merchandise.some((m: any) => m.id === "hd-champ" || m.id === "ts-cyber" || m.image.includes("/merch/tee.png"));
      const isOutdatedMerch = data.merchandise && data.merchandise.length < defaultMerchandise.length;
      const isMissingCategory = data.merchandise && data.merchandise.some((m: any) => !m.category);
      if (
        hasOldMerch || 
        isOutdatedMerch || 
        isMissingCategory || 
        !data.tournaments || 
        !data.merchandise || 
        data.totalRevenue === undefined || 
        !data.coupons || 
        !data.messages || 
        !data.enquiries ||
        !data.pookieSettings ||
        !data.broadcasts ||
        !data.instagramPosts
      ) {
        dbState.merchandise = defaultMerchandise;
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
        messages: [],
        enquiries: [],
        pookieSettings: { heartsRain: false, pinkThemeLock: false, pookieAudio: false, sakuraRain: false, scanlines: false, glitchMode: false, soundboard: false, cursorTrail: false },
        broadcasts: [],
        instagramPosts: [],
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
      merchandise: defaultMerchandise,
      messages: [],
      enquiries: [],
      pookieSettings: { heartsRain: false, pinkThemeLock: false, pookieAudio: false, sakuraRain: false, scanlines: false, glitchMode: false, soundboard: false, cursorTrail: false },
      broadcasts: [],
      instagramPosts: []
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
