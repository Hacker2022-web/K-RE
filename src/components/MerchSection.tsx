"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { useCyberAudio } from "@/lib/CyberAudioContext";

gsap.registerPlugin(ScrollTrigger);

const merchList = [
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

export default function MerchSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [outOfStockItem, setOutOfStockItem] = useState<any | null>(null);
  const { playClick, playSelect, playWarning } = useCyberAudio();
  const [products, setProducts] = useState<any[]>(merchList);
  
  // Locked Store states
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [shake, setShake] = useState(false);
  const [deniedVisible, setDeniedVisible] = useState(false);

  useEffect(() => {
    const targetDate = new Date("2026-06-15T18:00:00+05:30").getTime();
    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = targetDate - now;
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown({ days, hours, minutes, seconds });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLockClick = () => {
    playWarning();
    setShake(true);
    setDeniedVisible(true);
    setTimeout(() => setShake(false), 500);
    setTimeout(() => setDeniedVisible(false), 3000);
  };

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch("/api/merch");
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.merchandise && data.merchandise.length > 0) {
            setProducts(data.merchandise);
          }
        }
      } catch (err) {
        console.error("Failed to fetch database merchandise:", err);
      }
    };
    loadProducts();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (gridRef.current) {
        gsap.from(gridRef.current.children, {
          y: 40,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const handlePurchaseAttempt = (item: any) => {
    playWarning();
    setOutOfStockItem(item);
  };

  return (
    <section
      id="merch"
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.02)] via-30% to-[rgba(var(--cta-color-rgb),0.02)]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--accent-color)] rounded-full blur-[350px] opacity-[0.03] pointer-events-none" />

      <div className="section-container space-y-8">
        <div className="text-center">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent">
            Exclusive Drop
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Official <span className="gradient-text">Merchandise</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base mb-8">
            Premium esports gear engineered for KØRE players. View our brand new streetwear collection.
          </p>
        </div>

        {/* Lock Overlay Wrapper */}
        <div className="relative">
          {/* Lock Overlay Panel */}
          <div 
            onClick={handleLockClick}
            className="absolute inset-0 z-40 bg-black/60 backdrop-blur-[6px] rounded-3xl flex flex-col items-center justify-center p-6 border border-white/5 cursor-pointer"
          >
            <motion.div
              animate={shake ? { x: [-10, 10, -10, 10, -5, 5, -2, 2, 0] } : {}}
              transition={{ duration: 0.4 }}
              className={`w-full max-w-md p-8 rounded-2xl border ${
                shake 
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
                {deniedVisible && (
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
                  The store is currently offline. Launch sequence initiating soon. Join our Discord to secure access codes.
                </p>
              </div>

              {/* Countdown Board */}
              <div className="grid grid-cols-4 gap-2 text-center max-w-xs mx-auto mb-6">
                {[
                  { value: countdown.days, label: "DAYS" },
                  { value: countdown.hours, label: "HRS" },
                  { value: countdown.minutes, label: "MIN" },
                  { value: countdown.seconds, label: "SEC" }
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
                  REQUEST AUTHORIZATION KEY
                </a>
              </div>
            </motion.div>
          </div>

          {/* Blurred Background Content */}
          <div className="filter blur-[6px] opacity-40 select-none pointer-events-none space-y-8">
            {/* Category Selector pills */}
            <div className="flex justify-center gap-2 overflow-x-auto pb-4 max-w-xl mx-auto scrollbar-none">
              {["All", "T-Shirts", "Hoodies", "Jackets", "Caps & Beanies", "Accessories"].map(cat => (
                <button
                  key={cat}
                  type="button"
                  tabIndex={-1}
                  className={`px-4 py-2 rounded-lg text-[9px] font-heading tracking-widest uppercase transition-all duration-300 border ${
                    selectedCategory === cat
                      ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)] text-[var(--accent-color)]"
                      : "bg-black/20 border-white/10 text-gray-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Product Grid */}
            <div 
              ref={gridRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto pt-4"
            >
              {products
                .filter(item => selectedCategory === "All" || item.category === selectedCategory)
                .map((item, idx) => (
                  <div 
                    key={idx} 
                    className="glass-card rounded-2xl overflow-hidden border border-white/5 flex flex-col justify-between group laser-scan-container"
                  >
                    {/* Scanning Laser Line */}
                    <div className="laser-scan-line" />

                    <div className={`aspect-square bg-gradient-to-br ${item.color} relative flex items-center justify-center overflow-hidden`}>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10" />
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover scale-100 z-0"
                        />
                      ) : (
                        <span className="text-4xl font-heading font-black opacity-10 gradient-text z-0">KØRE</span>
                      )}
                      <div className="absolute top-3 left-3 z-20">
                        <span className="text-[8px] font-heading tracking-wider uppercase px-2.5 py-1 rounded-full bg-black/60 border border-white/10 text-gray-300">
                          DROP 01
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-5 flex flex-col justify-between flex-1 gap-4 bg-black/20">
                      <div>
                        <h4 className="font-heading text-xs text-white font-bold tracking-wider mb-1 line-clamp-1">{item.name}</h4>
                        <p className="text-[10px] text-gray-400 line-clamp-2 h-7 font-sans leading-relaxed">{item.desc}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-heading font-bold text-[var(--accent-color)]">{item.price}</span>
                        <button
                          tabIndex={-1}
                          className="px-4 py-2 bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.25)] rounded-lg font-heading text-[9px] text-[var(--accent-color)] tracking-wider uppercase"
                        >
                          PRE-ORDER
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* OUT OF STOCK OVERLAY DIALOG */}
      <AnimatePresence>
        {outOfStockItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-sm glass rounded-2xl p-6 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.15)] relative overflow-hidden"
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-[2px] bg-red-500" style={{ boxShadow: "0 0 10px #ef4444" }} />
              <div className="absolute top-0 left-0 w-[2px] h-8 bg-red-500" style={{ boxShadow: "0 0 10px #ef4444" }} />
              <div className="absolute bottom-0 right-0 w-8 h-[2px] bg-red-500" style={{ boxShadow: "0 0 10px #ef4444" }} />
              <div className="absolute bottom-0 right-0 w-[2px] h-8 bg-red-500" style={{ boxShadow: "0 0 10px #ef4444" }} />

              <div className="text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-500 text-lg">
                  ⚠️
                </div>
                
                <div>
                  <h3 className="font-heading text-sm font-bold text-red-400 uppercase tracking-widest">BATCH OUT OF STOCK</h3>
                  <p className="text-[10px] text-gray-400 mt-2 font-sans leading-relaxed">
                    The requested item <strong className="text-white">"{outOfStockItem.name}"</strong> is currently sold out due to extremely high demand.
                  </p>
                  <p className="text-[9px] text-gray-500 mt-2 font-mono uppercase tracking-wider">
                    Next inventory restock drops soon. Join our Discord to secure reservation access keys!
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => setOutOfStockItem(null)}
                    className="w-full py-2 bg-red-500/20 border border-red-500/30 hover:bg-red-500/30 text-red-400 rounded-lg font-heading text-[10px] tracking-wider transition-all uppercase cursor-pointer"
                  >
                    DISMISS SIGNAL
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
