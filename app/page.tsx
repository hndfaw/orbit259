import HeroSection from '@/components/Hero/HeroSection';
import FeaturesSection from '@/components/Features/FeaturesSection';
import StarField from '@/components/Background/StarField';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#030305] text-white selection:bg-indigo-500/30">
      <StarField />
      <HeroSection />
      <FeaturesSection />

      <footer className="py-10 text-center text-white/20 text-sm relative z-10">
        <p>© 2025 Orbit259. All systems nominal.</p>
      </footer>
    </main>
  );
}
