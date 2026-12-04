import { SiteFooter, SiteHeader } from "@/components/Website/MarketingShell";
import MarketClockClient from "./MarketClockClient";
import { marketClockBodyFont } from "./fonts";

export default function MarketClockPage() {
    return (
        <div
            className={`${marketClockBodyFont.className} min-h-screen bg-[#0F172A] text-[#E2E8F0] selection:bg-[#3B82F6] selection:text-white`}
        >
            <SiteHeader paperSurface />
            <main className="max-w-7xl mx-auto px-6 py-24">
                <MarketClockClient />
            </main>

            <SiteFooter />
        </div>
    );
}
