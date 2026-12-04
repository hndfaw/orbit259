import Link from "next/link";
import { CTASection, MarketingPage, NumberBadge, PageIntro } from "@/components/Website/MarketingShell";

const branches = [
    {
        number: "01",
        label: "Research",
        title: "Observatory",
        description: "Research and retrospective deep dives on market structure, signal detection, and alpha generation.",
        href: "/finance/observatory",
    },
    {
        number: "02",
        label: "Live tools",
        title: "Mission Control",
        description: "Operational tools for planning, watching, and reviewing the trading day with a repeatable playbook.",
        href: "/finance/mission-control",
    },
];

export default function FinanceLandingPage() {
    return (
        <MarketingPage>
            <PageIntro
                eyebrow="Finance"
                title="Research and operating tools for sharper market decisions."
                description="Choose a branch for retrospectives, signal studies, and live trading workflows."
            />
            <section className="content-section">
                <div className="page-container">
                    <div className="section-heading">
                        <div>
                            <h2>Finance branches</h2>
                            <p>A focused workspace for research, planning, and live market operations.</p>
                        </div>
                    </div>
                    <div className="branch-grid">
                        {branches.map((branch) => (
                            <Link key={branch.href} href={branch.href} className="branch-card">
                                <div className="branch-meta">
                                    <NumberBadge>{branch.number}</NumberBadge>
                                    <span>{branch.label}</span>
                                </div>
                                <h2>{branch.title}</h2>
                                <p>{branch.description}</p>
                                <span className="branch-action">Explore branch ↗</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
            <CTASection />
        </MarketingPage>
    );
}
