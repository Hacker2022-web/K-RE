"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import EnquirySection from "@/components/EnquirySection";
import MatchSchedule from "@/components/MatchSchedule";
import ClipsSection from "@/components/ClipsSection";
import EventsSection from "@/components/EventsSection";
import MembersSection from "@/components/MembersSection";
import ReviewsSection from "@/components/ReviewsSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#050008]">
      <Navbar />
      <Hero />
      <MatchSchedule />
      <ClipsSection />
      <EventsSection />
      <MembersSection />
      <ReviewsSection />
      <EnquirySection />
      <Footer />
    </main>
  );
}
