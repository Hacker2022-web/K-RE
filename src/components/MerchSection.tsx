"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

const merchList = [
  // T-Shirts
  { id: "ts-classic", name: "Classic Logo Black T-Shirt", desc: "Classic KØRE t-shirt in comfortable pre-shrunk cotton.", price: "₹1,499", image: "/merch/ts_classic.png", color: "from-gray-950 to-purple-950/20", code: "TS-CLASSIC", category: "T-Shirts" },
  { id: "ts-back", name: "Back Print Purple Impact T-Shirt", desc: "Stealth black tee featuring neon purple KØRE insignia back-print.", price: "₹1,699", image: "/merch/ts_back.png", color: "from-purple-950/20 to-black", code: "TS-BACK", category: "T-Shirts" },
  { id: "ts-brush", name: "Brush Stroke White T-Shirt", desc: "Clean white streetwear tee with distressed brush stroke branding.", price: "₹1,499", image: "/merch/ts_brush.png", color: "from-gray-900 to-gray-950", code: "TS-BRUSH", category: "T-Shirts" },
  { id: "ts-lightning", name: "Lightning All Over T-Shirt", desc: "High-contrast t-shirt featuring signature purple electrical storm motifs.", price: "₹1,899", image: "/merch/ts_lightning.png", color: "from-purple-900/30 to-black", code: "TS-LIGHTNING", category: "T-Shirts" },

  // Hoodies
  { id: "hd-classic", name: "Classic Logo Black Hoodie", desc: "Heavyweight drop-shoulder fleece hoodie with embroidered chest logo.", price: "₹3,499", image: "/merch/hd_classic.png", color: "from-gray-950 to-purple-950/20", code: "HD-CLASSIC", category: "Hoodies" },
  { id: "hd-back", name: "Back Print Purple Hoodie", desc: "Signature black hoodie featuring large purple core design on the back.", price: "₹3,699", image: "/merch/hd_back.png", color: "from-purple-950/20 to-black", code: "HD-BACK", category: "Hoodies" },

  // Jackets
  { id: "jk-bomber", name: "Stealth Bomber Jacket", desc: "Water-resistant matte black shell jacket with tactical modular pocket structures.", price: "₹4,999", image: "/merch/jk_bomber.png", color: "from-zinc-900 to-purple-950/10", code: "JK-BOMBER", category: "Jackets" },

  // Caps & Beanies
  { id: "cp-snapback", name: "Snapback Cap Black/Purple", desc: "Classic high-crown structured cap with purple contrast visor detailing.", price: "₹999", image: "/merch/cp_snapback.png", color: "from-gray-950 to-purple-950/10", code: "CP-SNAPBACK", category: "Caps & Beanies" },

  // Accessories
  { id: "ac-deskmat", name: "Lightning Deskmat XXL", desc: "Desk-sized high-speed surface featuring signature purple lightning design.", price: "₹1,499", image: "/merch/mousepad.png", color: "from-purple-950/30 to-black", code: "AC-DESKMAT", category: "Accessories" }
];

export default function MerchSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [outOfStockItem, setOutOfStockItem] = useState<any | null>(null);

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

        {/* Category Selector pills */}
        <div className="flex justify-center gap-2 overflow-x-auto pb-4 max-w-xl mx-auto scrollbar-none">
          {["All", "T-Shirts", "Hoodies", "Jackets", "Caps & Beanies", "Accessories"].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg text-[9px] font-heading tracking-widest uppercase transition-all duration-300 cursor-pointer shrink-0 border ${
                selectedCategory === cat
                  ? "bg-[rgba(var(--accent-color-rgb),0.1)] border-[var(--accent-color)] text-[var(--accent-color)] text-glow-accent"
                  : "bg-black/20 border-white/10 text-gray-400 hover:text-white"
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
          {merchList
            .filter(item => selectedCategory === "All" || item.category === selectedCategory)
            .map((item, idx) => (
              <div 
                key={idx} 
                className="glass-card rounded-2xl overflow-hidden border border-white/5 flex flex-col justify-between group hover:border-[rgba(var(--accent-color-rgb),0.25)] transition-all duration-300"
              >
                <div className={`aspect-square bg-gradient-to-br ${item.color} relative flex items-center justify-center overflow-hidden`}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10" />
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-all duration-500 z-0"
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
                      onClick={() => handlePurchaseAttempt(item)}
                      className="px-4 py-2 bg-[rgba(var(--accent-color-rgb),0.1)] border border-[rgba(var(--accent-color-rgb),0.25)] hover:border-[var(--accent-color)] hover:bg-[rgba(var(--accent-color-rgb),0.2)] rounded-lg font-heading text-[9px] text-[var(--accent-color)] tracking-wider text-glow-accent cursor-pointer transition-all duration-300 uppercase"
                    >
                      PRE-ORDER
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
