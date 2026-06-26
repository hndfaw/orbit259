import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CTASection, MarketingPage, NumberBadge, SectionHeader } from "@/components/Website/MarketingShell";
import {
    MARKET_CLOCK_DESCRIPTION,
    MARKET_CLOCK_ROUTE,
    MARKET_CLOCK_TITLE,
} from "@/app/finance/mission-control/market-clock/config";

const modules = [
    {
        number: "01",
        label: "Live module",
        title: MARKET_CLOCK_TITLE,
        description: MARKET_CLOCK_DESCRIPTION,
        href: MARKET_CLOCK_ROUTE,
    },
];

export default function MissionControlLandingPage() {
    return (
        <MarketingPage>
            <section className="bg-[#0B1B31]">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-36">
                    <div className="inline-flex rounded-lg bg-[#153763] px-7 py-4 text-2xl font-bold text-[#86B7FF]">
                        Mission Control
                    </div>
                    <h1 className="mt-16 max-w-6xl text-6xl font-black leading-[1.05] tracking-tight text-white md:text-8xl">
                        Live tools for operating the trading day.
                    </h1>
                    <p className="mt-12 max-w-5xl text-3xl leading-relaxed text-[#AFC0D8]">
                        Modules for timing, preparation, and repeatable execution.
                    </p>
                </div>
            </section>

            <section className="border-y border-[#E7EDF6] bg-[#F5F8FC]">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-32">
                    <SectionHeader
                        title="Live modules"
                        description="Purpose-built tools that plug into the trading workflow."
                    />

                    <div className="grid gap-8 md:grid-cols-2">
                        {modules.map((module) => (
                            <Link
                                key={module.href}
                                href={module.href}
                                className="group rounded-3xl border border-[#DDE6F1] bg-white p-12 shadow-sm transition-colors hover:border-[#1F73E8]"
                            >
                                <div className="flex items-start justify-between gap-6">
                                    <NumberBadge>{module.number}</NumberBadge>
                                    <span className="rounded-full bg-[#E8F1FF] px-5 py-3 text-sm font-black uppercase tracking-[0.18em] text-[#1F73E8]">
                                        {module.label}
                                    </span>
                                </div>
                                <h2 className="mt-16 text-5xl font-black tracking-tight text-[#0A1830]">{module.title}</h2>
                                <p className="mt-8 max-w-2xl text-2xl leading-relaxed text-[#46536B]">{module.description}</p>
                                <div className="mt-12 inline-flex items-center gap-3 text-2xl font-black text-[#1F73E8]">
                                    Open module
                                    <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <CTASection />
        </MarketingPage>
    );
}
