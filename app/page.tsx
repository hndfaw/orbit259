import HeroSection from '@/components/Hero/HeroSection';
import FeaturesSection from '@/components/Features/FeaturesSection';


export default function Home() {
  const currentYear = new Date().getFullYear();

  return (
    <main className="min-h-screen bg-[#030305] text-white selection:bg-indigo-500/30">

      <HeroSection />
      <FeaturesSection />

      <footer className="py-10 text-center text-white/20 text-sm relative z-10 space-y-4">
        <nav className="flex justify-center gap-6">
          <a href="/finance" className="hover:text-white transition-colors">Finance</a>
        </nav>
        <p>© {currentYear} Orbit259. All systems nominal.</p>
      </footer>
    </main>
  );
}
