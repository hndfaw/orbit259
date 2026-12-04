import Link from "next/link";
import {
    CTASection,
    MarketingPage,
    NumberBadge,
    SectionHeader,
    StillHero,
} from "@/components/Website/MarketingShell";

const services = [
    {
        number: "01",
        title: "Conversational Agents",
        description:
            "Support, intake, and triage 24/7 that understands context, tone, and your business rules, with seamless human handoff.",
    },
    {
        number: "02",
        title: "Internal Copilots",
        description:
            "Assistants that draft, summarize, and answer internal queries from your knowledge base, securely, on your data.",
    },
    {
        number: "03",
        title: "Workflow Automation",
        description:
            "Multi-step agents that collect data, fill forms, and update systems, with error handling and audit logging.",
    },
    {
        number: "04",
        title: "System Integration",
        description:
            "We connect agents to your existing ecosystem (CRM, ERP, helpdesk) for real-time action, not just chat.",
    },
    {
        number: "05",
        title: "Domain-Specific Assistants",
        description:
            "Specialized agents for niche work like legal research, financial analysis, and medical coding, fine-tuned for precision.",
    },
    {
        number: "06",
        title: "Strategic Consulting",
        description:
            "We identify high-impact use cases and build a roadmap: feasibility studies, ROI analysis, and pilot programs.",
    },
];

const processSteps = [
    { step: "Step 01", title: "Discover", description: "We map your workflows and identify where agents create the most leverage." },
    { step: "Step 02", title: "Design", description: "We define behavior, guardrails, and the human-in-the-loop points before writing code." },
    { step: "Step 03", title: "Build", description: "We build and evaluate the agent against your real cases until it's dependable." },
    { step: "Step 04", title: "Integrate", description: "We connect it to your systems, hand off cleanly, and support it in production." },
];

export default function Home() {
    return (
        <MarketingPage home>
            <StillHero />

            <section className="content-section studio-overview">
                <div className="page-container">
                    <p className="eyebrow">Applied AI for enterprise teams</p>
                    <h1>Custom AI agents that accelerate your team&apos;s work.</h1>
                    <p>
                        Orbit259 is a done-for-you studio. We design, build, and integrate agents that deliver
                        measurable outcomes, securely, on your stack, with your people in control.
                    </p>
                    <div className="studio-links">
                        <Link href="mailto:hello@orbit259.ai">Book a consultation</Link>
                        <Link href="/services">View services ↗</Link>
                    </div>
                </div>
            </section>

            <section id="about" className="content-section about-section">
                <div className="page-container">
                    <h2>We build agents that do the work, not demos that impress.</h2>
                    <p>
                        Most AI projects stall between a promising prototype and something a business can actually
                        rely on. Orbit259 closes that gap. We scope the high-impact use cases, build the agents end
                        to end, and connect them to the systems your team already uses, so the value shows up in your
                        operations, not a slide.
                    </p>
                </div>
            </section>

            <section className="content-section">
                <div className="page-container">
                    <SectionHeader
                        title="What we build"
                        description="Comprehensive AI solutions designed to augment your workforce."
                        action={<Link href="/services">All services ↗</Link>}
                    />
                    <div className="service-grid">
                        {services.map((service) => (
                            <article key={service.number} className="service-card">
                                <NumberBadge>{service.number}</NumberBadge>
                                <h3>{service.title}</h3>
                                <p>{service.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="content-section">
                <div className="page-container">
                    <SectionHeader
                        title="How we work"
                        description="A focused engagement, from first use case to a system your team relies on."
                    />
                    <div className="steps-grid">
                        {processSteps.map((item) => (
                            <article key={item.step} className="step-card">
                                <NumberBadge>{item.step}</NumberBadge>
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <CTASection />
        </MarketingPage>
    );
}
