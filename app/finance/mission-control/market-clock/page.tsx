import Link from "next/link";
import {
    Chakra_Petch,
    Exo_2,
    Inter,
    Michroma,
    Orbitron,
    Oxanium,
    Rajdhani,
} from "next/font/google";
import { ArrowLeft } from "lucide-react";
import MagneticButton from "@/components/ui/MagneticButton";
import MarketClockClient from "./MarketClockClient";
import { MARKET_CLOCK_TITLE } from "./config";

const inter = Inter({ subsets: ["latin"] });
const oxanium = Oxanium({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const chakraPetch = Chakra_Petch({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const exo2 = Exo_2({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const orbitron = Orbitron({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const michroma = Michroma({ subsets: ["latin"], weight: ["400"] });

const fontCandidates = [
    {
        id: 1,
        name: "Oxanium",
        fontClassName: oxanium.className,
        note: "clean, angular, sharp without getting noisy",
    },
    {
        id: 2,
        name: "Chakra Petch",
        fontClassName: chakraPetch.className,
        note: "cut-corner technical feel, strong agentic energy",
    },
    {
        id: 3,
        name: "Rajdhani",
        fontClassName: rajdhani.className,
        note: "clean sci-fi, slightly softer and more editorial",
    },
    {
        id: 4,
        name: "Exo 2",
        fontClassName: exo2.className,
        note: "futuristic but calmer, more premium and composed",
    },
    {
        id: 5,
        name: "Orbitron",
        fontClassName: orbitron.className,
        note: "most overtly futuristic, stronger display personality",
    },
    {
        id: 6,
        name: "Michroma",
        fontClassName: michroma.className,
        note: "hard-edged and angular, very controlled sci-fi tone",
    },
] as const;

export default function MarketClockPage() {
    const currentYear = new Date().getFullYear();

    return (
        <div
            className={`${inter.className} min-h-screen bg-[#0F172A] text-[#E2E8F0] selection:bg-[#3B82F6] selection:text-white`}
        >
            <div className="max-w-7xl mx-auto px-6 pt-10">
                <Link href="/finance/mission-control" className="inline-block mb-8">
                    <MagneticButton className="bg-white/5 border-white/10 hover:bg-white/10 px-6 py-3">
                        <span className="flex items-center gap-2 text-sm text-white">
                            <ArrowLeft className="w-4 h-4" /> Back to Mission Control
                        </span>
                    </MagneticButton>
                </Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 pb-24">
                <div className="max-w-4xl mb-12">
                    <h2 className="text-4xl font-black text-white leading-tight mb-4">{MARKET_CLOCK_TITLE}</h2>
                    <p className="text-lg text-slate-400">
                        A live trading-day timeline built from metadata only, with derived segment ends, ET-aware time handling, and a fullscreen fit mode for whole-day scanning.
                    </p>
                </div>

                <section className="mb-12 border border-slate-800/90 bg-[#0B1120] p-6 sm:p-8">
                    <div className="mb-6 max-w-3xl">
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                            Temporary Font Test
                        </p>
                        <h3 className="mt-2 text-2xl font-black text-white">Pick a headline font by number</h3>
                        <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
                            These are the cleaner, futuristic, slightly agentic directions that felt closest to your brief. Pick the number you want and I’ll remove this block and apply that font properly.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {fontCandidates.map((font) => (
                            <article key={font.id} className="border border-slate-800 bg-[#090D13] p-5">
                                <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                                            Option {font.id}
                                        </p>
                                        <p className="text-sm font-medium text-slate-300">{font.name}</p>
                                    </div>
                                    <span className="text-xs text-slate-500">{font.note}</span>
                                </div>

                                <div className={font.fontClassName}>
                                    <p className="text-xs uppercase tracking-[0.26em] text-slate-500">
                                        Mission Control / Live Timeline
                                    </p>
                                    <p className="mt-3 text-3xl leading-none text-white sm:text-4xl">
                                        {MARKET_CLOCK_TITLE}
                                    </p>
                                    <p className="mt-3 text-lg text-slate-300">
                                        09:30 ET → 16:00 ET
                                    </p>
                                    <p className="mt-2 text-sm text-slate-400">
                                        Opening Range / Price Discovery / Power Hour
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <MarketClockClient />
            </main>

            <footer className="text-center py-12 text-slate-600 text-sm border-t border-slate-800">
                <p>&copy; {currentYear} Orbit259 Analytics. Use of this site is educational.</p>
            </footer>
        </div>
    );
}
