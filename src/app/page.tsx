import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import GenomicPulseSection from '@/components/sections/GenomicPulseSection';
import AboutSection from '@/components/sections/AboutSection';
import FeaturesSection from '@/components/sections/FeaturesSection';
import HowItWorksSection from '@/components/sections/HowItWorksSection';
import TechStackSection from '@/components/sections/TechStackSection';
import ScrollProgressBar from '@/components/ui/ScrollProgressBar';
import CinematicIntro from '@/components/3d/CinematicIntro';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-zinc-950 font-ui">
      <CinematicIntro />
      <ScrollProgressBar />
      {/* Top Sticky Navigation */}
      <Navbar />

      {/* Main Landing Page Content */}
      <main className="flex-1">
        <HeroSection />
        <GenomicPulseSection />
        <AboutSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TechStackSection />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
