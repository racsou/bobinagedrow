import { ContactFooter } from './components/ContactFooter.tsx';
import { FeaturesSection } from './components/FeaturesSection.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PlatformsSection } from './components/PlatformsSection.tsx';
import { RoadmapSection } from './components/RoadmapSection.tsx';

export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#EEF2F6] text-[#0F172A]">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <HeroSection />
        <FeaturesSection />
        <PlatformsSection />
        <RoadmapSection />
      </main>
      <ContactFooter />
    </div>
  );
}

export default App;
