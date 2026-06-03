import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MagneticButton from "@/components/ui/MagneticButton";
import MarketClockClient from "./MarketClockClient";
import { MARKET_CLOCK_TITLE } from "./config";
import { marketClockBodyFont, marketClockDisplayFont } from "./fonts";

export default function MarketClockPage() {
    const currentYear = new Date().getFullYear();

    return (
        <div
            className={`${marketClockBodyFont.className} min-h-screen bg-[#0F172A] text-[#E2E8F0] selection:bg-[#3B82F6] selection:text-white`}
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
                    <h2
                        className={`${marketClockDisplayFont.className} mb-4 text-4xl font-bold leading-tight tracking-[-0.02em] text-white`}
                    >
                        {MARKET_CLOCK_TITLE}
                    </h2>
                    <p className="text-lg text-slate-400">
                        A live trading-day timeline built from metadata only, with derived segment ends, ET-aware time handling, and a fullscreen fit mode for whole-day scanning.
                    </p>
                </div>

                <MarketClockClient />
            </main>

            <footer className="text-center py-12 text-slate-600 text-sm border-t border-slate-800">
                <p>&copy; {currentYear} Orbit259 Analytics. Use of this site is educational.</p>
            </footer>
        </div>
    );
}
