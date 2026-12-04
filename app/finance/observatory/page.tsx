import Link from "next/link";
import { CTASection, MarketingPage, NumberBadge, PageIntro } from "@/components/Website/MarketingShell";

const reports = [
    {
        number: "01",
        label: "Retrospective",
        title: "Market Alpha 2025",
        description:
            "Signal Detection Report: Anatomy of the Explosion. A close read on the top performing stocks of 2025.",
        href: "/finance/observatory/market-alpha-2025",
    },
];

export default function ObservatoryLandingPage() {
    return (
        <MarketingPage>
            <PageIntro
                eyebrow="Finance · Observatory"
                title="Market research built for pattern recognition."
                description="Deep dives on catalysts, price action, and the signals that showed up before the move."
            />
            <section className="content-section">
                <div className="page-container">
                    <div className="section-heading">
                        <div>
                            <h2>Research library</h2>
                            <p>Retrospectives and studies for developing a stronger market playbook.</p>
                        </div>
                    </div>
                    <div className="branch-grid">
                        {reports.map((report) => (
                            <Link key={report.href} href={report.href} className="branch-card">
                                <div className="branch-meta">
                                    <NumberBadge>{report.number}</NumberBadge>
                                    <span>{report.label}</span>
                                </div>
                                <h2>{report.title}</h2>
                                <p>{report.description}</p>
                                <span className="branch-action">Read report ↗</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
            <CTASection />
        </MarketingPage>
    );
}
