"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { useCyberTheme } from "@/lib/CyberThemeContext";
import { useCyberAudio } from "@/lib/CyberAudioContext";
import Navbar from "@/components/Navbar";
import { usePookie } from "@/lib/PookieContext";
import ParticleField from "@/components/ParticleField";

// Types
interface Player {
  id: string;
  username: string;
  isOnboarded: boolean;
  gameInfo?: {
    gameTag: string;
    favoriteClass: string;
    mainAgent: string;
    platform: string;
    bio: string;
  };
  teamId?: string | null;
  role?: string;
  cardImage?: string;
  badges?: { name: string; icon: string; tooltip: string; theme: string }[];
}

interface Team {
  id: string;
  name: string;
  ownerId: string;
  members: string[];
  logo?: string;
  banner?: string;
}

interface RosterMember {
  id: string;
  username: string;
  gameInfo?: {
    gameTag: string;
    favoriteClass: string;
    mainAgent: string;
    platform: string;
    bio: string;
  };
  cardImage?: string;
}

interface Invite {
  id: string;
  teamId: string;
  teamName: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
  receiverUsername?: string;
}

const agentsByClass: Record<string, string[]> = {
  Duelist: ["Jett", "Reyna", "Raze", "Phoenix", "Neon", "Yoru", "Iso"],
  Initiator: ["Sova", "Breach", "Skye", "Gekko", "Fade", "KAY/O"],
  Controller: ["Omen", "Viper", "Brimstone", "Clove", "Astra", "Harbor"],
  Sentinel: ["Sage", "Cypher", "Killjoy", "Chamber", "Deadlock", "Vyse"],
  Flex: [
    "Jett", "Reyna", "Raze", "Phoenix", "Neon", "Yoru", "Iso",
    "Sova", "Breach", "Skye", "Gekko", "Fade", "KAY/O",
    "Omen", "Viper", "Brimstone", "Clove", "Astra", "Harbor",
    "Sage", "Cypher", "Killjoy", "Chamber", "Deadlock", "Vyse"
  ],
};

const agentData: Record<string, { name: string; portrait: string; icon: string }> = {
  Jett: {
    name: "Jett",
    portrait: "https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png"
  },
  Reyna: {
    name: "Reyna",
    portrait: "https://media.valorant-api.com/agents/a3bfb853-43b2-7238-a4f1-ad90e9e46bcc/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/a3bfb853-43b2-7238-a4f1-ad90e9e46bcc/displayicon.png"
  },
  Raze: {
    name: "Raze",
    portrait: "https://media.valorant-api.com/agents/f94c3b30-42be-e959-889c-5aa313dba261/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/f94c3b30-42be-e959-889c-5aa313dba261/displayicon.png"
  },
  Phoenix: {
    name: "Phoenix",
    portrait: "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/displayicon.png"
  },
  Sova: {
    name: "Sova",
    portrait: "https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/displayicon.png"
  },
  Breach: {
    name: "Breach",
    portrait: "https://media.valorant-api.com/agents/5f8d3a7f-467b-97f3-062c-13acf203c006/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/5f8d3a7f-467b-97f3-062c-13acf203c006/displayicon.png"
  },
  Skye: {
    name: "Skye",
    portrait: "https://media.valorant-api.com/agents/6f2a04ca-43e0-be17-7f36-b3908627744d/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/6f2a04ca-43e0-be17-7f36-b3908627744d/displayicon.png"
  },
  Gekko: {
    name: "Gekko",
    portrait: "https://media.valorant-api.com/agents/e370fa57-4757-3604-3648-499e1f642d3f/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/e370fa57-4757-3604-3648-499e1f642d3f/displayicon.png"
  },
  Omen: {
    name: "Omen",
    portrait: "https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/displayicon.png"
  },
  Viper: {
    name: "Viper",
    portrait: "https://media.valorant-api.com/agents/707eab51-4836-f488-046a-cda6bf494859/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/707eab51-4836-f488-046a-cda6bf494859/displayicon.png"
  },
  Brimstone: {
    name: "Brimstone",
    portrait: "https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57c6b417/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57c6b417/displayicon.png"
  },
  Clove: {
    name: "Clove",
    portrait: "https://media.valorant-api.com/agents/1dbf2edd-4729-0984-3115-daa5eed44993/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/1dbf2edd-4729-0984-3115-daa5eed44993/displayicon.png"
  },
  Sage: {
    name: "Sage",
    portrait: "https://media.valorant-api.com/agents/569fdd95-4d10-43ab-ca70-79becc718b46/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/569fdd95-4d10-43ab-ca70-79becc718b46/displayicon.png"
  },
  Cypher: {
    name: "Cypher",
    portrait: "https://media.valorant-api.com/agents/117ed9e3-49f3-6512-3ccf-0cada7e3823b/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/117ed9e3-49f3-6512-3ccf-0cada7e3823b/displayicon.png"
  },
  Killjoy: {
    name: "Killjoy",
    portrait: "https://media.valorant-api.com/agents/1e58de9c-4950-5125-93e9-a0aee9f98746/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/1e58de9c-4950-5125-93e9-a0aee9f98746/displayicon.png"
  },
  Chamber: {
    name: "Chamber",
    portrait: "https://media.valorant-api.com/agents/22697a3d-45bf-8dd7-4fec-84a9e28c69d7/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/22697a3d-45bf-8dd7-4fec-84a9e28c69d7/displayicon.png"
  },
  Neon: {
    name: "Neon",
    portrait: "https://media.valorant-api.com/agents/bb2a4828-46eb-8cd1-e765-15848195d751/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/bb2a4828-46eb-8cd1-e765-15848195d751/displayicon.png"
  },
  Yoru: {
    name: "Yoru",
    portrait: "https://media.valorant-api.com/agents/7f94d92c-4234-0a36-9646-3a87eb8b5c89/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/7f94d92c-4234-0a36-9646-3a87eb8b5c89/displayicon.png"
  },
  Fade: {
    name: "Fade",
    portrait: "https://media.valorant-api.com/agents/dade69b4-4f5a-8528-247b-219e5a1facd6/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/dade69b4-4f5a-8528-247b-219e5a1facd6/displayicon.png"
  },
  "KAY/O": {
    name: "KAY/O",
    portrait: "https://media.valorant-api.com/agents/601dbbe7-43ce-be57-2a40-4abd24953621/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/601dbbe7-43ce-be57-2a40-4abd24953621/displayicon.png"
  },
  Astra: {
    name: "Astra",
    portrait: "https://media.valorant-api.com/agents/41fb69c1-4189-7b37-f117-bcaf1e96f1bf/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/41fb69c1-4189-7b37-f117-bcaf1e96f1bf/displayicon.png"
  },
  Harbor: {
    name: "Harbor",
    portrait: "https://media.valorant-api.com/agents/95b78ed7-4637-86d9-7e41-71ba8c293152/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/95b78ed7-4637-86d9-7e41-71ba8c293152/displayicon.png"
  },
  Deadlock: {
    name: "Deadlock",
    portrait: "https://media.valorant-api.com/agents/cc8b64c8-4b25-4ff9-6e7f-37b4da43d235/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/cc8b64c8-4b25-4ff9-6e7f-37b4da43d235/displayicon.png"
  },
  Vyse: {
    name: "Vyse",
    portrait: "https://media.valorant-api.com/agents/efba5359-4016-a1e5-7626-b1ae76895940/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/efba5359-4016-a1e5-7626-b1ae76895940/displayicon.png"
  },
  Iso: {
    name: "Iso",
    portrait: "https://media.valorant-api.com/agents/4cc86714-41b7-19d6-c87d-8cbe68e0d774/fullportrait.png",
    icon: "https://media.valorant-api.com/agents/4cc86714-41b7-19d6-c87d-8cbe68e0d774/displayicon.png"
  }
};

const roleColors: Record<string, string> = {
  Duelist: "from-red-500/20 to-red-500/5 border-red-500/30 text-red-400",
  Initiator: "from-purple-500/20 to-purple-500/5 border-purple-500/30 text-purple-400",
  Controller: "from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-400",
  Sentinel: "from-green-500/20 to-green-500/5 border-green-500/30 text-green-400",
  Flex: "from-yellow-500/20 to-yellow-500/5 border-yellow-500/30 text-yellow-400",
};

const merchItems = [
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


function StakingLoader({ method }: { method: "card" | "coupon" }) {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stages = method === "card"
      ? [
          "INITIALIZING STAKING SEQUENCE...",
          "ESTABLISHING ENCRYPTED SECURE INVOICE LINK...",
          "HANDSHAKE PROTOCOL: STATUS 200 OK",
          "VALIDATING TRANS-CHANNEL LEDGER DATA...",
          "TRANSMITTING STAKE PACKETS: 100 INR...",
          "WAITING FOR NODE CONFIRMATION...",
          "SECURE LEDGER RECORD CREATED.",
          "AUTHORIZING ENTRY CHANNEL..."
        ]
      : [
          "DECRYPTING PROMO ACCREDITATION BYPASS...",
          "VERIFYING ENCRYPTED ACCESS SIGNATURE...",
          "CONTACTING CENTRAL SEC-REGISTRY...",
          "VALIDATING SINGLE-USE BYPASS KEY...",
          "BYPASS ACCREDITED: LEVEL 3 AUTHORIZED",
          "CLEARING TOURNAMENT ENTRANCE STAKE...",
          "ACCESS KEY REDEEMED."
        ];

    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < stages.length) {
        setLogs((prev) => [...prev, `> ${stages[logIndex]}`]);
        logIndex++;
      } else {
        clearInterval(logInterval);
      }
    }, 250);

    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return p + Math.floor(Math.random() * 18) + 6;
      });
    }, 120);

    return () => {
      clearInterval(logInterval);
      clearInterval(progressInterval);
    };
  }, [method]);

  const filledWidth = Math.floor(Math.min(progress, 100) / 5);
  const progressBar = "█".repeat(filledWidth) + "░".repeat(20 - filledWidth);

  return (
    <div className="space-y-4 font-mono text-[10px] text-[var(--accent-color)] text-glow-accent p-4 bg-black/60 border border-[rgba(var(--accent-color-rgb),0.3)] rounded-xl crt-screen select-text">
      <div className="h-32 overflow-y-auto space-y-1.5 scrollbar-none">
        {logs.map((log, i) => (
          <div key={i} className="leading-relaxed">{log}</div>
        ))}
        {progress < 100 && <div className="animate-pulse inline-block">_</div>}
      </div>
      
      <div className="border-t border-white/5 pt-3 flex flex-col gap-1">
        <div className="flex justify-between text-[8px] uppercase tracking-wider text-gray-500 font-bold">
          <span>LEDGER SYNC IN PROGRESS</span>
          <span>{Math.min(progress, 100)}%</span>
        </div>
        <div className="text-[9px] tracking-tight">{progressBar}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, loading, logout, updateOnboarding, refreshSession } = useAuth();
  const router = useRouter();
  const { setAccentColor } = useCyberTheme();
  const { playClick, playSelect, playWarning } = useCyberAudio();
  const [activeTab, setActiveTab] = useState<"home" | "directory" | "team" | "merch" | "tournaments" | "admin" | "enquiries" | "pookie">("home");
  const [enquiriesList, setEnquiriesList] = useState<any[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  
  // Onboarding states
  const [discordCheckbox, setDiscordCheckbox] = useState(false);
  const [instagramCheckbox, setInstagramCheckbox] = useState(false);
  const [youtubeCheckbox, setYoutubeCheckbox] = useState(false);
  const [obGameTag, setObGameTag] = useState("");
  const [obClass, setObClass] = useState("Duelist");
  const [obAgent, setObAgent] = useState("Jett");
  const [obPlatform, setObPlatform] = useState("PC");
  const [obBio, setObBio] = useState("");
  const [obPhone, setObPhone] = useState("");
  const [obUsername, setObUsername] = useState("");
  const [onboardingError, setOnboardingError] = useState("");
  const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);

  // Sync page accent theme dynamically with selected Valorant Agent
  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("cyber-theme-customized") === "true") {
      return;
    }
    const agent = user?.gameInfo?.mainAgent || obAgent;
    if (agent) {
      if (agent === "Jett") setAccentColor("cyan");
      else if (agent === "Viper") setAccentColor("green");
      else if (agent === "Reyna") setAccentColor("purple");
      else if (agent === "Phoenix") setAccentColor("amber");
      else if (["Raze", "Neon", "Fade", "Clove", "Gekko", "Breach", "Sova", "Sage"].includes(agent)) setAccentColor("magenta");
    }
  }, [user?.gameInfo?.mainAgent, obAgent, setAccentColor]);

  // Dynamic Merchandise & Tournaments
  const [merchList, setMerchList] = useState<any[]>([]);
  const [tournamentsList, setTournamentsList] = useState<any[]>([]);

  // Payment Gateway Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentEventId, setPaymentEventId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "coupon">("card");
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Merch filtering/sorting states
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("default");

  // Timer states
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const [nextEventTitle, setNextEventTitle] = useState<string>("");

  // Admin Dashboard States
  const [adminStats, setAdminStats] = useState<any>(null);
  const [isEditingRevenue, setIsEditingRevenue] = useState(false);
  const [editRevenueValue, setEditRevenueValue] = useState("");
  const [updatingRevenue, setUpdatingRevenue] = useState(false);
  const [adminPlayers, setAdminPlayers] = useState<any[]>([]);
  const [adminCoupons, setAdminCoupons] = useState<any[]>([]);
  const [adminSearch, setAdminSearch] = useState("");
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<any | null>(null);

  // Pookie Princess Panel states and callbacks
  const pookie = usePookie();
  const pookieSettings = pookie?.settings;
  const pookieBroadcasts = pookie?.broadcasts || [];
  const pookieInstagramPosts = pookie?.instagramPosts || [];
  const refreshPookie = pookie?.refresh || (async () => {});

  const [broadcastInput, setBroadcastInput] = useState("");
  const [igCaption, setIgCaption] = useState("");
  const [igImageUrl, setIgImageUrl] = useState("");
  const [igLink, setIgLink] = useState("");
  const [igStatus, setIgStatus] = useState<"posted" | "scheduled">("posted");
  const [pookieSubmitting, setPookieSubmitting] = useState(false);

  const handleUpdatePookieSettings = async (toggles: {
    heartsRain?: boolean;
    pinkThemeLock?: boolean;
    pookieAudio?: boolean;
    sakuraRain?: boolean;
    scanlines?: boolean;
    glitchMode?: boolean;
    soundboard?: boolean;
    cursorTrail?: boolean;
  }) => {
    try {
      const res = await fetch("/api/pookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateSettings",
          settings: {
            ...pookieSettings,
            ...toggles
          }
        })
      });
      if (res.ok) {
        await refreshPookie();
        playSelect();
      } else {
        alert("Failed to update settings.");
      }
    } catch {
      alert("Network error updating settings.");
    }
  };

  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastInput.trim()) return;
    setPookieSubmitting(true);
    try {
      const res = await fetch("/api/pookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "createBroadcast",
          text: broadcastInput
        })
      });
      if (res.ok) {
        setBroadcastInput("");
        await refreshPookie();
        playSelect();
      } else {
        alert("Failed to post announcement.");
      }
    } catch {
      alert("Network error posting announcement.");
    } finally {
      setPookieSubmitting(false);
    }
  };

  const handleDeleteBroadcast = async (id: string) => {
    try {
      const res = await fetch("/api/pookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "deleteBroadcast",
          id
        })
      });
      if (res.ok) {
        await refreshPookie();
        playWarning();
      } else {
        alert("Failed to delete announcement.");
      }
    } catch {
      alert("Network error deleting announcement.");
    }
  };

  const handleCreateInstagramPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!igCaption.trim() || !igImageUrl.trim() || !igLink.trim()) {
      alert("Please fill all Instagram post fields.");
      return;
    }
    setPookieSubmitting(true);
    try {
      const res = await fetch("/api/pookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "createInstagramPost",
          caption: igCaption,
          imageUrl: igImageUrl,
          link: igLink,
          status: igStatus
        })
      });
      if (res.ok) {
        setIgCaption("");
        setIgImageUrl("");
        setIgLink("");
        setIgStatus("posted");
        await refreshPookie();
        playSelect();
      } else {
        alert("Failed to log Instagram post.");
      }
    } catch {
      alert("Network error logging Instagram post.");
    } finally {
      setPookieSubmitting(false);
    }
  };

  const handleDeleteInstagramPost = async (id: string) => {
    try {
      const res = await fetch("/api/pookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "deleteInstagramPost",
          id
        })
      });
      if (res.ok) {
        await refreshPookie();
        playWarning();
      } else {
        alert("Failed to delete Instagram log.");
      }
    } catch {
      alert("Network error deleting Instagram log.");
    }
  };

  const handleToggleBadge = async (targetUserId: string, badgeName: string) => {
    try {
      const res = await fetch("/api/pookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "togglePlayerBadge",
          targetUserId,
          badgeName
        })
      });
      if (res.ok) {
        await fetchPlayers();
        if (user?.role === "admin" || user?.role === "management") {
          const playersRes = await fetch("/api/admin/players", { cache: "no-store" });
          if (playersRes.ok) {
            const playersData = await playersRes.json();
            if (playersData.success) setAdminPlayers(playersData.players || []);
          }
        }
        playSelect();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to toggle badge.");
      }
    } catch {
      alert("Network error toggling badge.");
    }
  };

  const [newCouponCode, setNewCouponCode] = useState("");

  // Admin & Management Squad assignment and chat portal states
  const [adminTeams, setAdminTeams] = useState<any[]>([]);
  const [availableManagers, setAvailableManagers] = useState<any[]>([]);
  const [activeChatTeamId, setActiveChatTeamId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInputText, setChatInputText] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const [managerName, setManagerName] = useState("");
  const [managerPhone, setManagerPhone] = useState("");

  // Admin Tournament Form
  const [tTitle, setTTitle] = useState("");
  const [tPrize, setTPrize] = useState("");
  const [tDate, setTDate] = useState("");
  const [tGame, setTGame] = useState("Valorant");
  const [tType, setTType] = useState("Major");
  const [tDesc, setTDesc] = useState("");
  const [editingTournamentId, setEditingTournamentId] = useState<string | null>(null);

  const [bracketTournamentId, setBracketTournamentId] = useState("");
  const [bracketTeamCount, setBracketTeamCount] = useState<4 | 8>(8);
  const [bracketSlots, setBracketSlots] = useState<string[]>(Array(8).fill(""));
  const [bracketMatches, setBracketMatches] = useState<any[]>([]);
  const [bracketSaving, setBracketSaving] = useState(false);
  const [bracketSaved, setBracketSaved] = useState(false);
  const [viewBracketTournament, setViewBracketTournament] = useState<any>(null);

  // Player Edit Profile Modal
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [epUsername, setEpUsername] = useState("");
  const [epGameTag, setEpGameTag] = useState("");
  const [epClass, setEpClass] = useState("Duelist");
  const [epAgent, setEpAgent] = useState("Jett");
  const [epBio, setEpBio] = useState("");
  const [epSaving, setEpSaving] = useState(false);

  // Excel Export
  const downloadPlayerRegistry = () => {
    const rows = adminPlayers.map(p => ({
      Username: p.username || "",
      Email: p.email || "",
      Phone: p.phoneNumber || "",
      "Game Tag": p.gameInfo?.gameTag || "",
      Class: p.gameInfo?.favoriteClass || "",
      "Main Agent": p.gameInfo?.mainAgent || "",
      Platform: p.gameInfo?.platform || "",
      Bio: p.gameInfo?.bio || "",
      Role: p.role || "player",
      Team: p.teamId || "None",
      Onboarded: p.isOnboarded ? "Yes" : "No",
    }));
    const headers = Object.keys(rows[0] || {});
    const csvContent = [
      headers.join(","),
      ...rows.map(r => headers.map(h => `"${String((r as any)[h]).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kore_player_registry_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Admin Merchandise Form
  const [mName, setMName] = useState("");
  const [mDesc, setMDesc] = useState("");
  const [mPrice, setMPrice] = useState("");
  const [mCode, setMCode] = useState("");
  const [mImage, setMImage] = useState("/merch/tee.png");
  const [mCategory, setMCategory] = useState("T-Shirts");
  const [mColor, setMColor] = useState("from-gray-950 to-purple-950/20");

  // Store Lockdown States
  const [storeCountdown, setStoreCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [storeShake, setStoreShake] = useState(false);
  const [storeDeniedVisible, setStoreDeniedVisible] = useState(false);

  useEffect(() => {
    const targetDate = new Date("2026-06-15T18:00:00+05:30").getTime();
    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = targetDate - now;
      if (diff <= 0) {
        setStoreCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setStoreCountdown({ days, hours, minutes, seconds });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleStoreLockClick = () => {
    playWarning();
    setStoreShake(true);
    setStoreDeniedVisible(true);
    setTimeout(() => setStoreShake(false), 500);
    setTimeout(() => setStoreDeniedVisible(false), 3000);
  };

  useEffect(() => {
    if (user && !obUsername) {
      setObUsername(user.username || "");
    }
  }, [user, obUsername]);

  const handleClassChange = (newClass: string) => {
    setObClass(newClass);
    const agents = agentsByClass[newClass] || [];
    if (agents.length > 0) {
      setObAgent(agents[0]);
    }
  };

  // Directory states
  const [playersList, setPlayersList] = useState<Player[]>([]);
  const [dirSearch, setDirSearch] = useState("");
  const [dirClassFilter, setDirClassFilter] = useState("All");
  const [dirPlatformFilter, setDirPlatformFilter] = useState("All");
  const [loadingPlayers, setLoadingPlayers] = useState(false);

  // Team states
  const [teamInfo, setTeamInfo] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<RosterMember[]>([]);
  const [newTeamName, setNewTeamName] = useState("");
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [teamActionLoading, setTeamActionLoading] = useState(false);
  const [teamError, setTeamError] = useState("");

  // Invites states
  const [receivedInvites, setReceivedInvites] = useState<Invite[]>([]);
  const [sentInvites, setSentInvites] = useState<Invite[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(false);

  // Merch Transaction states
  const [selectedMerch, setSelectedMerch] = useState<any | null>(null);
  const [txStep, setTxStep] = useState(0); // 0 = idle, 1 = connecting, 2 = decrypting, 3 = staking, 4 = complete
  const [txHash, setTxHash] = useState("");
  const [orderId, setOrderId] = useState("");

  // Tournaments states
  const [registeringEventId, setRegisteringEventId] = useState<string | null>(null);

  const handleRegisterEvent = (eventId: string) => {
    if (!user) return;
    const currentRegistered = user.registeredEvents || [];
    if (currentRegistered.includes(eventId)) {
      return;
    }
    setPaymentEventId(eventId);
    setShowPaymentModal(true);
  };

  // Redirect if logged out
  // Sync tab search parameter on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab && ["home", "directory", "team", "merch", "tournaments", "admin"].includes(tab)) {
        setActiveTab(tab as any);
      }
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  // Timer Effect to calculate time left for the user's next upcoming registered event
  useEffect(() => {
    if (!user || !user.registeredEvents || user.registeredEvents.length === 0 || tournamentsList.length === 0) {
      setTimeLeft(null);
      return;
    }

    const registered = tournamentsList.filter(t => user.registeredEvents?.includes(t.id));
    if (registered.length === 0) {
      setTimeLeft(null);
      return;
    }

    const now = new Date().getTime();
    const upcoming = registered
      .map(t => {
        const time = new Date(t.date).getTime();
        return { ...t, parsedTime: time };
      })
      .filter(t => t.parsedTime > now)
      .sort((a, b) => a.parsedTime - b.parsedTime);

    if (upcoming.length === 0) {
      setTimeLeft(null);
      return;
    }

    const targetEvent = upcoming[0];
    setNextEventTitle(targetEvent.title);

    const updateTimer = () => {
      const curNow = new Date().getTime();
      const diff = targetEvent.parsedTime - curNow;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [user, tournamentsList]);

  // Load Dashboard Data
  const loadDashboardData = async () => {
    if (!user) return;
    setLoadingTeam(true);
    setLoadingInvites(true);
    try {
      // 1. Fetch team status
      const teamRes = await fetch("/api/team", { cache: "no-store" });
      if (teamRes.ok) {
        const teamData = await teamRes.json();
        setTeamInfo(teamData.team);
        setTeamMembers(teamData.members || []);
      }

      // 2. Fetch received pending invites
      const invitesRes = await fetch("/api/team/invite", { cache: "no-store" });
      if (invitesRes.ok) {
        const invitesData = await invitesRes.json();
        setReceivedInvites(invitesData.invites || []);
      }

      // 3. Fetch sent pending invites
      const sentRes = await fetch("/api/team/invite?type=sent", { cache: "no-store" });
      if (sentRes.ok) {
        const sentData = await sentRes.json();
        setSentInvites(sentData.invites || []);
      }
    } catch (err) {
      console.error("Error loading dashboard details:", err);
    } finally {
      setLoadingTeam(false);
      setLoadingInvites(false);
    }
  };

  // Load dynamic content and admin control data
  const fetchTournaments = async () => {
    try {
      const res = await fetch("/api/tournaments");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setTournamentsList(data.tournaments);
        }
      }
    } catch (err) {
      console.error("Failed to load tournaments:", err);
    }
  };

  const fetchMerch = async () => {
    try {
      const res = await fetch("/api/merch");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setMerchList(data.merchandise);
        }
      }
    } catch (err) {
      console.error("Failed to load merchandise:", err);
    }
  };

  const loadAdminData = async () => {
    if (user?.role !== "admin" && user?.role !== "management") return;
    setLoadingAdminData(true);
    try {
      // Admin-only data
      if (user?.role === "admin") {
        const statsRes = await fetch("/api/admin/stats", { cache: "no-store" });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          if (statsData.success) setAdminStats(statsData.stats);
        }

        const couponsRes = await fetch("/api/admin/coupons", { cache: "no-store" });
        if (couponsRes.ok) {
          const couponsData = await couponsRes.json();
          if (couponsData.success) setAdminCoupons(couponsData.coupons || []);
        }
      }

      // Both admin and management need to see player registry (restricted actions for management)
      const playersRes = await fetch("/api/admin/players", { cache: "no-store" });
      if (playersRes.ok) {
        const playersData = await playersRes.json();
        if (playersData.success) setAdminPlayers(playersData.players || []);
      }

      // Fetch squads/teams & managers
      const teamsRes = await fetch("/api/admin/teams", { cache: "no-store" });
      if (teamsRes.ok) {
        const teamsData = await teamsRes.json();
        if (teamsData.success) {
          setAdminTeams(teamsData.teams || []);
          setAvailableManagers(teamsData.managers || []);
        }
      }
    } catch (err) {
      console.error("Failed to load admin panel data:", err);
    } finally {
      setLoadingAdminData(false);
    }
  };

  const handleUpdateRevenue = async () => {
    const val = Number(editRevenueValue);
    if (isNaN(val)) {
      alert("Please enter a valid number");
      return;
    }
    setUpdatingRevenue(true);
    try {
      const res = await fetch("/api/admin/stats", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalRevenue: val }),
      });
      if (res.ok) {
        setAdminStats((prev: any) => prev ? { ...prev, totalRevenue: val } : prev);
        setIsEditingRevenue(false);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update revenue");
      }
    } catch {
      alert("Network error updating revenue");
    } finally {
      setUpdatingRevenue(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
      fetchTournaments();
      fetchMerch();
    }
  }, [user]);

  // Fetch Directory Players
  const fetchPlayers = async () => {
    setLoadingPlayers(true);
    try {
      const res = await fetch("/api/players", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPlayersList(data.players || []);
      }
    } catch (err) {
      console.error("Failed to load players directory:", err);
    } finally {
      setLoadingPlayers(false);
    }
  };

  const fetchEnquiries = async () => {
    setLoadingEnquiries(true);
    try {
      const res = await fetch("/api/enquiries");
      if (res.ok) {
        const data = await res.json();
        setEnquiriesList(data.enquiries || []);
      }
    } catch (err) {
      console.error("Failed to load enquiries:", err);
    } finally {
      setLoadingEnquiries(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!confirm("Are you sure you want to dismiss this enquiry?")) return;
    try {
      const res = await fetch(`/api/enquiries?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setEnquiriesList(prev => prev.filter(e => e.id !== id));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to dismiss enquiry.");
      }
    } catch {
      alert("Network error.");
    }
  };

  useEffect(() => {
    if (activeTab === "directory" || activeTab === "pookie") {
      fetchPlayers();
    } else if (activeTab === "admin") {
      loadAdminData();
    } else if (activeTab === "tournaments") {
      fetchTournaments();
    } else if (activeTab === "merch") {
      fetchMerch();
    } else if (activeTab === "enquiries") {
      fetchEnquiries();
    }
  }, [activeTab]);

  // Image Upload helper functions (Base64 conversion + 200KB limit checks)
  const handlePlayerCardUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      alert("Image size exceeds 200KB limit. Select a smaller file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      const res = await updateOnboarding({ cardImage: base64 });
      if (res.success) {
        alert("Player card portrait uploaded successfully!");
      } else {
        alert(res.error || "Failed to upload player card portrait.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearPlayerCard = async () => {
    const res = await updateOnboarding({ cardImage: "" });
    if (res.success) {
      alert("Player card portrait removed. Default agent restored.");
    } else {
      alert(res.error || "Failed to remove player card portrait.");
    }
  };

  const handleTeamLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      alert("Image size exceeds 200KB limit. Select a smaller logo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      const res = await fetch("/api/team/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logo: base64 }),
      });
      if (res.ok) {
        alert("Team logo badge updated successfully!");
        loadDashboardData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to upload team logo.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTeamBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      alert("Image size exceeds 200KB limit. Select a smaller banner.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      const res = await fetch("/api/team/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banner: base64 }),
      });
      if (res.ok) {
        alert("Team banner background updated successfully!");
        loadDashboardData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to upload team banner.");
      }
    };
    reader.readAsDataURL(file);
  };

  // Tournament Payment Gateway Confirm callback
  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentEventId || !user) return;
    setPaymentProcessing(true);
    setCouponError("");
    try {
      const payload: any = {
        eventId: paymentEventId,
        paymentMethod: paymentMethod,
      };
      if (paymentMethod === "coupon") {
        payload.couponCode = couponCode;
      }
      
      const res = await fetch("/api/tournaments/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(paymentMethod === "coupon" ? "COUPON VERIFIED - ACCESS GRANTED!" : "PAYMENT SECURED - TOURNAMENT SEAT RESERVED!");
        await refreshSession();
        setShowPaymentModal(false);
        setPaymentEventId(null);
        setCouponCode("");
        setCardNumber("");
        setCardExpiry("");
        setCardCvv("");
        setCardName("");
      } else {
        if (paymentMethod === "coupon") {
          setCouponError(data.error || "Invalid coupon code.");
        } else {
          alert(data.error || "Payment transaction failed.");
        }
      }
    } catch (err) {
      alert("Network error processing payment.");
    } finally {
      setPaymentProcessing(false);
    }
  };

  // Admin CRUD Handlers
  const handleAdminKickPlayer = async (targetUserId: string, username: string) => {
    if (!confirm(`Are you sure you want to kick and delete ${username}? This will remove them from all teams.`)) return;
    try {
      const res = await fetch("/api/admin/players", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (res.ok) {
        alert("Player kicked successfully.");
        loadAdminData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to kick player.");
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  const handleAdminCreateCoupon = async () => {
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: newCouponCode }),
      });
      if (res.ok) {
        alert("Coupon code generated!");
        setNewCouponCode("");
        loadAdminData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to generate coupon.");
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  const handleAdminDeleteCoupon = async (code: string) => {
    if (!confirm(`Revoke coupon code ${code}?`)) return;
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        alert("Coupon code revoked.");
        loadAdminData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete coupon.");
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  const handleAdminCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = !!editingTournamentId;
      const url = "/api/admin/tournaments";
      const method = isEditing ? "PUT" : "POST";

      const bodyData: any = {
        title: tTitle,
        prize: tPrize,
        date: tDate,
        game: tGame,
        type: tType,
        desc: tDesc,
      };

      if (isEditing) {
        bodyData.id = editingTournamentId;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        alert(isEditing ? "Tournament updated successfully!" : "Tournament created successfully!");
        setTTitle("");
        setTPrize("");
        setTDate("");
        setTDesc("");
        setEditingTournamentId(null);
        loadAdminData();
        fetchTournaments();
      } else {
        const data = await res.json();
        alert(data.error || (isEditing ? "Failed to update tournament." : "Failed to create tournament."));
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  const handleCancelEditTournament = () => {
    setTTitle("");
    setTPrize("");
    setTDate("");
    setTDesc("");
    setEditingTournamentId(null);
  };

  const handleEditTournamentClick = (t: any) => {
    setEditingTournamentId(t.id);
    setTTitle(t.title);
    setTPrize(t.prize);
    setTDate(t.date);
    setTGame(t.game || "Valorant");
    setTType(t.type || "Major");
    setTDesc(t.desc || "");
  };

  const handleAdminDeleteTournament = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tournament? This will un-register all users.")) return;
    try {
      const res = await fetch("/api/admin/tournaments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        alert("Tournament deleted.");
        loadAdminData();
        fetchTournaments();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete tournament.");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  // --- Bracket Helpers ---
  const generateBracket = () => {
    const count = bracketTeamCount;
    const slots = bracketSlots.slice(0, count);
    const matches: any[] = [];

    if (count === 8) {
      // Quarter-Finals: 4 matches
      for (let i = 0; i < 4; i++) {
        matches.push({
          id: `QF-${i + 1}`,
          round: "Quarter-Final",
          team1: slots[i * 2] || `TBD`,
          team2: slots[i * 2 + 1] || `TBD`,
          winner: "",
          score1: "",
          score2: "",
          scheduledAt: "",
        });
      }
      // Semi-Finals: 2 matches (winners of QF)
      for (let i = 0; i < 2; i++) {
        matches.push({
          id: `SF-${i + 1}`,
          round: "Semi-Final",
          team1: `Winner of QF-${i * 2 + 1}`,
          team2: `Winner of QF-${i * 2 + 2}`,
          winner: "",
          score1: "",
          score2: "",
          scheduledAt: "",
        });
      }
    } else {
      // 4-team: Semi-Finals only
      for (let i = 0; i < 2; i++) {
        matches.push({
          id: `SF-${i + 1}`,
          round: "Semi-Final",
          team1: slots[i * 2] || `TBD`,
          team2: slots[i * 2 + 1] || `TBD`,
          winner: "",
          score1: "",
          score2: "",
          scheduledAt: "",
        });
      }
    }

    // Final: 1 match
    matches.push({
      id: "F-1",
      round: "Final",
      team1: "Winner of SF-1",
      team2: "Winner of SF-2",
      winner: "",
      score1: "",
      score2: "",
      scheduledAt: "",
    });

    setBracketMatches(matches);
    setBracketSaved(false);
  };

  const setBracketWinner = (matchId: string, winner: string) => {
    setBracketMatches(prev => {
      const updated = prev.map(m => m.id === matchId ? { ...m, winner } : m);
      // Auto-propagate winner to next round slot
      const match = updated.find(m => m.id === matchId);
      if (!match) return updated;
      const nextRoundMap: Record<string, string> = {
        "SF-1": "F-1", "SF-2": "F-1",
      };
      if (bracketTeamCount === 8) {
        nextRoundMap["QF-1"] = "SF-1";
        nextRoundMap["QF-2"] = "SF-1";
        nextRoundMap["QF-3"] = "SF-2";
        nextRoundMap["QF-4"] = "SF-2";
      }
      const nextId = nextRoundMap[matchId];
      if (nextId) {
        const nextMatch = updated.find(m => m.id === nextId);
        if (nextMatch) {
          let isTeam1Slot = false;
          if (nextId === "F-1") {
            isTeam1Slot = (matchId === "SF-1");
          } else if (bracketTeamCount === 8) {
            isTeam1Slot = ["QF-1", "QF-3"].includes(matchId);
          }
          return updated.map(m => m.id === nextId
            ? { ...m, [isTeam1Slot ? "team1" : "team2"]: winner }
            : m
          );
        }
      }
      return updated;
    });
    setBracketSaved(false);
  };

  const updateMatchScore = (matchId: string, field: "score1" | "score2", value: string) => {
    setBracketMatches(prev => prev.map(m => m.id === matchId ? { ...m, [field]: value } : m));
    setBracketSaved(false);
  };

  const updateMatchSchedule = (matchId: string, value: string) => {
    setBracketMatches(prev => prev.map(m => m.id === matchId ? { ...m, scheduledAt: value } : m));
    setBracketSaved(false);
  };

  const updateMatchTeam = (matchId: string, field: "team1" | "team2", value: string) => {
    setBracketMatches(prev => prev.map(m => m.id === matchId ? { ...m, [field]: value } : m));
    setBracketSaved(false);
  };

  const saveBracket = async () => {
    if (!bracketTournamentId || bracketMatches.length === 0) {
      alert("Select a tournament and generate a bracket first.");
      return;
    }
    setBracketSaving(true);
    try {
      const rounds = (bracketTeamCount === 8)
        ? ["Quarter-Final", "Semi-Final", "Final"]
        : ["Semi-Final", "Final"];
      const res = await fetch("/api/admin/bracket", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tournamentId: bracketTournamentId,
          bracket: { rounds, matches: bracketMatches, teamCount: bracketTeamCount },
        }),
      });
      if (res.ok) {
        setBracketSaved(true);
        fetchTournaments();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to save bracket.");
      }
    } catch {
      alert("Network error.");
    } finally {
      setBracketSaving(false);
    }
  };

  const loadExistingBracket = async (tournamentId: string) => {
    setBracketTournamentId(tournamentId);
    const t = tournamentsList.find(x => x.id === tournamentId);
    if (t?.bracket) {
      setBracketTeamCount(t.bracket.teamCount as 4 | 8);
      setBracketMatches(t.bracket.matches);
      const slots: string[] = Array(t.bracket.teamCount).fill("");
      const qfMatches = t.bracket.matches.filter((m: any) => m.round === "Quarter-Final");
      const sfMatches = t.bracket.matches.filter((m: any) => m.round === "Semi-Final");
      
      const seedMatches = qfMatches.length > 0 ? qfMatches : sfMatches;
      seedMatches.forEach((m: any, i: number) => {
        slots[i * 2] = m.team1;
        slots[i * 2 + 1] = m.team2;
      });
      setBracketSlots(slots);
      setBracketSaved(true);
    } else {
      setBracketMatches([]);
      setBracketSlots(Array(8).fill(""));
      setBracketSaved(false);
    }
  };

  // --- Edit Profile Handler ---
  const openEditProfile = () => {
    setEpUsername(user?.username || "");
    setEpGameTag(user?.gameInfo?.gameTag || "");
    setEpClass(user?.gameInfo?.favoriteClass || "Duelist");
    setEpAgent(user?.gameInfo?.mainAgent || "Jett");
    setEpBio(user?.gameInfo?.bio || "");
    setEditProfileOpen(true);
  };

  const handleEditProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setEpSaving(true);
    try {
      const res = await updateOnboarding({
        username: epUsername.trim(),
        gameInfo: {
          gameTag: epGameTag.trim(),
          favoriteClass: epClass,
          mainAgent: epAgent,
          platform: user?.gameInfo?.platform || "PC",
          bio: epBio.trim(),
        },
      });
      if (res?.error) {
        alert(res.error);
      } else {
        setEditProfileOpen(false);
      }
    } catch {
      alert("Network error.");
    } finally {
      setEpSaving(false);
    }
  };

  const handleMerchImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      alert("Image size exceeds 200KB limit. Please optimize or choose a smaller image.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        setMImage(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdminCreateMerch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/merch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: mName,
          desc: mDesc,
          price: mPrice,
          code: mCode,
          image: mImage,
          category: mCategory,
          color: mColor,
        }),
      });
      if (res.ok) {
        alert("Inventory item added!");
        setMName("");
        setMDesc("");
        setMPrice("");
        setMCode("");
        setMImage("/merch/tee.png");
        setMCategory("T-Shirts");
        loadAdminData();
        fetchMerch();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to add inventory item.");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  const handleAdminDeleteMerch = async (id: string) => {
    if (!confirm("Are you sure you want to delete this merchandise item?")) return;
    try {
      const res = await fetch("/api/admin/merch", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        alert("Inventory item deleted.");
        loadAdminData();
        fetchMerch();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete item.");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  const handleAdminEditPlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlayer) return;
    try {
      const res = await fetch("/api/admin/players", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: editingPlayer.id,
          username: editingPlayer.username,
          phoneNumber: editingPlayer.phoneNumber,
          gameInfo: editingPlayer.gameInfo,
          role: editingPlayer.role,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Player details updated successfully.");
        setEditingPlayer(null);
        loadAdminData();
        if (editingPlayer.id === user?.id) {
          refreshSession();
        }
      } else {
        alert(data.error || "Failed to update player details.");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardingError("");
    setOnboardingSubmitting(true);

    if (!discordCheckbox || !instagramCheckbox || !youtubeCheckbox) {
      setOnboardingError("Please join our Discord, follow our Instagram, and subscribe to our YouTube to proceed.");
      setOnboardingSubmitting(false);
      return;
    }

    if (!obUsername.trim()) {
      setOnboardingError("Display Name (Username) is required.");
      setOnboardingSubmitting(false);
      return;
    }

    if (!obGameTag.trim()) {
      setOnboardingError("Game Tag is required.");
      setOnboardingSubmitting(false);
      return;
    }

    let cleanPhone = user?.phoneNumber || "";
    if (!cleanPhone) {
      if (!obPhone.trim()) {
        setOnboardingError("Phone number is required.");
        setOnboardingSubmitting(false);
        return;
      }
      const phoneRegex = /^\+?[0-9]{10,15}$/;
      const parsedPhone = obPhone.trim().replace(/\s+/g, "");
      if (!phoneRegex.test(parsedPhone)) {
        setOnboardingError("Invalid phone number format. Provide a valid 10-15 digit number.");
        setOnboardingSubmitting(false);
        return;
      }
      cleanPhone = parsedPhone;
    }

    const updates: any = {
      username: obUsername.trim(),
      discordJoined: true,
      instagramFollowed: true,
      youtubeSubscribed: true,
      gameInfo: {
        gameTag: obGameTag.trim(),
        favoriteClass: obClass,
        mainAgent: obAgent,
        platform: obPlatform,
        bio: obBio.trim(),
      },
      isOnboarded: true,
    };

    if (!user?.phoneNumber) {
      updates.phoneNumber = cleanPhone;
    }

    const res = await updateOnboarding(updates);
    if (res.success) {
      setOnboardingSubmitting(false);
      // reload details
      loadDashboardData();
    } else {
      setOnboardingError(res.error || "Failed to update player profile.");
      setOnboardingSubmitting(false);
    }
  };

  // Handle Create Team
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamError("");
    setTeamActionLoading(true);

    if (!newTeamName.trim()) {
      setTeamError("Team name cannot be empty.");
      setTeamActionLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTeamName }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewTeamName("");
        await refreshSession();
        await loadDashboardData();
      } else {
        setTeamError(data.error || "Failed to create squad.");
      }
    } catch (err) {
      setTeamError("Network error.");
    } finally {
      setTeamActionLoading(false);
    }
  };

  // Handle Disband / Leave Team
  const handleLeaveOrDisbandTeam = async () => {
    if (!confirm("Are you sure you want to proceed? This action is irreversible.")) return;
    setTeamActionLoading(true);
    try {
      const res = await fetch("/api/team", {
        method: "DELETE",
      });
      if (res.ok) {
        await refreshSession();
        await loadDashboardData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to leave squad.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTeamActionLoading(false);
    }
  };

  // Assign Manager to Team
  const handleAssignTeamManager = async (teamId: string, managerId: string) => {
    try {
      const res = await fetch("/api/admin/teams", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, managerId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Squad manager assigned successfully!");
        loadAdminData();
      } else {
        alert(data.error || "Failed to assign manager.");
      }
    } catch (err) {
      console.error("Assign manager error:", err);
      alert("Failed to assign manager due to a transmission error.");
    }
  };

  // Fetch Team Manager Chat logs
  const fetchTeamChat = async (teamId: string) => {
    setLoadingChat(true);
    try {
      const res = await fetch(`/api/team/chat?teamId=${teamId}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setChatMessages(data.messages || []);
          setManagerName(data.managerName || "");
          setManagerPhone(data.managerPhone || "");
        }
      }
    } catch (err) {
      console.error("Fetch team chat error:", err);
    } finally {
      setLoadingChat(false);
    }
  };

  // Send message to Team Manager Chat
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatTeamId || !chatInputText.trim()) return;
    try {
      const res = await fetch("/api/team/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: activeChatTeamId, text: chatInputText }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setChatInputText("");
          fetchTeamChat(activeChatTeamId);
        }
      }
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  // Handle Kick Member
  const handleKickMember = async (memberId: string, username: string) => {
    if (!confirm(`Are you sure you want to remove ${username} from the squad?`)) return;
    setTeamActionLoading(true);
    try {
      const res = await fetch("/api/team/kick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(`${username} has been removed from the squad.`);
        await loadDashboardData();
      } else {
        alert(data.error || "Failed to remove member.");
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setTeamActionLoading(false);
    }
  };

  // Handle Send Squad Invitation
  const handleSendInvite = async (playerId: string) => {
    try {
      const res = await fetch("/api/team/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: playerId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Invitation successfully sent!");
        await loadDashboardData();
      } else {
        alert(data.error || "Failed to send invitation.");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  // Handle Process Incoming Invite
  const handleProcessInvite = async (inviteId: string, action: "accept" | "decline") => {
    try {
      const res = await fetch("/api/team/invite", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteId, action }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await refreshSession();
        await loadDashboardData();
      } else {
        alert(data.error || "Failed to process invitation.");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  // Trigger Merch Order Simulation
  const handleOrderMerch = (item: typeof merchItems[0]) => {
    alert(`TRANSACTION TERMINATED: The item "${item.name}" is currently OUT OF STOCK. Join our Discord or check back later to get notified when the next batch drops!`);
  };

  // Filters for Directory
  const filteredPlayers = playersList.filter(player => {
    if (!player.isOnboarded) return false;
    const nameMatch = player.username.toLowerCase().includes(dirSearch.toLowerCase()) || 
                      (player.gameInfo?.gameTag.toLowerCase() || "").includes(dirSearch.toLowerCase());
    const classMatch = dirClassFilter === "All" || player.gameInfo?.favoriteClass === dirClassFilter;
    const platformMatch = dirPlatformFilter === "All" || player.gameInfo?.platform === dirPlatformFilter;
    return nameMatch && classMatch && platformMatch;
  });

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#050008] flex items-center justify-center relative overflow-hidden">
        <div className="w-12 h-12 border-t-2 border-r-2 border-[var(--accent-color)] rounded-full animate-spin neon-border-accent" />
      </div>
    );
  }

  const isOwner = teamInfo && teamInfo.ownerId === user.id;

  return (
    <main className="relative min-h-screen bg-[#050008] text-white flex flex-col pt-24 overflow-hidden">
      {/* Background canvas particles */}
      <div className="absolute inset-0 z-0">
        <ParticleField />
      </div>
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[var(--accent-color)] rounded-full blur-[250px] opacity-[0.02] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[var(--cta-color)] rounded-full blur-[250px] opacity-[0.02] pointer-events-none" />

      <Navbar />

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-6 flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-64 shrink-0 flex flex-col gap-4">
          {/* User Brief Profile Card */}
          <div className="glass rounded-xl p-5 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[var(--accent-color)] to-[var(--cta-color)] rounded-full blur-2xl opacity-10 pointer-events-none" />
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent-color)] to-[var(--cta-color)] flex items-center justify-center text-lg font-bold font-heading text-glow-accent border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_10px_rgba(var(--accent-color-rgb),0.2)]">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-heading text-sm text-white font-bold tracking-wider truncate">{user.username}</h4>
                <p className="text-[10px] text-gray-500 tracking-widest font-mono truncate">{user.gameInfo?.gameTag || "NO IDENTITY LOCK"}</p>
              </div>
            </div>
            {user.gameInfo && (
              <div className="grid grid-cols-2 gap-2 text-[10px] bg-black/30 p-2.5 rounded-lg border border-white/5 font-mono">
                <div>
                  <span className="text-gray-500">CLASS: </span>
                  <span className="text-white font-semibold">{user.gameInfo.favoriteClass}</span>
                </div>
                <div>
                  <span className="text-gray-500">PLATFORM: </span>
                  <span className="text-white font-semibold">{user.gameInfo.platform}</span>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Options */}
          <nav className="glass rounded-xl p-3 border border-white/5 flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {[
              { id: "home", label: "HOME", icon: "🏠" },
              { id: "directory", label: "PLAYERS", icon: "👥" },
              { id: "team", label: "MY SQUAD", icon: "🛡️" },
              { id: "tournaments", label: "EVENTS", icon: "🏆" },
              { id: "merch", label: "MERCH STORE", icon: "👕" },
              ...(user?.role === "admin" ? [{ id: "admin", label: "ADMIN PANEL", icon: "⚙️" }] : []),
              ...(user?.role === "management" ? [{ id: "admin", label: "MGMT PANEL", icon: "⚙️" }] : []),
              ...((user?.role === "admin" || user?.role === "management") ? [{ id: "enquiries", label: "ENQUIRIES", icon: "✉️" }] : []),
              ...(user?.role === "princess" ? [{ id: "pookie", label: "PRINCESS PANEL", icon: "👑" }] : []),
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full text-left px-4 py-3 rounded-lg text-xs font-heading tracking-widest uppercase transition-all duration-300 flex items-center gap-3 cursor-pointer shrink-0 ${
                  activeTab === tab.id
                    ? "bg-[rgba(var(--accent-color-rgb),0.08)] border border-[rgba(var(--accent-color-rgb),0.2)] text-[var(--accent-color)] text-glow-accent"
                    : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Pane */}
        <section className="flex-1 min-h-[500px]">
          <AnimatePresence mode="wait">
            
            {/* HOME TAB */}
            {activeTab === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                {/* Dashboard Welcome Header */}
                <div className="glass rounded-2xl p-6 sm:p-8 border border-white/5 relative overflow-hidden flex flex-col justify-between md:flex-row items-start md:items-center gap-6">
                  <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[var(--accent-color)] rounded-full blur-[150px] opacity-[0.03] pointer-events-none" />
                  <div>
                    <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase text-glow-accent mb-2">
                      Portal Mainframe
                    </h2>
                    <h3 className="text-2xl sm:text-3xl font-heading font-black mb-3">
                      WELCOME BACK, <span className="gradient-text">{user.username.toUpperCase()}</span>
                    </h3>
                    <p className="text-gray-500 text-xs sm:text-sm max-w-xl">
                      Manage your competitive profile, communicate with squad members, and prepare for upcoming cybernet battles.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {timeLeft ? (
                    <div className="bg-black/40 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.1)] rounded-xl p-4 flex flex-col items-center md:items-end gap-1 font-mono text-center md:text-right shrink-0 min-w-[220px]">
                      <span className="text-[8px] font-heading tracking-[0.2em] text-[var(--accent-color)] text-glow-accent uppercase">
                        YOUR EVENT STARTS IN
                      </span>
                      <span className="text-[10px] font-sans font-bold text-white uppercase tracking-wider truncate max-w-[200px]">
                        {nextEventTitle}
                      </span>
                      <div className="flex gap-1.5 text-xs text-white font-bold mt-1">
                        <div className="flex flex-col items-center">
                          <span className="bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-glow-accent text-[var(--accent-color)] min-w-[28px] text-center">
                            {String(timeLeft.days).padStart(2, "0")}
                          </span>
                          <span className="text-[6px] text-gray-500 font-sans tracking-wide mt-0.5">DAYS</span>
                        </div>
                        <span>:</span>
                        <div className="flex flex-col items-center">
                          <span className="bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-glow-accent text-[var(--accent-color)] min-w-[28px] text-center">
                            {String(timeLeft.hours).padStart(2, "0")}
                          </span>
                          <span className="text-[6px] text-gray-500 font-sans tracking-wide mt-0.5">HRS</span>
                        </div>
                        <span>:</span>
                        <div className="flex flex-col items-center">
                          <span className="bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-glow-accent text-[var(--accent-color)] min-w-[28px] text-center">
                            {String(timeLeft.minutes).padStart(2, "0")}
                          </span>
                          <span className="text-[6px] text-gray-500 font-sans tracking-wide mt-0.5">MINS</span>
                        </div>
                        <span>:</span>
                        <div className="flex flex-col items-center">
                          <span className="bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-glow-cta text-[var(--cta-color)] min-w-[28px] text-center animate-pulse">
                            {String(timeLeft.seconds).padStart(2, "0")}
                          </span>
                          <span className="text-[6px] text-gray-500 font-sans tracking-wide mt-0.5">SECS</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <a href="https://discord.gg/NMPyHe7kN" target="_blank" rel="noreferrer" className="glass rounded-lg px-4 py-2 text-[10px] font-heading tracking-wider border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10 transition-all">
                        DISCORD SERVER
                      </a>
                      <a href="https://www.instagram.com/kore._.ig/" target="_blank" rel="noreferrer" className="glass rounded-lg px-4 py-2 text-[10px] font-heading tracking-wider border-pink-500/30 text-pink-400 hover:bg-pink-500/10 transition-all">
                        INSTAGRAM
                      </a>
                      <a href="https://www.youtube.com/@kore.yt08" target="_blank" rel="noreferrer" className="glass rounded-lg px-4 py-2 text-[10px] font-heading tracking-wider border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all">
                        YOUTUBE
                      </a>
                    </div>
                  )}
                  </div>
                  {/* Edit Profile Button */}
                  <button
                    onClick={openEditProfile}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[rgba(var(--accent-color-rgb),0.08)] border border-[rgba(var(--accent-color-rgb),0.2)] hover:bg-[rgba(var(--accent-color-rgb),0.15)] hover:border-[var(--accent-color)] text-[var(--accent-color)] rounded-xl text-[9px] font-heading tracking-widest uppercase transition-all duration-300 cursor-pointer shrink-0"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    EDIT PROFILE
                  </button>
                </div>

                {/* Holographic Agent Dossier Card */}
                {user.gameInfo?.mainAgent && (
                  <div className="glass rounded-xl p-6 border border-[rgba(var(--accent-color-rgb),0.25)] bg-gradient-to-br from-[#0e021a]/60 to-[#050008] relative overflow-hidden flex flex-col md:flex-row gap-6 items-center">
                    {/* faint blueprint background grid */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                    
                    {/* Holographic sweep overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(var(--accent-color-rgb),0.02)] to-transparent animate-[laser-sweep_5s_linear_infinite] pointer-events-none" />
                    
                    {/* Agent portrait */}
                    <div className="relative w-40 h-40 shrink-0 bg-gradient-to-t from-[rgba(var(--accent-color-rgb),0.06)] to-transparent rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden group">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(var(--accent-color-rgb),0.12)_0%,transparent_70%)]" />
                      {user.cardImage ? (
                        <img
                          src={user.cardImage}
                          alt={user.username}
                          className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-500 z-10 pointer-events-none"
                        />
                      ) : agentData[user.gameInfo.mainAgent] ? (
                        <img
                          src={agentData[user.gameInfo.mainAgent].portrait}
                          alt={user.gameInfo.mainAgent}
                          className="h-[110%] object-contain mt-2 scale-100 group-hover:scale-105 transition-transform duration-500 z-10 pointer-events-none"
                        />
                      ) : (
                        <span className="text-4xl font-heading font-black opacity-10">KØRE</span>
                      )}
                    </div>
                    
                    {/* Dossier contents */}
                    <div className="flex-1 w-full space-y-3 relative z-10">
                      <div>
                        <span className="text-[8px] font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase text-glow-accent">
                          / Operative Identity Dossier /
                        </span>
                        <h4 className="text-xl font-heading font-black text-white mt-1 uppercase tracking-wider flex items-center gap-2">
                          <span>AGENT SYNC: {user.gameInfo.mainAgent}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />
                        </h4>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-[10px] font-mono border-t border-b border-white/5 py-3 text-gray-400">
                        <div>
                          <span className="text-gray-500 block mb-0.5">Tactical Class</span>
                          <span className="text-white font-semibold uppercase">{user.gameInfo.favoriteClass}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block mb-0.5">Authorization Code</span>
                          <span className="text-white font-semibold">{user.id.substring(0, 8).toUpperCase()}-OP</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block mb-0.5">Identity Lock Tag</span>
                          <span className="text-[var(--accent-color)] font-semibold">{user.gameInfo.gameTag}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block mb-0.5">Sector Allocation</span>
                          <span className="text-white font-semibold">GRID SECTOR {user.gameInfo.platform}</span>
                        </div>
                      </div>
                      
                      <div className="text-[10px] text-gray-500 leading-relaxed font-sans">
                        <strong className="text-gray-400">Bio telemetry:</strong> {user.gameInfo.bio || "No custom tactical bio registered in system databases."}
                      </div>
                    </div>
                  </div>
                )}

                {/* Active Squad full-width cards if team exists */}
                {!loadingTeam && teamInfo && (
                  <div className="glass rounded-xl p-6 border border-white/5">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-6">
                      <div>
                        <h4 className="text-[10px] font-heading tracking-[0.25em] text-[var(--accent-color)] uppercase mb-1">Active Squad</h4>
                        <p className="text-xl font-heading font-black text-white">{teamInfo.name}</p>
                      </div>
                      <span className="text-[9px] font-heading tracking-widest uppercase bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.3)] text-[var(--accent-color)] px-3 py-1 rounded-full text-glow-accent">
                        {isOwner ? "SQUAD CAPTAIN" : "KØRE MEMBER"}
                      </span>
                    </div>

                    {/* 5 Slot Tactical Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {Array.from({ length: 5 }).map((_, index) => {
                        const member = teamMembers[index];
                        if (member) {
                          const agentInfo = agentData[member.gameInfo?.mainAgent || "Jett"] || agentData.Jett;
                          return (
                            <div
                              key={member.id}
                              className="relative h-80 rounded-xl overflow-hidden glass border border-[rgba(var(--accent-color-rgb),0.15)] bg-gradient-to-b from-black/30 via-[#0e021a]/60 to-[#050008] transition-all duration-500 hover:border-[rgba(var(--accent-color-rgb),0.4)] hover:shadow-[0_0_35px_rgba(var(--accent-color-rgb),0.15)] group flex flex-col justify-between p-4"
                            >
                              {/* faint agent name in background */}
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.03] transition-opacity duration-300 group-hover:opacity-[0.05]">
                                <span className="text-7xl font-heading font-black tracking-tighter uppercase font-mono">{agentInfo.name}</span>
                              </div>
                              {/* agent color glow */}
                              <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full blur-3xl opacity-20 bg-gradient-to-br ${roleColors[member.gameInfo?.favoriteClass || "Flex"]}`} />
                              
                              {/* agent portrait or custom card image */}
                              {member.cardImage ? (
                                <img
                                  src={member.cardImage}
                                  alt={member.username}
                                  className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-90 group-hover:scale-[1.03] transition-all duration-500 pointer-events-none z-0"
                                />
                              ) : (
                                member.gameInfo?.mainAgent && agentData[member.gameInfo.mainAgent] && (
                                  <img
                                    src={agentData[member.gameInfo.mainAgent].portrait}
                                    alt={member.gameInfo.mainAgent}
                                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[75%] object-contain scale-100 group-hover:scale-[1.03] transition-all duration-500 pointer-events-none z-0"
                                  />
                                )
                              )}

                              {/* card top details */}
                              <div className="relative z-10 flex justify-between items-start">
                                <div className="max-w-[70%]">
                                  <h4 className="font-heading text-xs text-white font-bold tracking-wider truncate">{member.username}</h4>
                                  <p className="text-[8px] text-gray-500 font-mono tracking-widest truncate">{member.gameInfo?.gameTag}</p>
                                </div>
                                {member.id === teamInfo.ownerId ? (
                                  <span className="text-[7px] font-heading font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 rounded tracking-widest uppercase">
                                    CAPT
                                  </span>
                                ) : (
                                  <span className="text-[7px] font-heading font-bold bg-white/5 border border-white/10 text-gray-400 px-1.5 py-0.5 rounded tracking-widest uppercase">
                                    SQUAD
                                  </span>
                                )}
                              </div>

                              {/* card bottom details */}
                              <div className="relative z-10 flex justify-between items-end">
                                <div className="space-y-1">
                                  <span className="text-[7px] font-heading tracking-wider uppercase text-gray-500 font-mono block">
                                    {member.gameInfo?.platform || "PC"}
                                  </span>
                                  <span className={`inline-block text-[8px] font-heading tracking-wider uppercase px-2 py-0.5 border rounded-full bg-gradient-to-r ${roleColors[member.gameInfo?.favoriteClass || "Flex"]}`}>
                                    {member.gameInfo?.favoriteClass || "Flex"}
                                  </span>
                                </div>
                                <span className="text-glow-accent font-heading text-xs font-black tracking-widest uppercase text-[var(--accent-color)]">
                                  {agentInfo.name}
                                </span>
                              </div>
                            </div>
                          );
                        } else {
                          // empty slot
                          return (
                            <div
                              key={index}
                              onClick={() => {
                                if (isOwner) {
                                  setActiveTab("directory");
                                }
                              }}
                              className={`relative h-80 rounded-xl border border-dashed border-white/10 bg-black/10 flex flex-col items-center justify-center text-center p-4 transition-all duration-300 group ${
                                isOwner ? "hover:border-[rgba(var(--accent-color-rgb),0.35)] cursor-pointer hover:bg-black/20" : ""
                              }`}
                            >
                              <div className="w-9 h-9 rounded-full border border-dashed border-white/10 flex items-center justify-center text-gray-500 text-sm group-hover:border-[var(--accent-color)]/30 group-hover:text-[var(--accent-color)] transition-colors duration-300">
                                +
                              </div>
                              <h5 className="font-heading text-[10px] tracking-widest text-gray-500 group-hover:text-[var(--accent-color)] transition-colors duration-300 mt-3 uppercase">
                                VACANT SPOT
                              </h5>
                              {isOwner && (
                                <span className="text-[8px] font-heading tracking-wider text-gray-600 bg-white/5 border border-white/5 px-2 py-1 rounded mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  RECRUIT MEMBER
                                </span>
                              )}
                            </div>
                          );
                        }
                      })}
                    </div>
                  </div>
                )}

                {/* Subsections Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Squad Status Overview */}
                  {!teamInfo && (
                    <div className="glass-card rounded-xl p-6 border border-white/5">
                      <h4 className="font-heading text-xs text-[var(--accent-color)] font-bold tracking-widest uppercase mb-4 text-glow-accent">
                        Active Squad
                      </h4>
                      {loadingTeam ? (
                        <div className="py-6 flex items-center justify-center">
                          <div className="w-6 h-6 border-2 border-t-transparent border-[var(--accent-color)] rounded-full animate-spin" />
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-gray-500 text-xs mb-4 font-heading tracking-wider">NO ACTIVE SQUAD MEMBERSHIP</p>
                          <button
                            onClick={() => setActiveTab("team")}
                            className="btn-primary py-2 px-5 text-[10px] tracking-widest"
                          >
                            <span>CREATE OR JOIN SQUAD</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Invitations Action Center */}
                  <div className="glass-card rounded-xl p-6 border border-white/5">
                    <h4 className="font-heading text-xs text-[var(--cta-color)] font-bold tracking-widest uppercase mb-4 text-glow-cta">
                      Squad Invitations Received
                    </h4>
                    {loadingInvites ? (
                      <div className="py-6 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-t-transparent border-[var(--cta-color)] rounded-full animate-spin" />
                      </div>
                    ) : receivedInvites.length > 0 ? (
                      <div className="space-y-3 overflow-y-auto max-h-[220px] pr-1">
                        {receivedInvites.map(inv => (
                          <div key={inv.id} className="bg-white/5 p-3 rounded-lg border border-white/5 flex items-center justify-between gap-4">
                            <div>
                              <p className="text-xs font-heading font-bold text-white uppercase tracking-wider">{inv.teamName}</p>
                              <p className="text-[8px] text-gray-500 font-mono mt-0.5">SENT BY OWNER</p>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                onClick={() => handleProcessInvite(inv.id, "accept")}
                                className="px-3 py-1.5 bg-green-500/20 border border-green-500/30 hover:bg-green-500/30 rounded text-[9px] font-heading font-bold text-green-400 cursor-pointer transition-all duration-300"
                              >
                                ACCEPT
                              </button>
                              <button
                                onClick={() => handleProcessInvite(inv.id, "decline")}
                                className="px-3 py-1.5 bg-red-500/20 border border-red-500/30 hover:bg-red-500/30 rounded text-[9px] font-heading font-bold text-red-400 cursor-pointer transition-all duration-300"
                              >
                                DECLINE
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10">
                        <div className="w-12 h-12 rounded-full border border-white/5 mx-auto flex items-center justify-center mb-3">
                          📨
                        </div>
                        <p className="text-gray-500 text-xs font-heading tracking-wider">NO INCOMING SQUAD REQUESTS</p>
                      </div>
                    )}
                  </div>

                  {/* Player Card Customization Card */}
                  <div className="glass-card rounded-xl p-6 border border-white/5 md:col-span-2">
                    <h4 className="font-heading text-xs text-[var(--accent-color)] font-bold tracking-widest uppercase mb-4 text-glow-accent">
                      Tactical Customization
                    </h4>
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      {/* Preview mini card */}
                      <div className="w-24 h-36 rounded-lg border border-white/10 overflow-hidden relative bg-black/40 flex items-center justify-center shrink-0">
                        {user?.cardImage ? (
                          <img src={user.cardImage} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-2 text-gray-500 font-mono text-[9px]">
                            DEFAULT AGENT
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 space-y-4 w-full">
                        <div>
                          <p className="text-xs text-white font-medium mb-1">Custom Player Card Portrait</p>
                          <p className="text-[10px] text-gray-500 leading-normal">
                            Upload a custom image to display as your tactical background card instead of the default Valorant agent.
                          </p>
                          <p className="text-[9px] text-[var(--cta-color)] font-mono uppercase mt-1">
                            LIMIT: MAX 200KB PNG/JPG/WEBP
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          <label className="px-3.5 py-2 bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.25)] hover:border-[var(--accent-color)] hover:bg-[rgba(var(--accent-color-rgb),0.2)] rounded font-heading text-[9px] text-[var(--accent-color)] tracking-wider text-glow-accent cursor-pointer transition-all duration-300">
                            UPLOAD CARD
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePlayerCardUpload}
                              className="hidden"
                            />
                          </label>
                          {user?.cardImage && (
                            <button
                              onClick={handleClearPlayerCard}
                              className="px-3.5 py-2 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 text-red-400 rounded text-[9px] font-heading tracking-wider transition-all duration-300 cursor-pointer"
                            >
                              CLEAR CUSTOM IMAGE
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* PLAYER DIRECTORY TAB */}
            {activeTab === "directory" && (
              <motion.div
                key="directory"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="glass rounded-xl p-5 border border-white/5">
                  <h3 className="text-xl font-heading font-black mb-4 tracking-wider">PLAYER DIRECTORY</h3>
                  
                  {/* Filter Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Search Username or Gamer Tag..."
                      value={dirSearch}
                      onChange={(e) => setDirSearch(e.target.value)}
                      className="bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans tracking-wide"
                    />
                    
                    <select
                      value={dirClassFilter}
                      onChange={(e) => setDirClassFilter(e.target.value)}
                      className="bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans"
                    >
                      <option value="All" className="bg-[#0a0015]">All Roles/Classes</option>
                      {["Duelist", "Initiator", "Controller", "Sentinel", "Flex"].map(role => (
                        <option key={role} value={role} className="bg-[#0a0015]">{role}</option>
                      ))}
                    </select>

                    <select
                      value={dirPlatformFilter}
                      onChange={(e) => setDirPlatformFilter(e.target.value)}
                      className="bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans"
                    >
                      <option value="All" className="bg-[#0a0015]">All Platforms</option>
                      {["PC", "Console", "Mobile"].map(plat => (
                        <option key={plat} value={plat} className="bg-[#0a0015]">{plat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Player Cards Display */}
                {loadingPlayers ? (
                  <div className="py-12 flex items-center justify-center">
                    <div className="w-10 h-10 border-t-2 border-r-2 border-[var(--accent-color)] rounded-full animate-spin neon-border-accent" />
                  </div>
                ) : filteredPlayers.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredPlayers.map(player => {
                      const isSelf = player.id === user.id;
                      const inSameTeam = teamInfo && player.teamId === teamInfo.id;
                      const hasSquad = player.teamId !== null && player.teamId !== undefined;
                      const alreadyInvited = sentInvites.some(inv => inv.receiverId === player.id);

                      return (
                        <div
                          key={player.id}
                          className="glass-card rounded-xl p-5 border border-white/5 flex flex-col justify-between gap-4 relative overflow-hidden group"
                        >
                          <div>
                            {/* Profile head */}
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--accent-color)] to-[var(--cta-color)] flex items-center justify-center text-xs font-bold font-heading">
                                {player.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-heading text-xs text-white font-bold flex flex-wrap items-center gap-1.5">
                                  <span>{player.username}</span>
                                  {isSelf && (
                                    <span className="text-[7px] font-heading tracking-wider bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.3)] text-[var(--accent-color)] px-1.5 py-0.5 rounded uppercase">
                                      YOU
                                    </span>
                                  )}
                                  {player.badges?.map((b: any) => {
                                    let badgeStyle = "bg-pink-500/10 text-pink-400 border-pink-500/20 shadow-[0_0_8px_rgba(255,0,212,0.15)]";
                                    if (b.theme === "red") badgeStyle = "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_8px_rgba(255,51,51,0.15)]";
                                    if (b.theme === "cyan") badgeStyle = "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_8px_rgba(0,243,255,0.15)]";
                                    if (b.theme === "gold") badgeStyle = "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_8px_rgba(255,170,0,0.15)]";
                                    if (b.theme === "amber") badgeStyle = "bg-orange-500/10 text-orange-400 border-orange-500/20 shadow-[0_0_8px_rgba(249,115,22,0.15)]";
                                    if (b.theme === "purple") badgeStyle = "bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_8px_rgba(168,85,247,0.15)]";

                                    return (
                                      <span
                                        key={b.name}
                                        title={b.tooltip}
                                        className={`text-[8px] font-heading tracking-wider px-1.5 py-0.5 border rounded flex items-center gap-0.5 cursor-help ${badgeStyle}`}
                                      >
                                        <span>{b.icon}</span>
                                        <span className="hidden sm:inline text-[7px]">{b.name.replace(/[^a-zA-Z0-9 ]/g, "").trim()}</span>
                                      </span>
                                    );
                                  })}
                                </div>
                                <p className="text-[9px] text-gray-500 font-mono tracking-wider">{player.gameInfo?.gameTag || "DEAUTH PLAYER"}</p>
                              </div>
                            </div>

                            {/* Gamer bio */}
                            <p className="text-[11px] text-gray-400 line-clamp-2 h-8 leading-relaxed font-sans">
                              {player.gameInfo?.bio || "No profile bio provided by player."}
                            </p>
                          </div>

                          <div className="space-y-3">
                            {/* Tags */}
                            <div className="flex gap-1.5 flex-wrap">
                              <span className={`text-[8px] font-heading tracking-wider uppercase px-2 py-0.5 border rounded-full bg-gradient-to-r ${roleColors[player.gameInfo?.favoriteClass || "Flex"]}`}>
                                {player.gameInfo?.favoriteClass || "Flex"}
                              </span>
                              <span className="text-[8px] font-heading tracking-wider uppercase px-2 py-0.5 border border-white/10 rounded-full bg-white/5 text-gray-400">
                                {player.gameInfo?.platform || "PC"}
                              </span>
                            </div>

                            {/* Invitation action button */}
                            {isSelf ? (
                              <button disabled className="w-full text-center bg-white/5 border border-white/5 rounded-lg py-2 text-[10px] font-heading tracking-wider text-gray-500 uppercase">
                                YOU
                              </button>
                            ) : inSameTeam ? (
                              <button disabled className="w-full text-center bg-green-500/10 border border-green-500/20 rounded-lg py-2 text-[10px] font-heading tracking-wider text-green-400 uppercase">
                                SQUAD MEMBER
                              </button>
                            ) : hasSquad ? (
                              <button disabled className="w-full text-center bg-white/5 border border-white/5 rounded-lg py-2 text-[10px] font-heading tracking-wider text-gray-600 uppercase">
                                ON ANOTHER SQUAD
                              </button>
                            ) : !teamInfo ? (
                              <button disabled className="w-full text-center bg-white/5 border border-white/5 rounded-lg py-2 text-[10px] font-heading tracking-wider text-gray-500 uppercase">
                                CREATE SQUAD TO INVITE
                              </button>
                            ) : !isOwner ? (
                              <button disabled className="w-full text-center bg-white/5 border border-white/5 rounded-lg py-2 text-[10px] font-heading tracking-wider text-gray-500 uppercase">
                                ONLY CAPTAIN CAN INVITE
                              </button>
                            ) : alreadyInvited ? (
                              <button disabled className="w-full text-center bg-[rgba(var(--accent-color-rgb),0.05)] border border-[rgba(var(--accent-color-rgb),0.1)] rounded-lg py-2 text-[10px] font-heading tracking-wider text-[var(--accent-color)] opacity-60 uppercase">
                                INVITATION PENDING
                              </button>
                            ) : (
                              <button
                                onClick={() => handleSendInvite(player.id)}
                                className="w-full text-center btn-primary rounded-lg py-2 text-[10px] font-heading tracking-wider cursor-pointer"
                              >
                                <span>INVITE TO SQUAD</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="glass rounded-xl p-12 text-center border border-white/5">
                    <p className="text-gray-500 text-sm font-heading tracking-wider">NO PLAYERS MATCH THE FILTER CRITERIA</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* MY TEAM TAB */}
            {activeTab === "team" && (
              <motion.div
                key="team"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                {/* Team Info Card */}
                {loadingTeam ? (
                  <div className="py-12 flex items-center justify-center">
                    <div className="w-10 h-10 border-t-2 border-r-2 border-[var(--accent-color)] rounded-full animate-spin neon-border-accent" />
                  </div>
                ) : teamInfo ? (
                  <div className="space-y-6">
                    {/* Team Details Banner */}
                    <div 
                      className="glass rounded-2xl p-6 sm:p-8 border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden bg-cover bg-center"
                      style={teamInfo.banner ? { backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.85), rgba(0,0,0,0.6)), url(${teamInfo.banner})` } : undefined}
                    >
                      <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-[var(--cta-color)] rounded-full blur-[100px] opacity-[0.03] pointer-events-none" />
                      <div className="flex flex-col sm:flex-row items-center gap-4 z-10">
                        {teamInfo.logo ? (
                          <img src={teamInfo.logo} alt={teamInfo.name} className="w-16 h-16 rounded-xl border border-[rgba(var(--accent-color-rgb),0.3)] object-cover shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.2)] shrink-0" />
                        ) : (
                          <div className="w-16 h-16 rounded-xl border border-dashed border-white/10 flex items-center justify-center text-2xl bg-black/40 text-gray-500 shrink-0">
                            🛡️
                          </div>
                        )}
                        <div>
                          <h4 className="text-[10px] font-heading tracking-[0.25em] text-[var(--accent-color)] uppercase mb-1">TEAM DESIGNATION</h4>
                          <h3 className="text-2xl sm:text-3xl font-heading font-black tracking-wide text-white">{teamInfo.name}</h3>
                          <p className="text-xs text-gray-500 mt-1 font-mono">ENCRYPTED ID: {teamInfo.id}</p>
                          
                          {/* Captain upload controls */}
                          <div className="flex gap-2 mt-3 flex-wrap">
                            {isOwner && (
                              <>
                                <label className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-[var(--accent-color)] hover:bg-[rgba(var(--accent-color-rgb),0.1)] rounded text-[8px] font-heading font-bold text-gray-300 tracking-wider text-glow-accent cursor-pointer transition-all duration-300">
                                  UPLOAD LOGO
                                  <input type="file" accept="image/*" onChange={handleTeamLogoUpload} className="hidden" />
                                </label>
                                <label className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-[var(--accent-color)] hover:bg-[rgba(var(--accent-color-rgb),0.1)] rounded text-[8px] font-heading font-bold text-gray-300 tracking-wider text-glow-accent cursor-pointer transition-all duration-300">
                                  UPLOAD BANNER
                                  <input type="file" accept="image/*" onChange={handleTeamBannerUpload} className="hidden" />
                                </label>
                              </>
                            )}
                            <button
                              onClick={() => {
                                setActiveChatTeamId(teamInfo.id);
                                fetchTeamChat(teamInfo.id);
                              }}
                              className="px-2.5 py-1 bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.3)] hover:bg-[rgba(var(--accent-color-rgb),0.25)] rounded text-[8px] font-heading font-bold text-[var(--accent-color)] tracking-wider text-glow-accent cursor-pointer transition-all duration-300 uppercase"
                            >
                              COMMUNICATE WITH MANAGER
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={handleLeaveOrDisbandTeam}
                        disabled={teamActionLoading}
                        className="px-4 py-2.5 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-heading font-bold tracking-widest cursor-pointer transition-all duration-300 z-10 shrink-0 self-end md:self-auto"
                      >
                        {isOwner ? "DISBAND SQUAD" : "LEAVE SQUAD"}
                      </button>
                    </div>

                    {/* Team Roster Grid */}
                    <div className="glass rounded-xl p-6 border border-white/5">
                      <h4 className="font-heading text-xs text-[var(--accent-color)] font-bold tracking-widest uppercase mb-6 text-glow-accent border-b border-white/5 pb-3">
                        SQUAD KØRE ({teamMembers.length}/5)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {Array.from({ length: 5 }).map((_, index) => {
                          const member = teamMembers[index];
                          if (member) {
                            const agentInfo = agentData[member.gameInfo?.mainAgent || "Jett"] || agentData.Jett;
                            return (
                              <div
                                key={member.id}
                                className="relative h-80 rounded-xl overflow-hidden glass border border-[rgba(var(--accent-color-rgb),0.15)] bg-gradient-to-b from-black/30 via-[#0e021a]/60 to-[#050008] transition-all duration-500 hover:border-[rgba(var(--accent-color-rgb),0.4)] hover:shadow-[0_0_35px_rgba(var(--accent-color-rgb),0.15)] group flex flex-col justify-between p-4"
                              >
                                {/* faint agent name in background */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.03] transition-opacity duration-300 group-hover:opacity-[0.05]">
                                  <span className="text-7xl font-heading font-black tracking-tighter uppercase font-mono">{agentInfo.name}</span>
                                </div>
                                {/* agent color glow */}
                                <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full blur-3xl opacity-20 bg-gradient-to-br ${roleColors[member.gameInfo?.favoriteClass || "Flex"]}`} />
                                
                                {/* agent portrait or custom card image */}
                                {member.cardImage ? (
                                  <img
                                    src={member.cardImage}
                                    alt={member.username}
                                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-90 group-hover:scale-[1.03] transition-all duration-500 pointer-events-none z-0"
                                  />
                                ) : (
                                  member.gameInfo?.mainAgent && agentData[member.gameInfo.mainAgent] && (
                                    <img
                                      src={agentData[member.gameInfo.mainAgent].portrait}
                                      alt={member.gameInfo.mainAgent}
                                      className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[75%] object-contain scale-100 group-hover:scale-[1.03] transition-all duration-500 pointer-events-none z-0"
                                    />
                                  )
                                )}

                                {/* card top details */}
                                <div className="relative z-10 flex justify-between items-start">
                                  <div className="max-w-[70%]">
                                    <h4 className="font-heading text-xs text-white font-bold tracking-wider truncate">{member.username}</h4>
                                    <p className="text-[8px] text-gray-500 font-mono tracking-widest truncate">{member.gameInfo?.gameTag}</p>
                                  </div>
                                  {member.id === teamInfo.ownerId ? (
                                    <span className="text-[7px] font-heading font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 rounded tracking-widest uppercase">
                                      CAPT
                                    </span>
                                  ) : isOwner ? (
                                    <button
                                      onClick={() => handleKickMember(member.id, member.username)}
                                      className="text-[7px] font-heading font-bold bg-red-500/20 border border-red-500/40 hover:bg-red-500/40 text-red-400 px-1.5 py-0.5 rounded tracking-widest uppercase cursor-pointer transition-all duration-300 animate-pulse hover:animate-none"
                                    >
                                      REMOVE
                                    </button>
                                  ) : (
                                    <span className="text-[7px] font-heading font-bold bg-white/5 border border-white/10 text-gray-400 px-1.5 py-0.5 rounded tracking-widest uppercase">
                                      SQUAD
                                    </span>
                                  )}
                                </div>

                                {/* card bottom details */}
                                <div className="relative z-10 flex justify-between items-end">
                                  <div className="space-y-1">
                                    <span className="text-[7px] font-heading tracking-wider uppercase text-gray-500 font-mono block">
                                      {member.gameInfo?.platform || "PC"}
                                    </span>
                                    <span className={`inline-block text-[8px] font-heading tracking-wider uppercase px-2 py-0.5 border rounded-full bg-gradient-to-r ${roleColors[member.gameInfo?.favoriteClass || "Flex"]}`}>
                                      {member.gameInfo?.favoriteClass || "Flex"}
                                    </span>
                                  </div>
                                  <span className="text-glow-accent font-heading text-xs font-black tracking-widest uppercase text-[var(--accent-color)]">
                                    {agentInfo.name}
                                  </span>
                                </div>
                              </div>
                            );
                          } else {
                            // empty slot
                            return (
                              <div
                                key={index}
                                onClick={() => {
                                  if (isOwner) {
                                    setActiveTab("directory");
                                  }
                                }}
                                className={`relative h-80 rounded-xl border border-dashed border-white/10 bg-black/10 flex flex-col items-center justify-center text-center p-4 transition-all duration-300 group ${
                                  isOwner ? "hover:border-[rgba(var(--accent-color-rgb),0.35)] cursor-pointer hover:bg-black/20" : ""
                                }`}
                              >
                                <div className="w-9 h-9 rounded-full border border-dashed border-white/10 flex items-center justify-center text-gray-500 text-sm group-hover:border-[var(--accent-color)]/30 group-hover:text-[var(--accent-color)] transition-colors duration-300">
                                  +
                                </div>
                                <h5 className="font-heading text-[10px] tracking-widest text-gray-500 group-hover:text-[var(--accent-color)] transition-colors duration-300 mt-3 uppercase">
                                  VACANT SPOT
                                </h5>
                                {isOwner && (
                                  <span className="text-[8px] font-heading tracking-wider text-gray-600 bg-white/5 border border-white/5 px-2 py-1 rounded mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    RECRUIT MEMBER
                                  </span>
                                )}
                              </div>
                            );
                          }
                        })}
                      </div>
                    </div>

                    {/* Sent Invites list */}
                    {isOwner && (
                      <div className="glass rounded-xl p-6 border border-white/5">
                        <h4 className="font-heading text-xs text-gray-400 font-bold tracking-widest uppercase mb-4">
                          SENT OUTSTANDING INVITATIONS
                        </h4>
                        {sentInvites.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {sentInvites.map(inv => (
                              <div key={inv.id} className="bg-white/5 p-3 rounded-lg border border-white/5 flex justify-between items-center">
                                <div>
                                  <p className="text-xs font-heading font-bold text-white">{inv.receiverUsername}</p>
                                  <p className="text-[8px] text-gray-500 font-mono mt-0.5">SENT: {new Date(inv.createdAt).toLocaleDateString()}</p>
                                </div>
                                <span className="text-[8px] font-heading font-bold tracking-wider text-[var(--accent-color)] border border-[rgba(var(--accent-color-rgb),0.2)] bg-[rgba(var(--accent-color-rgb),0.05)] px-2 py-1 rounded">
                                  PENDING
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-500 text-xs font-heading tracking-wide">NO ACTIVE INVITATIONS SENT OUT. BROWSE THE PLAYERS TAB TO INVITE SQUAD MEMBERS.</p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="max-w-md mx-auto space-y-6 py-6">
                    {/* Create Team Form Card */}
                    <div className="glass rounded-xl p-6 border border-white/5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-[var(--accent-color)] rounded-full blur-[80px] opacity-[0.03] pointer-events-none" />
                      <h3 className="text-xl font-heading font-black mb-1 tracking-wider uppercase">Establish a Squad</h3>
                      <p className="text-gray-500 text-xs mb-6">Found your KØRE to command. Once created, you will be able to recruit members directly from the directory.</p>
                      
                      {teamError && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-lg mb-4 font-sans">
                          {teamError}
                        </div>
                      )}

                      <form onSubmit={handleCreateTeam} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                            Squad Team Name
                          </label>
                          <input
                            type="text"
                            value={newTeamName}
                            onChange={(e) => setNewTeamName(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-3 outline-none transition-all duration-300 font-sans tracking-wide"
                            placeholder="eg: CYBER REAPERS"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={teamActionLoading}
                          className="btn-primary w-full cursor-pointer py-3 text-xs tracking-widest uppercase"
                        >
                          {teamActionLoading ? "CREATING STREAM..." : "INITIALIZE SQUAD"}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* MERCH STORE TAB */}
            {activeTab === "merch" && (
              <motion.div
                key="merch"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="text-center max-w-xl mx-auto mb-8">
                  <h3 className="text-2xl sm:text-3xl font-heading font-bold mb-2">
                    Official <span className="gradient-text">Merchandise</span>
                  </h3>
                  <p className="text-gray-500 text-xs">
                    Access portal-exclusive gear. Simulate pre-order credits transaction using neon staking channels.
                  </p>
                </div>

                {/* Lockdown Overlay Wrapper */}
                <div className="relative">
                  {/* Lockdown Overlay Panel */}
                  <div 
                    onClick={handleStoreLockClick}
                    className="absolute inset-0 z-40 bg-black/60 backdrop-blur-[6px] rounded-2xl flex flex-col items-center justify-center p-6 border border-white/5 cursor-pointer"
                  >
                    <motion.div
                      animate={storeShake ? { x: [-10, 10, -10, 10, -5, 5, -2, 2, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      className={`w-full max-w-md p-8 rounded-2xl border ${
                        storeShake 
                          ? "border-red-500 bg-red-950/10 shadow-[0_0_50px_rgba(239,68,68,0.2)]" 
                          : "border-[rgba(var(--accent-color-rgb),0.3)] bg-black/85 shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.12)]"
                      } relative overflow-hidden transition-all duration-300`}
                    >
                      {/* Telemetry decoration */}
                      <div className="absolute top-2 left-4 text-[7px] font-mono text-[var(--accent-color)] opacity-60">
                        SYSTEM: SECURITY LOCKDOWN // PORTAL_OFFLINE
                      </div>
                      <div className="absolute top-2 right-4 text-[7px] font-mono text-[var(--accent-color)] opacity-60">
                        SEC_ID: 9942
                      </div>

                      {/* Glowing Top Warning Denied Overlay */}
                      <AnimatePresence>
                        {storeDeniedVisible && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute inset-x-0 top-0 bg-red-500/20 border-b border-red-500/40 py-2.5 text-center z-50 flex items-center justify-center gap-1.5"
                          >
                            <span className="text-[9px] font-heading font-bold text-red-400 uppercase tracking-widest">
                              ⚠️ ACCESS LOCKDOWN // PRE-ORDERS OFFLINE
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Lock icon */}
                      <div className="w-14 h-14 rounded-full bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.2)] flex items-center justify-center mx-auto text-[var(--accent-color)] relative mb-4">
                        <div className="absolute inset-0 rounded-full border border-[rgba(var(--accent-color-rgb),0.3)] animate-ping opacity-35" />
                        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>

                      <div className="text-center space-y-2 mb-6">
                        <h3 className="text-sm font-heading font-black text-white uppercase tracking-widest text-glow-accent">
                          Coming Soon // Drop 01
                        </h3>
                        <p className="text-[9px] text-gray-400 font-sans max-w-xs mx-auto leading-relaxed">
                          Portal transactions are currently locked. Launch sequence initiating soon. Join our Discord to secure access codes.
                        </p>
                      </div>

                      {/* Countdown Board */}
                      <div className="grid grid-cols-4 gap-2 text-center max-w-xs mx-auto mb-6">
                        {[
                          { value: storeCountdown.days, label: "DAYS" },
                          { value: storeCountdown.hours, label: "HRS" },
                          { value: storeCountdown.minutes, label: "MIN" },
                          { value: storeCountdown.seconds, label: "SEC" }
                        ].map((item, idx) => (
                          <div key={idx} className="bg-white/5 border border-white/5 p-2 rounded-lg">
                            <span className="block text-lg font-heading font-black text-[var(--accent-color)] text-glow-accent">
                              {String(item.value).padStart(2, "0")}
                            </span>
                            <span className="block text-[6px] text-gray-500 font-mono tracking-wider">{item.label}</span>
                          </div>
                        ))}
                      </div>

                      {/* Discord CTA */}
                      <div className="text-center">
                        <a
                          href="https://discord.gg"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 px-5 py-2 bg-[rgba(var(--accent-color-rgb),0.1)] hover:bg-[rgba(var(--accent-color-rgb),0.2)] border border-[rgba(var(--accent-color-rgb),0.3)] hover:border-[var(--accent-color)] rounded-lg font-heading text-[8px] text-[var(--accent-color)] tracking-wider text-glow-accent transition-all duration-300 uppercase cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.094 13.094 0 0 1-1.873-.894.077.077 0 0 1-.008-.128c.126-.093.252-.19.372-.287a.075.075 0 0 1 .077-.011c3.92 1.793 8.18 1.793 12.061 0a.073.073 0 0 1 .078.009c.12.099.246.195.373.289a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
                          </svg>
                          REQUEST ACCESS CODES
                        </a>
                      </div>
                    </motion.div>
                  </div>

                  {/* Blurred Background Merch Grid */}
                  <div className="filter blur-[6px] opacity-40 select-none pointer-events-none space-y-6">
                    {/* Search / Filter Row */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/5 p-4 rounded-xl border border-white/5 mb-6">
                      <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-2 sm:pb-0">
                        {["All", "T-Shirts", "Hoodies", "Jackets", "Caps & Beanies", "Accessories"].map(cat => (
                          <button
                            key={cat}
                            type="button"
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-heading tracking-widest uppercase border ${
                              selectedCategory === cat
                                ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)] text-[var(--accent-color)]"
                                : "bg-black/20 border-white/10 text-gray-400"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <span className="text-[8px] font-heading font-bold tracking-wider text-gray-500 uppercase font-mono">SORT:</span>
                        <select
                          disabled
                          className="bg-black/40 border border-white/10 text-white text-[9px] font-heading tracking-wider uppercase rounded-lg px-3 py-2 outline-none"
                        >
                          <option>DEFAULT</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {(
                        (merchList && merchList.length > 0 ? merchList : merchItems)
                          .filter(item => selectedCategory === "All" || item.category === selectedCategory)
                          .slice(0, 8)
                      ).map((item, idx) => (
                        <div key={idx} className="glass-card rounded-xl overflow-hidden border border-white/5 flex flex-col justify-between group">
                          <div className={`aspect-[4/3] bg-gradient-to-br ${item.color} relative flex items-center justify-center overflow-hidden`}>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10" />
                            {item.image ? (
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover scale-100 z-0" />
                            ) : (
                              <span className="text-4xl font-heading font-black opacity-10 gradient-text z-0">KØRE</span>
                            )}
                            <div className="absolute top-3 left-3 z-20">
                              <span className="text-[8px] font-heading tracking-wider uppercase px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-gray-300">
                                EXCLUSIVE
                              </span>
                            </div>
                          </div>
                          <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                            <div>
                              <h4 className="font-heading text-xs text-white font-semibold tracking-wider mb-1 line-clamp-1">{item.name}</h4>
                              <p className="text-[10px] text-gray-500 line-clamp-2 h-7 font-sans leading-relaxed">{item.desc}</p>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-heading font-bold text-[var(--accent-color)]">{item.price}</span>
                              <button className="px-3 py-1.5 bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.25)] rounded font-heading text-[9px] text-[var(--accent-color)] tracking-wider">
                                STAKE CREDITS
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* EVENTS / TOURNAMENTS TAB */}
            {activeTab === "tournaments" && (
              <motion.div
                key="tournaments"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="text-center max-w-xl mx-auto mb-8">
                  <h3 className="text-2xl sm:text-3xl font-heading font-black mb-2 tracking-wider uppercase">
                    Championship <span className="gradient-text">Tournaments</span>
                  </h3>
                  <p className="text-gray-500 text-xs font-light">
                    Choose from our upcoming official events and secure your squad's reservation.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                  {(tournamentsList && tournamentsList.length > 0
                    ? tournamentsList
                    : [
                        { id: "champ-series", title: "KØRE Championship Series", prize: "₹10,000", date: "June 15, 2026", game: "Valorant", type: "Major", desc: "Our headline competitive series for elite teams." },
                        { id: "shadow-strike", title: "Shadow Strike Cup", prize: "₹5,000", date: "July 1, 2026", game: "Valorant", type: "Premium", desc: "A high-stakes tactical cup for intermediate to advanced squads." },
                        { id: "neon-collision", title: "Neon Collision", prize: "₹3,000", date: "July 20, 2026", game: "Valorant", type: "Weekly", desc: "Our weekly tournament to sharpen team synergy and rank points." },
                        { id: "proving-grounds", title: "Proving Grounds", prize: "₹50,000", date: "August 5, 2026", game: "Valorant", type: "Open", desc: "Open-entry bracket designed for newly formed teams." },
                      ]
                  ).map(event => {
                    const isRegistered = user?.registeredEvents?.includes(event.id);
                    return (
                      <div
                        key={event.id}
                        className="glass rounded-xl p-6 border border-white/5 flex flex-col justify-between hover:border-[rgba(var(--accent-color-rgb),0.3)] transition-all duration-300 relative overflow-hidden group"
                      >
                        <div className="absolute top-0 right-0 w-[120px] h-[120px] bg-[var(--accent-color)] rounded-full blur-[70px] opacity-[0.02] pointer-events-none" />
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-[9px] font-heading tracking-wider uppercase px-2.5 py-1 rounded-full bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.2)] text-[var(--accent-color)] text-glow-accent">
                              {event.type}
                            </span>
                            <span className="text-xl font-heading font-black gradient-text">
                              {event.prize}
                            </span>
                          </div>

                          <h4 className="font-heading text-base text-white font-bold mb-1">
                            {event.title}
                          </h4>
                          <p className="text-xs text-gray-500 mb-3 leading-relaxed font-sans">{event.desc}</p>

                          <div className="flex gap-4 text-[10px] text-gray-400 font-mono mb-6">
                            <div>
                              <span className="text-gray-600">GAME: </span>{event.game}
                            </div>
                            <div>
                              <span className="text-gray-600">DATE: </span>{event.date}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          {(event as any).bracket && (
                            <button
                              onClick={() => setViewBracketTournament(event)}
                              className="w-full py-2 rounded-lg text-[10px] font-heading tracking-widest uppercase border border-[rgba(var(--accent-color-rgb),0.25)] bg-[rgba(var(--accent-color-rgb),0.06)] text-[var(--accent-color)] hover:bg-[rgba(var(--accent-color-rgb),0.12)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              🏆 VIEW BRACKET
                            </button>
                          )}
                          <button
                            onClick={() => handleRegisterEvent(event.id)}
                            disabled={registeringEventId === event.id}
                            className={`w-full py-3 rounded-lg text-xs font-heading tracking-widest uppercase transition-all duration-300 cursor-pointer ${
                              isRegistered
                                ? "bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 font-bold"
                                : "btn-primary"
                            }`}
                          >
                            {registeringEventId === event.id ? (
                              <div className="flex items-center justify-center gap-2">
                                <div className="w-3.5 h-3.5 border-2 border-t-transparent border-white rounded-full animate-spin" />
                                <span>COMMITTING...</span>
                              </div>
                            ) : isRegistered ? (
                              <span>✓ REGISTERED</span>
                            ) : (
                              <span>REGISTER FOR EVENT</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ADMIN TAB */}
            {activeTab === "admin" && (user?.role === "admin" || user?.role === "management") && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="text-center max-w-xl mx-auto mb-6">
                  <h3 className="text-2xl sm:text-3xl font-heading font-black mb-2 tracking-wider uppercase">
                    {user?.role === "management" ? "Management" : "Admin"} <span className="gradient-text">Mainframe</span>
                  </h3>
                  <p className="text-gray-500 text-xs font-light">
                    {user?.role === "management"
                      ? "Direct access to player profiles and assigned squad communications."
                      : "Direct access to security locks, player profiles, and merchandise inventory."}
                  </p>
                </div>

                {/* Stats row */}
                {user?.role === "admin" && (
                  adminStats ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="glass rounded-xl p-5 border border-white/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--accent-color)] rounded-full blur-[60px] opacity-[0.02] pointer-events-none" />
                        <p className="text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-1">TOTAL PLAYERS</p>
                        <h4 className="text-2xl font-heading font-black text-white">{adminStats.totalPlayers}</h4>
                      </div>
                      <div className="glass rounded-xl p-5 border border-white/5 relative overflow-hidden flex flex-col justify-between min-h-[90px]">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-green-500 rounded-full blur-[60px] opacity-[0.02] pointer-events-none" />
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <p className="text-[10px] font-heading tracking-widest text-gray-500 uppercase">REVENUE GENERATED</p>
                            <button
                              onClick={() => {
                                if (isEditingRevenue) {
                                  setIsEditingRevenue(false);
                                } else {
                                  setEditRevenueValue(String(adminStats.totalRevenue || 0));
                                  setIsEditingRevenue(true);
                                }
                              }}
                              className="text-[8px] font-heading text-[var(--accent-color)] hover:text-white uppercase tracking-wider cursor-pointer transition-all border border-[rgba(var(--accent-color-rgb),0.3)] hover:border-[var(--accent-color)] bg-[rgba(var(--accent-color-rgb),0.05)] px-1.5 py-0.5 rounded font-mono"
                            >
                              {isEditingRevenue ? "Cancel" : "✏️ Edit"}
                            </button>
                          </div>
                          
                          {isEditingRevenue ? (
                            <div className="flex items-center gap-1.5 mt-1 z-10 relative">
                              <span className="text-xs font-heading text-green-400">₹</span>
                              <input
                                type="number"
                                value={editRevenueValue}
                                onChange={(e) => setEditRevenueValue(e.target.value)}
                                className="w-24 bg-black/50 border border-white/10 text-green-400 text-[11px] rounded px-2 py-1 outline-none font-mono focus:border-green-500"
                              />
                              <button
                                onClick={handleUpdateRevenue}
                                disabled={updatingRevenue}
                                className="px-2.5 py-1 bg-green-500/20 border border-green-500/50 text-green-400 text-[10px] rounded font-heading cursor-pointer hover:bg-green-500 hover:text-white transition-all disabled:opacity-50"
                              >
                                {updatingRevenue ? "..." : "✓"}
                              </button>
                            </div>
                          ) : (
                            <h4 className="text-2xl font-heading font-black text-green-400">₹{(adminStats.totalRevenue || 0).toLocaleString()}</h4>
                          )}
                        </div>
                      </div>
                      <div className="glass rounded-xl p-5 border border-white/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--cta-color)] rounded-full blur-[60px] opacity-[0.02] pointer-events-none" />
                        <p className="text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-1">ACTIVE COUPONS</p>
                        <h4 className="text-2xl font-heading font-black text-[var(--cta-color)] text-glow-cta">{adminStats.activeCoupons}</h4>
                      </div>
                    </div>
                  ) : (
                    <div className="py-6 text-center">
                      <div className="w-5 h-5 border-2 border-t-transparent border-[var(--accent-color)] rounded-full animate-spin mx-auto" />
                    </div>
                  )
                )}

                {/* Player Management Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Manage Players */}
                  <div className="glass rounded-xl p-6 border border-white/5 lg:col-span-2 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
                        Player Registry
                      </h4>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          placeholder="SEARCH USERNAME OR EMAIL..."
                          value={adminSearch}
                          onChange={(e) => setAdminSearch(e.target.value)}
                          className="bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-[10px] rounded-lg px-3 py-2 outline-none font-sans max-w-xs w-full"
                        />
                        <button
                          onClick={downloadPlayerRegistry}
                          title="Download player registry as CSV/Excel"
                          className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/20 hover:border-emerald-500/50 text-emerald-400 rounded-lg text-[9px] font-heading tracking-wider uppercase transition-all duration-300 cursor-pointer"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          EXPORT
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                      {adminPlayers
                        .filter(p =>
                          p.username.toLowerCase().includes(adminSearch.toLowerCase()) ||
                          p.email.toLowerCase().includes(adminSearch.toLowerCase())
                        )
                        .map(player => (
                          <div key={player.id} className="bg-white/5 p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent-color)] to-[var(--cta-color)] flex items-center justify-center font-bold text-xs uppercase text-white">
                                {player.username.charAt(0)}
                              </div>
                              <div>
                                <p className="text-xs font-heading font-bold text-white">{player.username}</p>
                                <p className="text-[9px] text-gray-500 font-mono">{player.email} | {player.phoneNumber || "NO PHONE"}</p>
                                <p className="text-[8px] text-gray-400 font-sans mt-0.5 uppercase tracking-wider">
                                  {player.gameInfo?.gameTag ? `TAG: ${player.gameInfo.gameTag}` : "UNBOARDED PLAYER"}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setEditingPlayer(player)}
                                className="px-2.5 py-1.5 bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-400 rounded text-[9px] font-heading font-bold cursor-pointer transition-all"
                              >
                                EDIT
                              </button>
                              {user?.role === "admin" && (
                                <button
                                  onClick={() => handleAdminKickPlayer(player.id, player.username)}
                                  className="px-2.5 py-1.5 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 rounded text-[9px] font-heading font-bold cursor-pointer transition-all"
                                >
                                  KICK
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Right Column: Coupon Generator (Admin) or Managed Squads (Management) */}
                  {user?.role === "admin" ? (
                    <div className="space-y-6">
                      {/* Tournament Coupons */}
                      <div className="glass rounded-xl p-6 border border-white/5 space-y-4">
                        <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
                          Tournament Coupons
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[9px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                              Coupon Bypass Code
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="E.G. KORE-100-FREE"
                                value={newCouponCode}
                                onChange={(e) => setNewCouponCode(e.target.value)}
                                className="flex-1 bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-[10px] rounded-lg px-3 py-2 outline-none font-sans uppercase"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
                                  setNewCouponCode(`KORE-100-${rand}`);
                                }}
                                className="px-2.5 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded text-[9px] font-heading transition-all cursor-pointer"
                              >
                                GEN
                              </button>
                            </div>
                          </div>

                          <button
                            onClick={handleAdminCreateCoupon}
                            className="btn-primary w-full py-2.5 text-[9px] font-heading tracking-wider"
                          >
                            CREATE ACCESS COUPON
                          </button>
                        </div>

                        <div className="border-t border-white/5 pt-4">
                          <p className="text-[10px] font-heading font-bold text-gray-400 mb-3 uppercase">ACTIVE CODES</p>
                          <div className="space-y-2 max-h-[180px] overflow-y-auto">
                            {adminCoupons.map(c => (
                              <div key={c.code} className="bg-black/30 p-2.5 rounded-lg border border-white/5 flex justify-between items-center text-[10px]">
                                <span className="font-mono text-[var(--accent-color)] font-bold">{c.code}</span>
                                <button
                                  onClick={() => handleAdminDeleteCoupon(c.code)}
                                  className="text-red-400 hover:text-red-300 font-heading cursor-pointer text-[8px] uppercase tracking-wider"
                                >
                                  DELETE
                                </button>
                              </div>
                            ))}
                            {adminCoupons.length === 0 && (
                              <p className="text-gray-600 text-[10px] text-center font-mono py-2 uppercase">NO ACTIVE COUPONS</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Squad Assignments */}
                      <div className="glass rounded-xl p-6 border border-white/5 space-y-4">
                        <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
                          Squad Assignments
                        </h4>
                        <p className="text-gray-500 text-[10px] font-sans leading-relaxed">
                          Assign a management member to any squad to manage their query chat portal.
                        </p>
                        
                        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                          {adminTeams.map((team) => (
                            <div key={team.id} className="bg-white/5 rounded-xl border border-white/5 p-4 space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="font-heading text-xs font-bold text-white uppercase tracking-wider">{team.name}</h5>
                                  <p className="text-[9px] text-gray-500 font-mono mt-0.5">Captain: {team.ownerName || "Unknown"}</p>
                                  <p className="text-[9px] text-gray-400 font-sans mt-0.5">Manager: <span className="text-[var(--accent-color)] font-bold">{team.managerName || "Unassigned"}</span></p>
                                </div>
                              </div>
                              
                              <div className="space-y-1">
                                <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1 font-mono">Assign Manager</label>
                                <select
                                  value={team.managerId || ""}
                                  onChange={(e) => handleAssignTeamManager(team.id, e.target.value)}
                                  className="w-full bg-black/40 border border-white/10 text-white text-[10px] rounded px-2 py-1 outline-none focus:border-[var(--accent-color)] font-sans"
                                >
                                  <option value="" className="bg-[#050008]">Unassigned</option>
                                  {availableManagers.map((m) => (
                                    <option key={m.id} value={m.id} className="bg-[#050008]">{m.username} ({m.email})</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          ))}
                          {adminTeams.length === 0 && (
                            <p className="text-gray-500 text-xs italic font-sans py-4 text-center">No squads registered.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : user?.role === "management" ? (
                    <div className="glass rounded-xl p-6 border border-white/5 space-y-4">
                      <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
                        Managed Squads
                      </h4>
                      <p className="text-gray-500 text-[10px] font-sans leading-relaxed">
                        Below are the teams assigned to you. Open their query chat to respond to their questions.
                      </p>
                      
                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                        {adminTeams.map((team) => (
                          <div key={team.id} className="bg-white/5 rounded-xl border border-white/5 p-4 space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-heading text-xs font-bold text-white uppercase tracking-wider">{team.name}</h5>
                                <p className="text-[9px] text-gray-500 font-mono mt-0.5">Members: {(team.members || []).length}</p>
                              </div>
                              <span className="text-[7px] font-heading bg-[var(--accent-color)]/10 border border-[var(--accent-color)]/30 text-[var(--accent-color)] px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">
                                ASSIGNED
                              </span>
                            </div>
                            
                            <button
                              onClick={() => {
                                setActiveChatTeamId(team.id);
                                fetchTeamChat(team.id);
                              }}
                              className="btn-primary w-full py-2 text-[9px] font-heading tracking-wider cursor-pointer"
                            >
                              OPEN QUERY CHAT
                            </button>
                          </div>
                        ))}
                        {adminTeams.length === 0 && (
                          <p className="text-gray-500 text-xs italic font-sans py-4 text-center">No squads assigned to you.</p>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Tournament Creation and Merchandise Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Tournaments Management */}
                  {user?.role === "admin" && (
                    <div className="glass rounded-xl p-6 border border-white/5 space-y-4">
                    <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">
                      {editingTournamentId ? "Edit Tournament" : "Tournaments Setup"}
                    </h4>
                    
                    <form onSubmit={handleAdminCreateTournament} className="space-y-3 font-sans">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Title</label>
                          <input
                            type="text"
                            required
                            placeholder="Championship"
                            value={tTitle}
                            onChange={(e) => setTTitle(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Prize pool</label>
                          <input
                            type="text"
                            required
                            placeholder="₹10,000"
                            value={tPrize}
                            onChange={(e) => setTPrize(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Date</label>
                          <input
                            type="text"
                            required
                            placeholder="June 15, 2026"
                            value={tDate}
                            onChange={(e) => setTDate(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Game</label>
                          <input
                            type="text"
                            required
                            placeholder="Valorant"
                            value={tGame}
                            onChange={(e) => setTGame(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Type</label>
                          <select
                            value={tType}
                            onChange={(e) => setTType(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          >
                            <option value="Major" className="bg-[#050008]">Major</option>
                            <option value="Premium" className="bg-[#050008]">Premium</option>
                            <option value="Weekly" className="bg-[#050008]">Weekly</option>
                            <option value="Open" className="bg-[#050008]">Open</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Description</label>
                        <textarea
                          placeholder="Event description..."
                          rows={2}
                          value={tDesc}
                          onChange={(e) => setTDesc(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)] resize-none"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="btn-primary flex-1 py-2 text-[9px] font-heading tracking-wider cursor-pointer"
                        >
                          {editingTournamentId ? "UPDATE TOURNAMENT" : "CREATE TOURNAMENT"}
                        </button>
                        {editingTournamentId && (
                          <button
                            type="button"
                            onClick={handleCancelEditTournament}
                            className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg text-[9px] font-heading tracking-wider cursor-pointer transition-all"
                          >
                            CANCEL
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="border-t border-white/5 pt-4">
                      <p className="text-[10px] font-heading font-bold text-gray-400 mb-3 uppercase">ACTIVE TOURNAMENTS</p>
                      <div className="space-y-2 max-h-[180px] overflow-y-auto">
                        {tournamentsList.map(t => (
                          <div key={t.id} className="bg-black/30 p-2.5 rounded-lg border border-white/5 flex justify-between items-center text-[10px]">
                            <div>
                              <p className="font-heading text-white font-semibold">{t.title}</p>
                              <p className="text-[8px] text-gray-500 font-mono">{t.type} | {t.prize} | {t.date}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <button
                                onClick={() => handleEditTournamentClick(t)}
                                className="text-[var(--accent-color)] hover:text-white font-heading cursor-pointer text-[8px] uppercase tracking-wider"
                              >
                                EDIT
                              </button>
                              <button
                                onClick={() => handleAdminDeleteTournament(t.id)}
                                className="text-red-400 hover:text-red-300 font-heading cursor-pointer text-[8px] uppercase tracking-wider"
                              >
                                DELETE
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  )}

                  {/* Championship Bracket Builder */}
                  {(user?.role === "admin" || user?.role === "management") && (
                    <div className="glass rounded-xl p-6 border border-white/5 md:col-span-2 space-y-5">
                    <div className="flex items-center justify-between">
                      <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <span className="text-[var(--accent-color)]">🏆</span> Championship Bracket Builder
                      </h4>
                      {bracketSaved && <span className="text-[9px] font-mono text-emerald-400 tracking-wider animate-pulse">✓ SAVED TO FIRESTORE</span>}
                    </div>

                    {/* Step 1: Select tournament + team count */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Select Tournament</label>
                        <select
                          value={bracketTournamentId}
                          onChange={(e) => loadExistingBracket(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-[var(--accent-color)] font-sans"
                        >
                          <option value="" className="bg-[#050008]">-- Choose Tournament --</option>
                          {tournamentsList.map(t => (
                            <option key={t.id} value={t.id} className="bg-[#050008]">
                              {t.title} {t.bracket ? "✓" : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Format</label>
                        <div className="flex gap-2">
                          {([4, 8] as const).map(n => (
                            <button
                              key={n}
                              onClick={() => { setBracketTeamCount(n); setBracketSlots(Array(n).fill("")); setBracketMatches([]); }}
                              className={`flex-1 py-2 rounded-lg text-[10px] font-heading tracking-wider border transition-all duration-200 cursor-pointer ${bracketTeamCount === n ? "bg-[rgba(var(--accent-color-rgb),0.15)] border-[var(--accent-color)] text-[var(--accent-color)]" : "bg-black/30 border-white/10 text-gray-400 hover:border-white/20"}`}
                            >
                              {n} Teams
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Step 2: Seed Teams */}
                    {bracketTournamentId && (
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-2">Seed Teams — Pull from Registered or Type Manually</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {Array(bracketTeamCount).fill(0).map((_, i) => (
                            <div key={i} className="relative">
                              <span className="absolute -top-1.5 -left-1 text-[7px] font-mono text-[var(--accent-color)] bg-[#050008] px-1">#{i + 1}</span>
                              <input
                                list={`teams-datalist-${i}`}
                                placeholder={`Team ${i + 1}`}
                                value={bracketSlots[i] || ""}
                                onChange={(e) => {
                                  const s = [...bracketSlots];
                                  s[i] = e.target.value;
                                  setBracketSlots(s);
                                }}
                                className="w-full bg-black/40 border border-white/10 text-white text-[10px] rounded-lg px-2.5 py-2 outline-none focus:border-[var(--accent-color)] font-sans"
                              />
                              <datalist id={`teams-datalist-${i}`}>
                                {adminTeams.map((t: any) => (
                                  <option key={t.id} value={t.name} />
                                ))}
                              </datalist>
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={generateBracket}
                          className="mt-3 btn-primary px-6 py-2 text-[10px] font-heading tracking-wider cursor-pointer"
                        >
                          ⚡ GENERATE BRACKET
                        </button>
                      </div>
                    )}

                    {/* Step 3: Live Bracket Display */}
                    {bracketMatches.length > 0 && (
                      <div className="space-y-4 border-t border-white/5 pt-4">
                        <p className="text-[10px] font-heading font-bold text-gray-400 uppercase tracking-wider">Bracket — Edit Matches, Set Winners & Schedule</p>

                        {(bracketTeamCount === 8
                          ? ["Quarter-Final", "Semi-Final", "Final"]
                          : ["Semi-Final", "Final"]
                        ).map(round => (
                          <div key={round}>
                            <p className="text-[9px] font-mono text-[var(--accent-color)] uppercase tracking-widest mb-2 flex items-center gap-2">
                              <span className="h-[1px] flex-1 bg-[rgba(var(--accent-color-rgb),0.2)]" />
                              {round}
                              <span className="h-[1px] flex-1 bg-[rgba(var(--accent-color-rgb),0.2)]" />
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {bracketMatches.filter(m => m.round === round).map(match => (
                                <div key={match.id} className="bg-black/40 border border-white/8 rounded-xl p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-mono text-gray-600 uppercase">{match.id}</span>
                                    {match.winner && (
                                      <span className="text-[8px] font-heading text-emerald-400 tracking-wider">🏆 {match.winner}</span>
                                    )}
                                  </div>

                                  {/* Team 1 */}
                                  <div className="flex items-center gap-2">
                                    <input
                                      value={match.team1}
                                      onChange={(e) => updateMatchTeam(match.id, "team1", e.target.value)}
                                      className={`flex-1 bg-black/30 border text-[10px] rounded px-2 py-1.5 outline-none font-sans text-white ${match.winner === match.team1 ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 focus:border-[var(--accent-color)]"}`}
                                      placeholder="Team 1"
                                    />
                                    <input
                                      value={match.score1 || ""}
                                      onChange={(e) => updateMatchScore(match.id, "score1", e.target.value)}
                                      placeholder="SC"
                                      className="w-10 bg-black/30 border border-white/10 text-[10px] text-center rounded px-1 py-1.5 outline-none font-mono text-white focus:border-[var(--accent-color)]"
                                    />
                                    <button
                                      onClick={() => setBracketWinner(match.id, match.team1)}
                                      disabled={!match.team1 || match.team1.startsWith("Winner of")}
                                      className={`px-2 py-1.5 rounded text-[8px] font-heading tracking-wide border transition-all cursor-pointer ${match.winner === match.team1 ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-gray-500 hover:border-white/20 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"}`}
                                    >
                                      WIN
                                    </button>
                                  </div>

                                  {/* Team 2 */}
                                  <div className="flex items-center gap-2">
                                    <input
                                      value={match.team2}
                                      onChange={(e) => updateMatchTeam(match.id, "team2", e.target.value)}
                                      className={`flex-1 bg-black/30 border text-[10px] rounded px-2 py-1.5 outline-none font-sans text-white ${match.winner === match.team2 ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 focus:border-[var(--accent-color)]"}`}
                                      placeholder="Team 2"
                                    />
                                    <input
                                      value={match.score2 || ""}
                                      onChange={(e) => updateMatchScore(match.id, "score2", e.target.value)}
                                      placeholder="SC"
                                      className="w-10 bg-black/30 border border-white/10 text-[10px] text-center rounded px-1 py-1.5 outline-none font-mono text-white focus:border-[var(--accent-color)]"
                                    />
                                    <button
                                      onClick={() => setBracketWinner(match.id, match.team2)}
                                      disabled={!match.team2 || match.team2.startsWith("Winner of")}
                                      className={`px-2 py-1.5 rounded text-[8px] font-heading tracking-wide border transition-all cursor-pointer ${match.winner === match.team2 ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-gray-500 hover:border-white/20 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"}`}
                                    >
                                      WIN
                                    </button>
                                  </div>

                                  {/* Schedule */}
                                  <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                                    <span className="text-[7px] font-mono text-gray-600 uppercase shrink-0">🕐 Scheduled:</span>
                                    <input
                                      type="datetime-local"
                                      value={match.scheduledAt || ""}
                                      onChange={(e) => updateMatchSchedule(match.id, e.target.value)}
                                      className="flex-1 bg-black/30 border border-white/10 text-[9px] text-gray-300 rounded px-2 py-1 outline-none focus:border-[var(--accent-color)] font-mono"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}

                        <button
                          onClick={saveBracket}
                          disabled={bracketSaving}
                          className="w-full btn-primary py-2.5 text-[10px] font-heading tracking-widest cursor-pointer disabled:opacity-50"
                        >
                          {bracketSaving ? "SAVING..." : bracketSaved ? "✓ BRACKET SAVED — CLICK TO UPDATE" : "💾 SAVE BRACKET TO FIRESTORE"}
                        </button>
                      </div>
                    )}
                  </div>
                  )}

                  {/* Merchandise Management */}
                  {user?.role === "admin" && (
                    <div className="glass rounded-xl p-6 border border-white/5 space-y-4">
                    <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">
                      Merchandise Inventory
                    </h4>
                    
                    <form onSubmit={handleAdminCreateMerch} className="space-y-3 font-sans">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Item Name</label>
                          <input
                            type="text"
                            required
                            placeholder="KØRE Pro Jersey"
                            value={mName}
                            onChange={(e) => setMName(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Price (INR)</label>
                          <input
                            type="text"
                            required
                            placeholder="₹1,499"
                            value={mPrice}
                            onChange={(e) => setMPrice(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Designation Code</label>
                          <input
                            type="text"
                            required
                            placeholder="TS-JERSEY"
                            value={mCode}
                            onChange={(e) => setMCode(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Gradient Theme Class</label>
                          <select
                            value={mColor}
                            onChange={(e) => setMColor(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          >
                            <option value="from-gray-950 to-purple-950/20" className="bg-[#050008]">Purple Shadow</option>
                            <option value="from-gray-950 to-gray-900" className="bg-[#050008]">Stealth Grey</option>
                            <option value="from-purple-950/30 to-black" className="bg-[#050008]">Deep Violet</option>
                            <option value="from-gray-900 to-black" className="bg-[#050008]">Pure Onyx</option>
                          </select>
                        </div>
                      </div>

                      {/* Category and Preset Image Selectors */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Category</label>
                          <select
                            value={mCategory}
                            onChange={(e) => setMCategory(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          >
                            <option value="T-Shirts" className="bg-[#050008]">T-Shirts</option>
                            <option value="Hoodies" className="bg-[#050008]">Hoodies</option>
                            <option value="Jackets" className="bg-[#050008]">Jackets</option>
                            <option value="Caps & Beanies" className="bg-[#050008]">Caps & Beanies</option>
                            <option value="Accessories" className="bg-[#050008]">Accessories</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Preset Image</label>
                          <select
                            value={mImage.startsWith("data:") ? "custom" : mImage}
                            onChange={(e) => {
                              if (e.target.value !== "custom") {
                                setMImage(e.target.value);
                              }
                            }}
                            className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)]"
                          >
                            <option value="/merch/ts_classic.png" className="bg-[#050008]">Tee Classic</option>
                            <option value="/merch/ts_back.png" className="bg-[#050008]">Tee Back Print</option>
                            <option value="/merch/ts_brush.png" className="bg-[#050008]">Tee Brush Stroke</option>
                            <option value="/merch/ts_lightning.png" className="bg-[#050008]">Tee Lightning</option>
                            <option value="/merch/hd_classic.png" className="bg-[#050008]">Hoodie Classic</option>
                            <option value="/merch/hd_back.png" className="bg-[#050008]">Hoodie Back Print</option>
                            <option value="/merch/jk_bomber.png" className="bg-[#050008]">Bomber Jacket</option>
                            <option value="/merch/cp_snapback.png" className="bg-[#050008]">Snapback Cap</option>
                            <option value="/merch/arm_sleeve.png" className="bg-[#050008]">Arm Sleeve</option>
                            <option value="/merch/bottle.png" className="bg-[#050008]">Water Bottle</option>
                            <option value="/merch/mousepad.png" className="bg-[#050008]">Mousepad</option>
                            <option value="/merch/backpack.png" className="bg-[#050008]">Backpack</option>
                            {mImage.startsWith("data:") && <option value="custom" className="bg-[#050008]">Custom Upload</option>}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Description</label>
                        <textarea
                          placeholder="Describe the product details..."
                          rows={2}
                          value={mDesc}
                          onChange={(e) => setMDesc(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 text-white text-xs rounded px-2.5 py-1.5 outline-none focus:border-[var(--accent-color)] resize-none"
                        />
                      </div>

                      {/* Image Upload field and preview */}
                      <div className="grid grid-cols-3 gap-3 items-center">
                        <div className="col-span-2">
                          <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Upload Photo (Max 200KB)</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleMerchImageUpload}
                            className="w-full bg-black/40 border border-white/10 text-white text-[10px] rounded px-2.5 py-1 outline-none focus:border-[var(--accent-color)] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[9px] file:font-heading file:bg-[rgba(var(--accent-color-rgb),0.1)] file:text-[var(--accent-color)] cursor-pointer"
                          />
                        </div>
                        <div className="flex justify-center pt-2">
                          <div className="w-10 h-10 rounded border border-white/10 overflow-hidden flex items-center justify-center bg-black/50">
                            {mImage ? (
                              <img src={mImage} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-[8px] text-gray-600 font-mono">NO IMG</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn-primary w-full py-2 text-[9px] font-heading tracking-wider"
                      >
                        ADD INVENTORY ITEM
                      </button>
                    </form>

                    <div className="border-t border-white/5 pt-4">
                      <p className="text-[10px] font-heading font-bold text-gray-400 mb-3 uppercase">ACTIVE PRODUCTS</p>
                      <div className="space-y-2 max-h-[180px] overflow-y-auto">
                        {merchList.map(m => (
                          <div key={m.id} className="bg-black/30 p-2.5 rounded-lg border border-white/5 flex justify-between items-center text-[10px]">
                            <div>
                              <p className="font-heading text-white font-semibold">{m.name}</p>
                              <p className="text-[8px] text-gray-500 font-mono">{m.code} | {m.price}</p>
                            </div>
                            <button
                              onClick={() => handleAdminDeleteMerch(m.id)}
                              className="text-red-400 hover:text-red-300 font-heading cursor-pointer text-[8px] uppercase tracking-wider shrink-0"
                            >
                              DELETE
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ENQUIRIES TAB */}
            {activeTab === "enquiries" && (user?.role === "admin" || user?.role === "management") && (
              <motion.div
                key="enquiries"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="text-center max-w-xl mx-auto mb-6">
                  <h3 className="text-2xl sm:text-3xl font-heading font-black mb-2 tracking-wider uppercase">
                    Transmission <span className="gradient-text">Enquiries</span>
                  </h3>
                  <p className="text-gray-500 text-xs font-light">
                    Monitor inbound queries, job requests, and portal transmissions.
                  </p>
                </div>

                <div className="glass rounded-xl p-6 border border-white/5 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
                      Inbound Packets
                    </h4>
                    <button
                      onClick={fetchEnquiries}
                      className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-white cursor-pointer transition-all flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-wider"
                      title="Sync Feed"
                    >
                      <svg className={`w-3.5 h-3.5 ${loadingEnquiries ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3-3 3 3" />
                      </svg>
                      {loadingEnquiries ? "SYNCING..." : "SYNC FEED"}
                    </button>
                  </div>

                  {loadingEnquiries ? (
                    <div className="py-12 flex justify-center items-center">
                      <div className="w-8 h-8 border-2 border-t-transparent border-[var(--accent-color)] rounded-full animate-spin" />
                    </div>
                  ) : enquiriesList.length === 0 ? (
                    <div className="py-16 text-center text-gray-500 font-sans">
                      <span className="text-3xl block mb-3">📬</span>
                      <p className="font-heading text-xs uppercase tracking-wider">NO ACTIVE TRANSMISSIONS DETECTED</p>
                      <p className="text-[10px] mt-1.5 text-gray-600">All channels quiet. Inbound data queue empty.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {enquiriesList.map((enq) => {
                        const isJoinKore = enq.subject === "Join KØRE";
                        return (
                          <div key={enq.id} className="relative glass-card border border-white/5 rounded-xl p-5 space-y-3 shadow-md hover:border-white/10 transition-all duration-300">
                            {/* Dismiss button */}
                            <button
                              onClick={() => handleDeleteEnquiry(enq.id)}
                              className="absolute top-4 right-4 text-[9px] font-heading tracking-wider border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/20 px-2 py-1 rounded cursor-pointer transition-all uppercase"
                            >
                              DISMISS
                            </button>

                            <div className="flex flex-wrap items-center gap-2">
                              {/* Subject Badge */}
                              <span className={`text-[8px] font-heading font-semibold tracking-wider uppercase px-2.5 py-1 rounded ${
                                isJoinKore
                                  ? "bg-[rgba(var(--accent-color-rgb),0.15)] text-[var(--accent-color)] border border-[rgba(var(--accent-color-rgb),0.25)] text-glow-accent"
                                  : "bg-purple-950/20 text-purple-300 border border-purple-800/20"
                              }`}>
                                {enq.subject}
                              </span>

                              <span className="text-[9px] font-mono text-gray-500">
                                {new Date(enq.createdAt).toLocaleString("en-IN")}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div>
                                <span className="text-gray-500 uppercase text-[9px] font-mono tracking-wider">Sender Name: </span>
                                <span className="text-white font-semibold font-sans">{enq.name}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 uppercase text-[9px] font-mono tracking-wider">Email Address: </span>
                                <a href={`mailto:${enq.email}`} className="text-[var(--accent-color)] hover:underline font-mono">{enq.email}</a>
                              </div>
                            </div>

                            {isJoinKore && (enq.role || enq.portfolio) && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-black/30 border border-white/5 p-3 rounded-lg">
                                {enq.role && (
                                  <div>
                                    <span className="text-gray-500 uppercase text-[9px] font-mono tracking-wider">Targeted Role: </span>
                                    <span className="text-emerald-400 font-semibold font-heading tracking-wide uppercase text-[10px]">{enq.role}</span>
                                  </div>
                                )}
                                {enq.portfolio && (
                                  <div>
                                    <span className="text-gray-500 uppercase text-[9px] font-mono tracking-wider">Portfolio Link: </span>
                                    <a
                                      href={enq.portfolio.startsWith("http") ? enq.portfolio : `https://${enq.portfolio}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-cyan-400 hover:text-cyan-300 hover:underline font-mono break-all"
                                    >
                                      {enq.portfolio}
                                    </a>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="border-t border-white/5 pt-3">
                              <span className="block text-[8px] font-mono tracking-widest text-gray-600 uppercase mb-1">TRANSMISSION STREAM</span>
                              <p className="text-gray-300 font-sans text-[11px] leading-relaxed whitespace-pre-wrap select-text">
                                {enq.message}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* PRINCESS PANEL TAB */}
            {activeTab === "pookie" && user?.role === "princess" && (
              <motion.div
                key="pookie"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="text-center max-w-xl mx-auto mb-6">
                  <h3 className="text-2xl sm:text-3xl font-heading font-black mb-2 tracking-wider uppercase text-pink-500 drop-shadow-[0_0_15px_rgba(255,0,212,0.4)]">
                    👑 Server Princess <span className="text-white">Panel</span> 🎀
                  </h3>
                  <p className="text-gray-400 text-xs font-light font-mono uppercase tracking-wider">
                    Mainframe Telemetry: Access Restricted to Spicyeee and Central Command.
                  </p>
                </div>

                {/* Grid of Toggles and Broadcast forms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left: Toggles & Settings */}
                  <div className="glass border border-pink-500/20 rounded-xl p-6 space-y-6 shadow-[0_0_20px_rgba(255,0,212,0.05)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 blur-2xl rounded-full" />
                    <h4 className="font-heading text-xs font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3 flex items-center gap-2">
                      <span className="text-pink-500">✦</span> Princess Blessings Control
                    </h4>

                    <div className="space-y-4">
                      {/* Heart Rain Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            💖 Hearts Rain Overlay
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Toggle falling neon heart particle streams.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ heartsRain: !pookieSettings?.heartsRain })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.heartsRain ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.heartsRain ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* Pink Theme Lock Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            🎀 Pink Theme Lock
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Lock website accent colors to Princess Pink.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ pinkThemeLock: !pookieSettings?.pinkThemeLock })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.pinkThemeLock ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.pinkThemeLock ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* Cute SFX Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            🌸 Cute Synth Chime SFX
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Replace standard UI hums with soft music chimes.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ pookieAudio: !pookieSettings?.pookieAudio })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.pookieAudio ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.pookieAudio ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* Sakura Rain Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            🌸 Sakura Rain Overlay
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Toggle falling neon sakura blossom stream.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ sakuraRain: !pookieSettings?.sakuraRain })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.sakuraRain ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.sakuraRain ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* CRT Scanlines Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            📺 Retro CRT Scanlines
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Toggle retro display grids and pixel filters.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ scanlines: !pookieSettings?.scanlines })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.scanlines ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.scanlines ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* Glitch Mode Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            💥 Chromatic Glitch Headers
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Toggle RGB color split text-shadow animations.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ glitchMode: !pookieSettings?.glitchMode })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.glitchMode ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.glitchMode ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* Soundboard Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            🎛️ Telemetry Soundboard Widget
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Float interactive audio synthesis pad on homepage.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ soundboard: !pookieSettings?.soundboard })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.soundboard ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.soundboard ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>

                      {/* Cursor Trail Toggle */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-lg hover:border-pink-500/25 transition-all duration-300">
                        <div>
                          <p className="text-xs font-heading font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                            ✨ Cursor Sparkle Trail
                          </p>
                          <p className="text-[10px] text-gray-500 font-sans mt-0.5">Toggle hot-pink star trail tracking cursor movement.</p>
                        </div>
                        <button
                          onClick={() => handleUpdatePookieSettings({ cursorTrail: !pookieSettings?.cursorTrail })}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
                            pookieSettings?.cursorTrail ? "bg-pink-500 shadow-[0_0_10px_rgba(255,0,212,0.5)]" : "bg-gray-800"
                          }`}
                        >
                          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${
                            pookieSettings?.cursorTrail ? "translate-x-6" : ""
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right: Broadcast Announcements */}
                  <div className="glass border border-pink-500/20 rounded-xl p-6 space-y-6 shadow-[0_0_20px_rgba(255,0,212,0.05)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 blur-2xl rounded-full" />
                    <h4 className="font-heading text-xs font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3 flex items-center gap-2">
                      <span className="text-pink-500">✦</span> Pookie Announcement Broadcast
                    </h4>

                    <form onSubmit={handleCreateBroadcast} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-heading font-bold tracking-widest text-gray-400 uppercase">
                          New Announcement Message
                        </label>
                        <input
                          type="text"
                          value={broadcastInput}
                          onChange={(e) => setBroadcastInput(e.target.value)}
                          placeholder="e.g. WELCOME TO KØRE PORTAL. RESPECT THE SERVER PRINCESS..."
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-xs font-sans text-white focus:outline-none focus:border-pink-500/50 transition-all font-semibold"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={pookieSubmitting}
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-heading font-bold py-2.5 rounded-lg text-[10px] tracking-widest uppercase transition-all duration-300 shadow-[0_0_15px_rgba(255,0,212,0.25)] hover:shadow-[0_0_25px_rgba(255,0,212,0.45)] cursor-pointer"
                      >
                        {pookieSubmitting ? "BROADCASTING..." : "DEPLOY BROADCAST"}
                      </button>
                    </form>

                    {/* Announcements List */}
                    <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                      <span className="text-[8px] font-mono tracking-widest text-gray-500 uppercase block mb-1">
                        Active Transmission Streams
                      </span>
                      {pookieBroadcasts && pookieBroadcasts.length > 0 ? (
                        pookieBroadcasts.map((b) => (
                          <div key={b.id} className="flex items-center justify-between p-2.5 bg-black/30 border border-white/5 rounded-lg text-xs">
                            <span className="text-gray-300 font-sans text-[11px] font-medium truncate max-w-[80%]">
                              {b.text}
                            </span>
                            <button
                              onClick={() => handleDeleteBroadcast(b.id)}
                              className="text-[9px] font-heading px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded uppercase tracking-wider cursor-pointer transition-all"
                            >
                              KILL
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-[10px] text-gray-600 font-sans italic text-center py-4">No active broadcasts. Mainframe quiet.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Instagram Log Hub */}
                <div className="glass border border-pink-500/20 rounded-xl p-6 space-y-6 shadow-[0_0_20px_rgba(255,0,212,0.05)] relative">
                  <h4 className="font-heading text-xs font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3 flex items-center gap-2">
                    <span className="text-pink-500">✦</span> Social Media Feed Hub (Instagram Logs)
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Log Form */}
                    <form onSubmit={handleCreateInstagramPost} className="md:col-span-1 space-y-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-heading font-bold tracking-widest text-gray-400 uppercase">Caption</label>
                        <input
                          type="text"
                          value={igCaption}
                          onChange={(e) => setIgCaption(e.target.value)}
                          placeholder="Instagram caption description..."
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500/50 transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-heading font-bold tracking-widest text-gray-400 uppercase">Image URL</label>
                        <input
                          type="text"
                          value={igImageUrl}
                          onChange={(e) => setIgImageUrl(e.target.value)}
                          placeholder="https://example.com/photo.jpg"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500/50 transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-heading font-bold tracking-widest text-gray-400 uppercase">Post Link</label>
                        <input
                          type="text"
                          value={igLink}
                          onChange={(e) => setIgLink(e.target.value)}
                          placeholder="https://instagram.com/p/..."
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500/50 transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-heading font-bold tracking-widest text-gray-400 uppercase">Status</label>
                        <select
                          value={igStatus}
                          onChange={(e: any) => setIgStatus(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500/50 transition-all cursor-pointer font-sans"
                        >
                          <option value="posted" className="bg-zinc-950">POSTED</option>
                          <option value="scheduled" className="bg-zinc-950">SCHEDULED</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={pookieSubmitting}
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-heading font-bold py-2 rounded-lg text-[9px] tracking-widest uppercase transition-all duration-300 cursor-pointer"
                      >
                        {pookieSubmitting ? "CREATING LOG..." : "CREATE LOG ENTRY"}
                      </button>
                    </form>

                    {/* Logs Feed display */}
                    <div className="md:col-span-2 space-y-3">
                      <span className="text-[8px] font-mono tracking-widest text-gray-500 uppercase block mb-1">
                        Logged Feed Transmission Packets
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[320px] overflow-y-auto pr-1">
                        {pookieInstagramPosts && pookieInstagramPosts.length > 0 ? (
                          pookieInstagramPosts.map((post) => (
                            <div key={post.id} className="glass-card border border-white/5 rounded-lg p-3 flex flex-col justify-between gap-3 text-xs relative group hover:border-pink-500/20 transition-all duration-300">
                              <div className="flex gap-2">
                                <div className="w-12 h-12 rounded border border-white/10 overflow-hidden shrink-0 bg-cover bg-center" style={{ backgroundImage: `url(${post.imageUrl})` }} />
                                <div className="space-y-1 overflow-hidden">
                                  <p className="font-heading text-[10px] text-white font-bold truncate">{post.caption}</p>
                                  <a href={post.link} target="_blank" rel="noreferrer" className="text-pink-400 hover:underline text-[9px] font-mono truncate block">
                                    {post.link}
                                  </a>
                                  <span className={`text-[7px] font-heading font-bold px-1.5 py-0.5 rounded border ${
                                    post.status === "posted" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                  }`}>
                                    {post.status.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDeleteInstagramPost(post.id)}
                                className="w-full text-center bg-red-500/5 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded py-1 text-[8px] font-heading tracking-widest uppercase cursor-pointer transition-all duration-300"
                              >
                                DELETE LOG
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-2 text-center py-12 text-gray-600 font-sans italic">
                            No logs registered in database. feed sync empty.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* VIP Registry & Player Badging */}
                <div className="glass border border-pink-500/20 rounded-xl p-6 space-y-6 shadow-[0_0_20px_rgba(255,0,212,0.05)]">
                  <div className="flex flex-col sm:flex-row items-center justify-between border-b border-white/5 pb-3 gap-3">
                    <h4 className="font-heading text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <span className="text-pink-500">✦</span> VIP Simp & Player Registry Badges
                    </h4>
                    <button
                      onClick={fetchPlayers}
                      className="text-[9px] font-heading px-2 py-1 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded uppercase tracking-wider cursor-pointer transition-all"
                    >
                      REFRESH DIRECTORY
                    </button>
                  </div>

                  <div className="space-y-4">
                    {loadingPlayers ? (
                      <div className="py-12 flex justify-center">
                        <div className="w-8 h-8 border-2 border-t-transparent border-pink-500 rounded-full animate-spin" />
                      </div>
                    ) : playersList.length > 0 ? (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {playersList.map((player) => (
                          <div
                            key={player.id}
                            className="glass-card border border-white/5 hover:border-pink-500/20 rounded-xl p-4 flex flex-col justify-between gap-4 transition-all duration-300 relative overflow-hidden group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-xs font-bold font-heading text-white">
                                {player.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-heading text-xs text-white font-bold">{player.username}</p>
                                <p className="text-[9px] font-mono text-gray-500">{player.gameInfo?.gameTag || "DEAUTH PLAYER"}</p>
                              </div>
                            </div>

                            {/* Player Badges */}
                            <div className="space-y-2">
                              <p className="text-[8px] font-mono tracking-widest text-gray-500 uppercase">ACTIVE PROTOCOL BADGES</p>
                              <div className="flex gap-1.5 flex-wrap min-h-[22px]">
                                {player.badges && player.badges.length > 0 ? (
                                  player.badges.map((b: any) => {
                                    let badgeStyle = "bg-pink-500/10 text-pink-400 border-pink-500/20 shadow-[0_0_8px_rgba(255,0,212,0.15)]";
                                    if (b.theme === "red") badgeStyle = "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_8px_rgba(255,51,51,0.15)]";
                                    if (b.theme === "cyan") badgeStyle = "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_8px_rgba(0,243,255,0.15)]";
                                    if (b.theme === "gold") badgeStyle = "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_8px_rgba(255,170,0,0.15)]";
                                    if (b.theme === "amber") badgeStyle = "bg-orange-500/10 text-orange-400 border-orange-500/20 shadow-[0_0_8px_rgba(249,115,22,0.15)]";
                                    if (b.theme === "purple") badgeStyle = "bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_8px_rgba(168,85,247,0.15)]";

                                    return (
                                      <span
                                        key={b.name}
                                        title={b.tooltip}
                                        className={`text-[8px] font-heading tracking-wider px-2 py-0.5 border rounded-full flex items-center gap-1.5 cursor-help ${badgeStyle}`}
                                      >
                                        <span>{b.icon}</span>
                                        <span>{b.name}</span>
                                      </span>
                                    );
                                  })
                                ) : (
                                  <span className="text-[9px] text-gray-600 font-sans italic">No badges assigned.</span>
                                )}
                              </div>
                            </div>

                            {/* Badge Grant Toggles */}
                            {user?.role === "princess" ? (
                              <div className="border-t border-white/5 pt-3">
                                <p className="text-[8px] font-mono tracking-widest text-gray-500 uppercase mb-2">GRANT PROTOCOL CHANNELS</p>
                                <div className="grid grid-cols-2 sm:grid-cols-7 gap-1.5">
                                  {[
                                    { name: "👑 Server Princess", icon: "👑", theme: "pink" },
                                    { name: "🎀 Pookie Approved", icon: "🎀", theme: "pink" },
                                    { name: "💖 VIP Simp", icon: "💖", theme: "red" },
                                    { name: "🕵️ True Smurf", icon: "🕵️", theme: "cyan" },
                                    { name: "⭐ Cyber Knight", icon: "⭐", theme: "gold" },
                                    { name: "🔥 Frag Machine", icon: "🔥", theme: "amber" },
                                    { name: "🦄 Unicute", icon: "🦄", theme: "purple" },
                                    { name: "🏆 Champion", icon: "🏆", theme: "gold" },
                                    { name: "👥 Team MVP", icon: "👥", theme: "cyan" },
                                    { name: "🎯 Best Player", icon: "🎯", theme: "red" },
                                    { name: "🧠 Tactician Master", icon: "🧠", theme: "purple" },
                                  ].map((badgeItem) => {
                                    const hasBadge = player.badges?.some((b: any) => b.name === badgeItem.name);
                                    
                                    let btnStyle = "bg-black/30 border-white/5 text-gray-400 hover:text-white hover:border-white/20";
                                    if (hasBadge) {
                                      if (badgeItem.theme === "pink") btnStyle = "bg-pink-500/20 border-pink-500/50 text-pink-400";
                                      else if (badgeItem.theme === "red") btnStyle = "bg-red-500/20 border-red-500/50 text-red-400";
                                      else if (badgeItem.theme === "cyan") btnStyle = "bg-cyan-500/20 border-cyan-500/50 text-cyan-400";
                                      else if (badgeItem.theme === "gold") btnStyle = "bg-amber-500/20 border-amber-500/50 text-amber-400";
                                      else if (badgeItem.theme === "amber") btnStyle = "bg-orange-500/20 border-orange-500/50 text-orange-400";
                                      else if (badgeItem.theme === "purple") btnStyle = "bg-purple-500/20 border-purple-500/50 text-purple-400";
                                    }

                                    return (
                                      <button
                                        key={badgeItem.name}
                                        onClick={() => handleToggleBadge(player.id, badgeItem.name)}
                                        className={`px-1 py-1.5 border rounded text-[8px] font-heading tracking-wider uppercase flex flex-col items-center justify-center gap-1 cursor-pointer transition-all duration-300 ${btnStyle}`}
                                        title={badgeItem.name}
                                      >
                                        <span className="text-xs">{badgeItem.icon}</span>
                                        <span className="text-[5px] tracking-normal font-sans font-semibold leading-none">{badgeItem.name.replace(/[^a-zA-Z]/g, "").trim()}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : (
                              <div className="border-t border-white/5 pt-3">
                                <p className="text-[9px] text-pink-500/60 font-sans italic font-medium flex items-center gap-1">
                                  <span>🔒</span> Badge issuance channels restricted to Administrators.
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-xs italic font-sans text-center py-6">No players registered in database.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}


          </AnimatePresence>
        </section>

      </div>

      {/* ONBOARDING MODAL OVERLAY */}
      <AnimatePresence>
        {user && !user.isOnboarded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-lg glass rounded-2xl p-6 sm:p-8 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.15)] relative overflow-hidden"
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-[2px] bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute top-0 left-0 w-[2px] h-8 bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              <div className="text-center mb-6">
                <h3 className="text-xl sm:text-2xl font-heading font-black tracking-wider text-white">PLAYER SETUP REQUIRED</h3>
                <p className="text-xs text-gray-500 mt-1">Configure your gaming identifiers to gain entry to the dashboard portal.</p>
              </div>

              {onboardingError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-lg mb-4 font-sans">
                  {onboardingError}
                </div>
              )}

              <form onSubmit={handleOnboardingSubmit} className="space-y-4 font-sans">
                
                {/* Discord, Instagram & YouTube checks */}
                <div className="space-y-2 bg-black/30 p-4 rounded-xl border border-white/5">
                  <p className="text-[10px] font-heading tracking-widest text-gray-500 uppercase mb-2">Community Authentication</p>
                  
                  <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-2.5">
                    <div className="flex flex-col">
                      <span className="text-xs text-white font-medium">Join Official Discord Server</span>
                      <a href="https://discord.gg/NMPyHe7kN" target="_blank" rel="noreferrer" className="text-[10px] text-[var(--accent-color)] hover:underline mt-0.5">discord.gg/NMPyHe7kN</a>
                    </div>
                    <label className="relative flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={discordCheckbox}
                        onChange={(e) => setDiscordCheckbox(e.target.checked)}
                        className="w-4 h-4 accent-[var(--accent-color)] bg-transparent border border-white/10 rounded cursor-pointer"
                      />
                      <span className="text-[10px] text-gray-400 ml-2 font-mono">JOINED</span>
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-2.5 pt-2.5">
                    <div className="flex flex-col">
                      <span className="text-xs text-white font-medium">Follow on Instagram</span>
                      <a href="https://www.instagram.com/kore._.ig/" target="_blank" rel="noreferrer" className="text-[10px] text-[var(--accent-color)] hover:underline mt-0.5">instagram.com/kore._.ig</a>
                    </div>
                    <label className="relative flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={instagramCheckbox}
                        onChange={(e) => setInstagramCheckbox(e.target.checked)}
                        className="w-4 h-4 accent-[var(--accent-color)] bg-transparent border border-white/10 rounded cursor-pointer"
                      />
                      <span className="text-[10px] text-gray-400 ml-2 font-mono">FOLLOWED</span>
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2.5">
                    <div className="flex flex-col">
                      <span className="text-xs text-white font-medium">Subscribe to YouTube Channel</span>
                      <a href="https://www.youtube.com/@kore.yt08" target="_blank" rel="noreferrer" className="text-[10px] text-[var(--accent-color)] hover:underline mt-0.5">youtube.com/@kore.yt08</a>
                    </div>
                    <label className="relative flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={youtubeCheckbox}
                        onChange={(e) => setYoutubeCheckbox(e.target.checked)}
                        className="w-4 h-4 accent-[var(--accent-color)] bg-transparent border border-white/10 rounded cursor-pointer"
                      />
                      <span className="text-[10px] text-gray-400 ml-2 font-mono">SUBSCRIBED</span>
                    </label>
                  </div>
                </div>

                {/* Website Display Name Field */}
                <div>
                  <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                    Website Display Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={obUsername}
                    onChange={(e) => setObUsername(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                    placeholder="eg: PAKODA_GAMING"
                    required
                  />
                </div>

                {user && !user.phoneNumber && (
                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={obPhone}
                      onChange={(e) => setObPhone(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                      placeholder="eg: +91 98765 43210"
                      required
                    />
                  </div>
                )}

                {/* Gamer ID details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Gamer Identifier (Tag)
                    </label>
                    <input
                      type="text"
                      value={obGameTag}
                      onChange={(e) => setObGameTag(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans tracking-wide shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                      placeholder="eg: Pakoda#1234"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Favorite Role / Class
                    </label>
                    <select
                      value={obClass}
                      onChange={(e) => handleClassChange(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans"
                    >
                      {["Duelist", "Initiator", "Controller", "Sentinel", "Flex"].map(role => (
                        <option key={role} value={role} className="bg-[#0a0015]">{role}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Main Agent Selector
                    </label>
                    <select
                      value={obAgent}
                      onChange={(e) => setObAgent(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans"
                    >
                      {(agentsByClass[obClass] || []).map(agent => (
                        <option key={agent} value={agent} className="bg-[#0a0015]">{agent}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Primary Platform
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["PC", "Console", "Mobile"].map(plat => (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => setObPlatform(plat)}
                          className={`py-2 rounded-lg text-xs font-heading uppercase tracking-widest border transition-all duration-300 cursor-pointer ${
                            obPlatform === plat
                              ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)] text-[var(--accent-color)] text-glow-accent"
                              : "bg-black/20 border-white/10 text-gray-400 hover:text-white"
                          }`}
                        >
                          {plat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                    Player Bio
                  </label>
                  <textarea
                    value={obBio}
                    onChange={(e) => setObBio(e.target.value)}
                    rows={2}
                    className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg p-2.5 outline-none transition-all duration-300 font-sans tracking-wide resize-none"
                    placeholder="Describe your role experience, competitive goals..."
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={onboardingSubmitting}
                    className="btn-primary w-full cursor-pointer py-3 text-xs tracking-widest uppercase font-heading"
                  >
                    {onboardingSubmitting ? "LOCKING IN DATA STREAM..." : "LOCK IN PLAYER PROFILE"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MERCH TRANSACTION MODAL OVERLAY */}
      <AnimatePresence>
        {selectedMerch && txStep > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md glass rounded-2xl p-6 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.15)] relative overflow-hidden"
            >
              {txStep < 4 ? (
                // Processing Animation
                <div className="py-12 flex flex-col items-center justify-center text-center gap-6">
                  <div className="w-16 h-16 relative flex items-center justify-center">
                    <div className="absolute inset-0 border-2 border-t-transparent border-[var(--accent-color)] rounded-full animate-spin" />
                    <div className="absolute inset-2 border border-b-transparent border-[var(--cta-color)] rounded-full animate-spin" style={{ animationDirection: "reverse" }} />
                    <span className="text-lg">⚡</span>
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-bold tracking-widest uppercase text-[var(--accent-color)] text-glow-accent mb-2">
                      {txStep === 1 && "CONNECTING TO LEDGER CHANNEL..."}
                      {txStep === 2 && "DECRYPTING TRANSFER SPEC..."}
                      {txStep === 3 && "STAKING NET-CREDITS..."}
                    </h3>
                    <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                      DO NOT TERMINATE CLIENT CONNECTION
                    </p>
                  </div>
                </div>
              ) : (
                // Receipt view
                <div className="space-y-4">
                  <div className="text-center border-b border-white/10 pb-4">
                    <div className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto text-green-400 mb-2">
                      ✓
                    </div>
                    <h3 className="font-heading text-md font-bold text-green-400 uppercase tracking-widest">TRANSACTION SECURED</h3>
                    <p className="text-[9px] text-gray-500 font-mono mt-1 uppercase">CREDITS TRANSFERRED SUCCESSFULLY</p>
                  </div>

                  {/* Digital invoice details */}
                  <div className="space-y-3.5 bg-black/40 p-4 rounded-xl border border-white/5 font-mono text-[10px] leading-relaxed relative">
                    <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]" />
                    <div className="flex justify-between">
                      <span className="text-gray-500">ORDER NO:</span>
                      <span className="text-white font-bold">{orderId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">STAKED BY:</span>
                      <span className="text-[var(--accent-color)] font-bold">{user.username.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">PLATFORM GAME TAG:</span>
                      <span className="text-white font-bold">{user.gameInfo?.gameTag || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2.5">
                      <span className="text-gray-500">DESIGNATION CODE:</span>
                      <span className="text-white font-bold">{selectedMerch.code}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-gray-500">ITEM QUANTITY:</span>
                      <span className="text-white font-bold">1x {selectedMerch.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2.5">
                      <span className="text-gray-500">NET ITEM PRICE:</span>
                      <span className="text-white font-bold">{selectedMerch.price}</span>
                    </div>
                    <div className="flex justify-between pt-1 font-bold">
                      <span className="text-glow-cta text-[var(--cta-color)]">TOTAL STAKED:</span>
                      <span className="text-glow-cta text-[var(--cta-color)]">{selectedMerch.price}</span>
                    </div>
                    
                    {/* Fake barcode */}
                    <div className="border-t border-white/5 pt-4 flex flex-col items-center gap-2">
                      <div className="w-full h-8 flex gap-[1.5px] items-center justify-center opacity-30">
                        {Array.from({ length: 48 }).map((_, i) => (
                          <div
                            key={i}
                            className="bg-white h-full"
                            style={{ width: `${(i % 3 === 0 ? 3 : i % 5 === 0 ? 1 : 2)}px` }}
                          />
                        ))}
                      </div>
                      <p className="text-[7px] text-gray-500 tracking-[0.2em] font-mono select-none uppercase truncate w-full text-center">
                        TX_SEC_HASH: {txHash}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedMerch(null);
                      setTxStep(0);
                    }}
                    className="btn-primary w-full cursor-pointer py-2.5 text-[10px] tracking-widest uppercase font-heading"
                  >
                    <span>CLOSE INVOICE CHANNEL</span>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOURNAMENT PAYMENT MODAL OVERLAY */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md glass rounded-2xl p-6 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.15)] relative overflow-hidden"
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-[2px] bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute top-0 left-0 w-[2px] h-8 bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              
              <div className="text-center mb-6">
                <h3 className="text-lg font-heading font-black tracking-wider text-white">SECURE PAYMENT CHANNEL</h3>
                <p className="text-[10px] text-gray-500 mt-1 uppercase">TOURNAMENT REGISTRATION STAKE: ₹100</p>
              </div>

              {/* Toggle Methods */}
              <div className="grid grid-cols-2 gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("card");
                    setCouponError("");
                  }}
                  className={`py-2 rounded-lg text-xs font-heading uppercase tracking-widest border transition-all duration-300 cursor-pointer ${
                    paymentMethod === "card"
                      ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)] text-[var(--accent-color)] text-glow-accent"
                      : "bg-black/20 border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  CARD STAKE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("coupon");
                    setCouponError("");
                  }}
                  className={`py-2 rounded-lg text-xs font-heading uppercase tracking-widest border transition-all duration-300 cursor-pointer ${
                    paymentMethod === "coupon"
                      ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)] text-[var(--accent-color)] text-glow-accent"
                      : "bg-black/20 border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  BYPASS COUPON
                </button>
              </div>

              {paymentProcessing ? (
                <div className="py-2">
                  <StakingLoader method={paymentMethod} />
                </div>
              ) : (
                <form onSubmit={handleConfirmPayment} className="space-y-4 font-sans text-xs">
                  {paymentMethod === "card" ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-heading tracking-wider uppercase text-gray-400 mb-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="E.G. AAMIR SAYYED"
                          className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans tracking-wide"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-heading tracking-wider uppercase text-gray-400 mb-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            const formatted = val.match(/.{1,4}/g)?.join(" ") || val;
                            setCardNumber(formatted.substring(0, 19));
                          }}
                          placeholder="4111 2222 3333 4444"
                          className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-mono tracking-widest"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-heading tracking-wider uppercase text-gray-400 mb-1">
                            Expiry Date
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              const formatted = val.length > 2 ? `${val.substring(0, 2)}/${val.substring(2, 4)}` : val;
                              setCardExpiry(formatted.substring(0, 5));
                            }}
                            placeholder="MM/YY"
                            className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-mono tracking-widest text-center"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-heading tracking-wider uppercase text-gray-400 mb-1">
                            CVV Code
                          </label>
                          <input
                            type="password"
                            value={cardCvv}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setCardCvv(val.substring(0, 3));
                            }}
                            placeholder="***"
                            className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-mono tracking-widest text-center"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-heading tracking-wider uppercase text-gray-400 mb-1">
                          Promo/Coupon Access Code
                        </label>
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          placeholder="ENTER SINGLE-USE ACCESS CODE"
                          className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-mono tracking-widest text-center uppercase"
                          required
                        />
                      </div>
                      {couponError && (
                        <p className="text-[10px] text-red-400 font-mono tracking-wide text-center">
                          ⚠️ ERROR: {couponError}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPaymentModal(false);
                        setPaymentEventId(null);
                        setCouponError("");
                      }}
                      className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg font-heading tracking-wider text-[10px] transition-all cursor-pointer uppercase"
                    >
                      ABORT
                    </button>
                    <button
                      type="submit"
                      disabled={paymentProcessing}
                      className="flex-1 btn-primary py-2.5 text-[10px] tracking-wider font-heading uppercase"
                    >
                      {paymentMethod === "card" ? "AUTHORIZE ₹100" : "REDEEM BYPASS"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EDIT PLAYER REGISTRY MODAL OVERLAY */}
      <AnimatePresence>
        {editingPlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg glass rounded-2xl p-6 sm:p-8 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.15)] relative overflow-hidden"
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-[2px] bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute top-0 left-0 w-[2px] h-8 bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              
              <div className="text-center mb-6">
                <h3 className="text-xl font-heading font-black tracking-wider text-white">EDIT PLAYER REGISTRY</h3>
                <p className="text-xs text-gray-500 mt-1">Override system registry details for user: {editingPlayer.email}</p>
              </div>

              <form onSubmit={handleAdminEditPlayerSubmit} className="space-y-4 font-sans text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Website Display Name
                    </label>
                    <input
                      type="text"
                      value={editingPlayer.username || ""}
                      onChange={(e) => setEditingPlayer({ ...editingPlayer, username: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={editingPlayer.phoneNumber || ""}
                      onChange={(e) => setEditingPlayer({ ...editingPlayer, phoneNumber: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                    />
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4">
                  <h4 className="text-[10px] font-heading tracking-widest text-[var(--accent-color)] uppercase mb-3">Game Account Profile Override</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                        Gamer Identifier (Tag)
                      </label>
                      <input
                        type="text"
                        value={editingPlayer.gameInfo?.gameTag || ""}
                        onChange={(e) => setEditingPlayer({
                          ...editingPlayer,
                          gameInfo: { ...(editingPlayer.gameInfo || {}), gameTag: e.target.value }
                        })}
                        placeholder="eg: Username#1234"
                        className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                        Favorite Role / Class
                      </label>
                      <select
                        value={editingPlayer.gameInfo?.favoriteClass || "Flex"}
                        onChange={(e) => setEditingPlayer({
                          ...editingPlayer,
                          gameInfo: { ...(editingPlayer.gameInfo || {}), favoriteClass: e.target.value }
                        })}
                        className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                      >
                        {["Duelist", "Initiator", "Controller", "Sentinel", "Flex"].map(role => (
                          <option key={role} value={role} className="bg-[#0a0015]">{role}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                        Main Agent Selector
                      </label>
                      <select
                        value={editingPlayer.gameInfo?.mainAgent || ""}
                        onChange={(e) => setEditingPlayer({
                          ...editingPlayer,
                          gameInfo: { ...(editingPlayer.gameInfo || {}), mainAgent: e.target.value }
                        })}
                        className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                      >
                        {/* Show all agents as options */}
                        {["Jett", "Raze", "Neon", "Yoru", "Phoenix", "Reyna", "Sova", "Fade", "Skye", "Breach", "KAY/O", "Gekko", "Clove", "Omen", "Viper", "Brimstone", "Astra", "Harbor", "Sage", "Cypher", "Killjoy", "Deadlock", "Chamber", "Vyse"].map(agent => (
                          <option key={agent} value={agent} className="bg-[#0a0015]">{agent}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                        Primary Platform
                      </label>
                      <select
                        value={editingPlayer.gameInfo?.platform || "PC"}
                        onChange={(e) => setEditingPlayer({
                          ...editingPlayer,
                          gameInfo: { ...(editingPlayer.gameInfo || {}), platform: e.target.value }
                        })}
                        className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                      >
                        {["PC", "Console", "Mobile"].map(plat => (
                          <option key={plat} value={plat} className="bg-[#0a0015]">{plat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                      Player Bio
                    </label>
                    <textarea
                      value={editingPlayer.gameInfo?.bio || ""}
                      onChange={(e) => setEditingPlayer({
                        ...editingPlayer,
                        gameInfo: { ...(editingPlayer.gameInfo || {}), bio: e.target.value }
                      })}
                      rows={2}
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans tracking-wide resize-none"
                      placeholder="Bio details..."
                    />
                  </div>

                  {user?.role === "admin" && (
                    <div className="mt-4">
                      <label className="block text-[10px] font-heading tracking-wider uppercase text-gray-400 mb-1.5">
                        System Role
                      </label>
                      <select
                        value={editingPlayer.role || "player"}
                        onChange={(e) => setEditingPlayer({ ...editingPlayer, role: e.target.value as any })}
                        className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white rounded-lg p-2 outline-none font-sans"
                      >
                        <option value="player" className="bg-[#0a0015]">Player</option>
                        <option value="management" className="bg-[#0a0015]">Management</option>
                        <option value="princess" className="bg-[#0a0015]">Princess</option>
                        <option value="admin" className="bg-[#0a0015]">Admin</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingPlayer(null)}
                    className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg font-heading tracking-wider text-[10px] transition-all cursor-pointer uppercase"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary py-2.5 text-[10px] tracking-wider font-heading uppercase"
                  >
                    SAVE REGISTRY
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TEAM MANAGER CHAT MODAL OVERLAY */}
      <AnimatePresence>
        {activeChatTeamId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg glass rounded-2xl p-6 border border-[rgba(var(--accent-color-rgb),0.3)] shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.15)] relative overflow-hidden flex flex-col h-[550px]"
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-[2px] bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute top-0 left-0 w-[2px] h-8 bg-[var(--accent-color)]" style={{ boxShadow: "0 0 10px var(--accent-color)" }} />
              <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-[var(--cta-color)]" style={{ boxShadow: "0 0 10px var(--cta-color)" }} />
              
              {/* Header */}
              <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                <div>
                  <h3 className="text-lg font-heading font-black tracking-wider text-white">COMMUNICATION PORTAL</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5 font-mono">
                    {user?.role === "management" ? "Responding to Squad queries" : "Direct line to Team Manager"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => activeChatTeamId && fetchTeamChat(activeChatTeamId)}
                    className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-white cursor-pointer"
                    title="Refresh Feed"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3-3 3 3" />
                    </svg>
                  </button>
                  <button
                    onClick={() => {
                      setActiveChatTeamId(null);
                      setChatMessages([]);
                    }}
                    className="text-gray-400 hover:text-white font-heading text-xs tracking-wider cursor-pointer uppercase"
                  >
                    CLOSE
                  </button>
                </div>
              </div>

              {/* Chat info (manager contact info) */}
              {user?.role !== "management" && (managerName || managerPhone) && (
                <div className="bg-black/40 border border-white/5 rounded-lg p-3 mb-4 text-[10px] space-y-1">
                  <p className="text-gray-300">
                    Manager: <span className="text-white font-bold">{managerName || "Assigned Manager"}</span>
                  </p>
                  {managerPhone && (
                    <p className="text-gray-400 font-mono">
                      Contact Phone: <span className="text-[var(--accent-color)] font-bold">{managerPhone}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Chat Message Logs */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4 font-sans text-xs scrollbar-thin">
                {loadingChat ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-t-transparent border-[var(--accent-color)] rounded-full animate-spin" />
                  </div>
                ) : chatMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-8">
                    <span className="text-2xl mb-2">💬</span>
                    <p className="font-heading text-[10px] tracking-wider uppercase">NO ACTIVE QUERY LOGS FOUND</p>
                    <p className="text-[9px] mt-1">Queries are automatically deleted after 3 days to maintain channel optimization.</p>
                  </div>
                ) : (
                  chatMessages.map((msg: any) => {
                    const isSelf = msg.senderId === user?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[80%] ${
                          isSelf ? "ml-auto items-end" : "mr-auto items-start"
                        }`}
                      >
                        <span className="text-[8px] text-gray-500 mb-0.5 font-heading uppercase tracking-wider">
                          {msg.senderName} • {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <div
                          className={`p-3 rounded-xl border text-[11px] leading-relaxed break-words w-full ${
                            isSelf
                              ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)]/30 text-white rounded-br-none"
                              : "bg-white/5 border-white/10 text-gray-200 rounded-bl-none"
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={sendChatMessage} className="border-t border-white/5 pt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="TRANSMIT SECURE QUERY PACKET..."
                  value={chatInputText}
                  onChange={(e) => setChatInputText(e.target.value)}
                  className="flex-1 bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--accent-color)] text-white text-xs rounded-lg px-3 py-2 outline-none font-sans"
                  required
                />
                <button
                  type="submit"
                  className="btn-primary px-4 py-2 text-[10px] font-heading tracking-wider cursor-pointer"
                >
                  TRANSMIT
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── EDIT PROFILE MODAL ── */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setEditProfileOpen(false)} />
          <div className="relative w-full max-w-lg glass-card rounded-2xl border border-[rgba(var(--accent-color-rgb),0.25)] p-6 space-y-5 shadow-[0_0_60px_rgba(var(--accent-color-rgb),0.15)]">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-mono tracking-[0.3em] text-[var(--accent-color)] uppercase">OPERATIVE PROFILE</p>
                <h3 className="text-lg font-heading font-black text-white tracking-wider mt-0.5">EDIT PROFILE</h3>
              </div>
              <button onClick={() => setEditProfileOpen(false)} className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/20 transition-all cursor-pointer text-sm">✕</button>
            </div>

            <form onSubmit={handleEditProfileSave} className="space-y-4 font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Username</label>
                  <input
                    type="text"
                    value={epUsername}
                    onChange={e => setEpUsername(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-[var(--accent-color)] transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">In-Game Tag</label>
                  <input
                    type="text"
                    value={epGameTag}
                    onChange={e => setEpGameTag(e.target.value)}
                    placeholder="Name#TAG"
                    className="w-full bg-black/40 border border-white/10 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-[var(--accent-color)] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Class / Role</label>
                  <select
                    value={epClass}
                    onChange={e => { setEpClass(e.target.value); setEpAgent(agentsByClass[e.target.value]?.[0] || "Jett"); }}
                    className="w-full bg-black/40 border border-white/10 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-[var(--accent-color)] transition-colors"
                  >
                    {["Duelist","Initiator","Controller","Sentinel","Flex"].map(c => (
                      <option key={c} value={c} className="bg-[#050008]">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Main Agent</label>
                  <select
                    value={epAgent}
                    onChange={e => setEpAgent(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-[var(--accent-color)] transition-colors"
                  >
                    {(agentsByClass[epClass] || []).map(a => (
                      <option key={a} value={a} className="bg-[#050008]">{a}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-1">Bio</label>
                <textarea
                  value={epBio}
                  onChange={e => setEpBio(e.target.value)}
                  rows={3}
                  placeholder="Your operative bio..."
                  className="w-full bg-black/40 border border-white/10 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-[var(--accent-color)] transition-colors resize-none"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setEditProfileOpen(false)} className="flex-1 py-2.5 border border-white/10 hover:border-white/20 text-gray-400 hover:text-white rounded-xl text-[10px] font-heading tracking-wider transition-all cursor-pointer">
                  CANCEL
                </button>
                <button type="submit" disabled={epSaving} className="flex-1 btn-primary py-2.5 text-[10px] font-heading tracking-wider cursor-pointer disabled:opacity-50">
                  {epSaving ? "SAVING..." : "SAVE CHANGES"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── BRACKET VIEWER MODAL (Players) ── */}
      {viewBracketTournament && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setViewBracketTournament(null)} />
          <div className="relative w-full max-w-3xl glass-card rounded-2xl border border-[rgba(var(--accent-color-rgb),0.25)] p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-[0_0_60px_rgba(var(--accent-color-rgb),0.12)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-mono tracking-[0.3em] text-[var(--accent-color)] uppercase">Single Elimination</p>
                <h3 className="text-lg font-heading font-black text-white tracking-wider mt-0.5">🏆 {viewBracketTournament.title}</h3>
              </div>
              <button onClick={() => setViewBracketTournament(null)} className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer text-sm">✕</button>
            </div>

            {viewBracketTournament.bracket ? (
              <div className="space-y-5">
                {viewBracketTournament.bracket.rounds.map((round: string) => (
                  <div key={round}>
                    <p className="text-[9px] font-mono text-[var(--accent-color)] uppercase tracking-widest mb-2 flex items-center gap-2">
                      <span className="h-[1px] flex-1 bg-[rgba(var(--accent-color-rgb),0.2)]" />
                      {round}
                      <span className="h-[1px] flex-1 bg-[rgba(var(--accent-color-rgb),0.2)]" />
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {viewBracketTournament.bracket.matches.filter((m: any) => m.round === round).map((match: any) => (
                        <div key={match.id} className="bg-black/40 border border-white/8 rounded-xl p-3.5 space-y-2">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[8px] font-mono text-gray-600">{match.id}</span>
                            {match.scheduledAt && (
                              <span className="text-[8px] font-mono text-gray-500">🕐 {new Date(match.scheduledAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</span>
                            )}
                          </div>
                          {[
                            { name: match.team1, score: match.score1 },
                            { name: match.team2, score: match.score2 },
                          ].map((team, ti) => (
                            <div key={ti} className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${match.winner === team.name ? "bg-emerald-500/10 border-emerald-500/40" : "bg-white/3 border-white/8"}`}>
                              <div className="flex items-center gap-2">
                                {match.winner === team.name && <span className="text-[10px]">🏆</span>}
                                <span className={`text-[11px] font-heading font-bold ${match.winner === team.name ? "text-emerald-300" : "text-white"}`}>{team.name || "TBD"}</span>
                              </div>
                              {team.score && <span className="text-[11px] font-mono font-bold text-[var(--accent-color)]">{team.score}</span>}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {viewBracketTournament.bracket.matches.find((m: any) => m.round === "Final")?.winner && (
                  <div className="text-center py-4 border border-[rgba(var(--accent-color-rgb),0.25)] rounded-xl bg-[rgba(var(--accent-color-rgb),0.05)]">
                    <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-1">Tournament Champion</p>
                    <p className="text-2xl font-heading font-black gradient-text">🏆 {viewBracketTournament.bracket.matches.find((m: any) => m.round === "Final").winner}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500 font-mono text-xs">
                NO BRACKET CONFIGURED FOR THIS TOURNAMENT YET.
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
