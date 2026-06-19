"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const subjects = ["General Inquiry", "Join KØRE", "Sponsorship & Partnership", "Merch Support", "Media & Press"];

export default function EnquirySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: "",
    portfolio: "",
    role: "editor",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = formRef.current?.querySelectorAll(".animate-card");
      if (cards) {
        gsap.from(cards, {
          y: 50,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        alert("Enquiry transmitted successfully. Our mainframe operator will reach out shortly.");
        setFormData({
          name: "",
          email: "",
          subject: "General Inquiry",
          message: "",
          portfolio: "",
          role: "editor",
        });
      } else {
        const data = await res.json();
        alert(data.error || "Failed to transmit enquiry.");
      }
    } catch {
      alert("Network error. Please check your connection and try again.");
    } finally {
      setSubmitted(false);
    }
  };

  return (
    <section
      id="enquiry"
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(var(--accent-color-rgb),0.03)] to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[var(--accent-color)] rounded-full blur-[200px] opacity-[0.05] transition-colors duration-500" />

      <div className="section-container">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-xs font-heading tracking-[0.3em] text-[var(--accent-color)] uppercase mb-4 text-glow-accent transition-colors duration-500">
            Contact Mainframe
          </h2>
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mb-4">
            Send an <span className="gradient-text">Enquiry</span>
          </h3>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base font-light">
            Have questions about KØRE, custom squads, partnerships, or recruitment? Drop us a transmission.
          </p>
        </div>

        <div
          ref={formRef}
          className="max-w-2xl mx-auto glass rounded-2xl p-6 sm:p-8 lg:p-10 neon-border-accent transition-colors duration-500"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="animate-card">
                <label className="block text-[10px] font-heading tracking-wider text-gray-400 mb-2 uppercase">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="eg: Pakoda"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div className="animate-card">
                <label className="block text-[10px] font-heading tracking-wider text-gray-400 mb-2 uppercase">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="eg: pakoda@kore.gg"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div className="animate-card">
              <label className="block text-[10px] font-heading tracking-wider text-gray-400 mb-2 uppercase">
                Transmission Subject
              </label>
              <div className="flex flex-wrap gap-2">
                {subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setFormData({ ...formData, subject: sub })}
                    className={`px-3.5 py-2.5 rounded-lg text-[10px] font-heading tracking-wider border transition-all duration-300 cursor-pointer ${
                      formData.subject === sub
                        ? "border-[var(--accent-color)] bg-[rgba(var(--accent-color-rgb),0.15)] text-white shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.15)]"
                        : "border-[rgba(var(--accent-color-rgb),0.2)] bg-[rgba(10,5,20,0.5)] text-gray-400 hover:border-[var(--accent-color)]/50 hover:text-white"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            {formData.subject === "Join KØRE" && (
              <div className="animate-card grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-heading tracking-wider text-gray-400 mb-2 uppercase">
                    Portfolio Showcase <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="eg: Link to your portfolio, Behance, GitHub or resume"
                    value={formData.portfolio}
                    onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-heading tracking-wider text-gray-400 mb-2 uppercase">
                    Target Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="input-field cursor-pointer bg-black/40 text-white outline-none"
                    required
                  >
                    <option value="editor" className="bg-[#050008] text-white">Editor</option>
                    <option value="management staff" className="bg-[#050008] text-white">Management Staff</option>
                    <option value="tech team" className="bg-[#050008] text-white">Tech Team</option>
                  </select>
                </div>
              </div>
            )}

            <div className="animate-card">
              <label className="block text-[10px] font-heading tracking-wider text-gray-400 mb-2 uppercase">
                Secure Transmission Message <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Type your message to sector mainframe..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={5}
                className="input-field py-3 resize-none h-32"
                required
              />
            </div>

            <div className="animate-card pt-2">
              <button
                type="submit"
                disabled={submitted}
                className="btn-primary w-full py-4 cursor-pointer uppercase font-heading tracking-widest text-xs"
              >
                {submitted ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    <span>Transmitting Stream...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span>Send Transmission</span>
                    <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
