import Link from "next/link";
import {
    CTASection,
    MarketingPage,
    NumberBadge,
    PageIntro,
} from "@/components/Website/MarketingShell";

const services = [
    {
        number: "01",
        title: "Conversational Agents",
        description:
            "Support, intake, and triage agents that understand business context, customer tone, and when a human should step in.",
        features: ["Customer support", "Lead intake", "Case triage"],
    },
    {
        number: "02",
        title: "Internal Copilots",
        description:
            "Secure assistants that help teams draft responses, summarize documents, search knowledge bases, and answer operational questions.",
        features: ["Knowledge search", "Document summaries", "Team assistants"],
    },
    {
        number: "03",
        title: "Workflow Automation",
        description:
            "Agents that move across steps: collecting data, checking rules, updating records, and logging what happened.",
        features: ["Multi-step procedures", "Audit trails", "Exception handling"],
    },
    {
        number: "04",
        title: "System Integration",
        description:
            "We connect AI agents to the tools your team already uses, from CRMs and helpdesks to internal APIs and legacy systems.",
        features: ["CRM actions", "API integration", "Real-time sync"],
    },
    {
        number: "05",
        title: "Domain-Specific Assistants",
        description:
            "Specialized agents for high-precision work where context matters, including finance, legal, healthcare, and research workflows.",
        features: ["Custom instructions", "Evaluation sets", "Quality controls"],
    },
    {
        number: "06",
        title: "Strategic Consulting",
        description:
            "A focused roadmap for the AI opportunities worth building, with feasibility, ROI, and pilot planning built in.",
        features: ["Use-case discovery", "Pilot planning", "ROI analysis"],
    },
];

export default function ServicesPage() {
    return (
        <MarketingPage>
            <PageIntro
                eyebrow="Services"
                title="Practical AI systems for the work your team repeats."
                description="Orbit259 designs, builds, and integrates agents that fit your workflows, data, and guardrails."
            />

            <section className="content-section">
                <div className="page-container">
                    <div className="section-heading">
                        <div>
                            <h2>What we build</h2>
                            <p>Each engagement is scoped around measurable operating leverage, not novelty.</p>
                        </div>
                    </div>
                    <div className="service-grid">
                        {services.map((service) => (
                            <article key={service.number} className="service-card">
                                <NumberBadge>{service.number}</NumberBadge>
                                <h2>{service.title}</h2>
                                <p>{service.description}</p>
                                <ul>
                                    {service.features.map((feature) => <li key={feature}>{feature}</li>)}
                                </ul>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="content-section">
                <div className="page-container services-about">
                    <h2>Built around your stack, not a generic demo.</h2>
                    <div className="services-about-copy">
                        <p>
                            We start with the work people already do: the tickets, spreadsheets, systems, approvals,
                            handoffs, and edge cases. Then we design agents that can be evaluated against those real
                            cases before they reach production.
                        </p>
                        <p>The outcome is an AI workflow your team can trust, measure, and improve over time.</p>
                        <Link href="/#contact">Start with a consultation ↗</Link>
                    </div>
                </div>
            </section>

            <CTASection />
        </MarketingPage>
    );
}
