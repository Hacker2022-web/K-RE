"use client";

import Navbar from "@/components/Navbar";
import MerchSection from "@/components/MerchSection";
import Footer from "@/components/Footer";

export default function MerchPage() {
  return (
    <main className="relative min-h-screen bg-[#050008]">
      <Navbar />
      {/* Spacer to push content below fixed header navbar */}
      <div className="pt-20 lg:pt-24 bg-[#050008]" />
      <MerchSection />
      <Footer />
    </main>
  );
}
