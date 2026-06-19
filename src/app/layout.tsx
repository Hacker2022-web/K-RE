import type { Metadata } from "next";
import { Geist, Geist_Mono, Orbitron } from "next/font/google";
import "./globals.css";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import CustomCursor from "@/components/CustomCursor";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import { CyberThemeProvider } from "@/lib/CyberThemeContext";
import GraphicsModeClassSetter from "@/components/GraphicsModeClassSetter";
import { AuthProvider } from "@/lib/AuthContext";
import { CyberAudioProvider } from "@/lib/CyberAudioContext";
import { PookieProvider } from "@/lib/PookieContext";
import HeartsRain from "@/components/HeartsRain";
import BroadcastBanner from "@/components/BroadcastBanner";
import SakuraRain from "@/components/SakuraRain";
import ScanlineOverlay from "@/components/ScanlineOverlay";
import CursorTrail from "@/components/CursorTrail";
import SoundboardWidget from "@/components/SoundboardWidget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KØRE | No Laws. No Limits.",
  description: "A gorgeous, interactive 3D KØRE web experience featuring real-time tweaks.",
  keywords: ["esports", "gaming", "KØRE", "katana", "3d", "r3f", "nextjs"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${orbitron.variable} antialiased`}
    >
      <body className="bg-[#050008] text-white overflow-x-hidden">
        <PookieProvider>
          <CyberThemeProvider>
            <CyberAudioProvider>
              <AuthProvider>
                <GraphicsModeClassSetter />
                <HeartsRain />
                <SakuraRain />
                <ScanlineOverlay />
                <CursorTrail />
                <SoundboardWidget />
                <BroadcastBanner />
                <CustomCursor />
                <ScrollProgressBar />
                <SmoothScrollProvider>
                  {children}
                </SmoothScrollProvider>
              </AuthProvider>
            </CyberAudioProvider>
          </CyberThemeProvider>
        </PookieProvider>
      </body>
    </html>
  );
}
