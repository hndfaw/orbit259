import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MagneticButton from "@/components/ui/MagneticButton";
import MarketClockClient from "./MarketClockClient";
import { marketClockBodyFont } from "./fonts";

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
                <MarketClockClient />
            </main>

            <footer className="text-center py-12 text-slate-600 text-sm border-t border-slate-800">
                <p>&copy; {currentYear} Orbit259 Analytics. Use of this site is educational.</p>
            </footer>
        </div>
    );
}
