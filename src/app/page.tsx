import React from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ExpectSection } from "@/components/ExpectSection";
import { GallerySection } from "@/components/GallerySection";
import { EventDetailsSection } from "@/components/EventDetailsSection";
import { RegistrationSection } from "@/components/RegistrationSection";
import { CommunitySection } from "@/components/CommunitySection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY?.trim() || "";

  return (
    <div className="relative min-h-screen bg-[#070d1f] text-slate-100">
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <ExpectSection />
        <GallerySection />
        <EventDetailsSection />
        <RegistrationSection turnstileSiteKey={turnstileSiteKey} />
        <CommunitySection />
      </main>
      <Footer />
    </div>
  );
}
