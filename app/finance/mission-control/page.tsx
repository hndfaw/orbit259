import Link from "next/link";
import { CTASection, MarketingPage, NumberBadge, PageIntro } from "@/components/Website/MarketingShell";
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
            <PageIntro
                eyebrow="Finance · Mission Control"
                title="Live tools for operating the trading day."
                description="Modules for timing, preparation, and repeatable execution."
            />
            <section className="content-section">
                <div className="page-container">
                    <div className="section-heading">
                        <div>
                            <h2>Live modules</h2>
                            <p>Purpose-built tools that plug into the trading workflow.</p>
                        </div>
                    </div>
                    <div className="branch-grid">
                        {modules.map((module) => (
                            <Link key={module.href} href={module.href} className="branch-card">
                                <div className="branch-meta">
                                    <NumberBadge>{module.number}</NumberBadge>
                                    <span>{module.label}</span>
                                </div>
                                <h2>{module.title}</h2>
                                <p>{module.description}</p>
                                <span className="branch-action">Open module ↗</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
            <CTASection />
        </MarketingPage>
    );
}
