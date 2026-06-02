"use client";

const reviews = [
  {
    name: "Volite",
    rank: "Radiant #8",
    rating: 5,
    text: "The competitive drive in KØRE is infectious. Joining KØRE has pushed my mechanical limits beyond what I thought possible. 10/10.",
    avatar: "V",
    color: "from-blue-600/30 to-purple-600/30",
  },
  {
    name: "sohammm",
    rank: "Immortal 3",
    rating: 4,
    text: "Outstanding experience. The community is incredibly chill but when it's game time, everyone locks in. KØRE management is seamless.",
    avatar: "S",
    color: "from-cyan-600/30 to-blue-600/30",
  },
  {
    name: "chikki",
    rank: "Ascendant 2",
    rating: 5,
    text: "From the merch store's high-quality drops to the Valorant tactical scrim lobbies, KØRE feels like a professional Tier 1 organization.",
    avatar: "C",
    color: "from-green-600/30 to-teal-600/30",
  },
  {
    name: "Notgonnadie",
    rank: "Radiant #15",
    rating: 4,
    text: "The custom dashboard, the live lobby syncs, and the tournament brackets are insanely polished. It's the ultimate hub for competitive players.",
    avatar: "N",
    color: "from-red-600/30 to-rose-600/30",
  },
  {
    name: "Raiden",
    rank: "Immortal 2",
    rating: 5,
    text: "Representing KØRE in regional cups has been the highlight of my year. The support staff and team dynamics are top tier.",
    avatar: "R",
    color: "from-purple-600/30 to-pink-600/30",
  },
  {
    name: "Veronica",
    rank: "Radiant #89",
    rating: 4,
    text: "Super clean UI and amazing player support. The custom onboarding flow and team invite system are extremely smooth to use.",
    avatar: "V",
    color: "from-pink-600/30 to-red-600/30",
  },
  {
    name: "Yegnis",
    rank: "Ascendant 3",
    rating: 4,
    text: "Highly competitive, well-structured, and filled with top-tier players. If you want to take your esports career seriously, join KØRE.",
    avatar: "Y",
    color: "from-yellow-600/30 to-orange-600/30",
  },
  {
    name: "Paaji",
    rank: "Immortal 1",
    rating: 5,
    text: "An elite ecosystem for gaming. The tournaments are extremely well run, and the overall gaming community vibes are unmatched.",
    avatar: "P",
    color: "from-indigo-600/30 to-purple-600/30",
  },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-3.5 h-3.5 ${i < count ? "text-[var(--accent-color)] text-glow-accent" : "text-gray-700"} transition-colors duration-500`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  return (
    <section
      id="reviews"
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.02)] to-transparent" />
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-[var(--accent-color)] rounded-full blur-[200px] opacity-[0.03] transition-colors duration-500" />

      <div className="section-container">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
            Testimonials
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Player <span className="gradient-text">Reviews</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base">
            Hear what our players have to say about their KØRE experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {reviews.map((review, i) => (
            <div
              key={i}
              className="review-card glass-card rounded-xl p-5 sm:p-6 relative group border border-[rgba(var(--accent-color-rgb),0.35)] bg-[rgba(20,10,40,0.85)]"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--accent-color)] to-[var(--cta-color)] rounded-t-xl opacity-0 group-hover:opacity-100 transition-all duration-300" />

              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${review.color} flex items-center justify-center text-sm font-bold font-heading`}
                >
                  {review.avatar}
                </div>
                <div>
                  <p className="font-heading text-sm text-white font-semibold">{review.name}</p>
                </div>
              </div>

              <Stars count={review.rating} />

              <p className="text-sm text-gray-100 mt-3 leading-relaxed font-normal">
                &ldquo;{review.text}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
