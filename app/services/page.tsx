import Link from "next/link";
import {
    CTASection,
    MarketingPage,
    NumberBadge,
    SectionHeader,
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
            <section className="bg-[#0B1B31]">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-36">
                    <div className="inline-flex rounded-lg bg-[#153763] px-7 py-4 text-2xl font-bold text-[#86B7FF]">
                        Services
                    </div>
                    <h1 className="mt-16 max-w-6xl text-6xl font-black leading-[1.05] tracking-tight text-white md:text-8xl">
                        Practical AI systems for the work your team repeats.
                    </h1>
                    <p className="mt-12 max-w-5xl text-3xl leading-relaxed text-[#AFC0D8]">
                        Orbit259 designs, builds, and integrates agents that fit your workflows, data, and guardrails.
                    </p>
                </div>
            </section>

            <section className="border-y border-[#E7EDF6] bg-[#F5F8FC]">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-32">
                    <SectionHeader
                        title="What we build"
                        description="Each engagement is scoped around measurable operating leverage, not novelty."
                    />

                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {services.map((service) => (
                            <article
                                key={service.number}
                                className="flex min-h-[34rem] flex-col rounded-3xl border border-[#DDE6F1] bg-white p-12 shadow-sm"
                            >
                                <NumberBadge>{service.number}</NumberBadge>
                                <h2 className="mt-12 text-4xl font-black leading-tight tracking-tight text-[#0A1830]">
                                    {service.title}
                                </h2>
                                <p className="mt-8 text-2xl leading-relaxed text-[#46536B]">{service.description}</p>
                                <ul className="mt-10 space-y-4 text-xl font-bold text-[#0A1830]">
                                    {service.features.map((feature) => (
                                        <li key={feature} className="flex gap-3">
                                            <span className="mt-3 h-2 w-2 rounded-full bg-[#1F73E8]" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 md:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-32">
                    <h2 className="text-5xl font-black leading-tight tracking-tight text-[#0A1830] md:text-7xl">
                        Built around your stack, not a generic demo.
                    </h2>
                    <div className="space-y-8 text-2xl leading-relaxed text-[#46536B]">
                        <p>
                            We start with the work people already do: the tickets, spreadsheets, systems, approvals,
                            handoffs, and edge cases. Then we design agents that can be evaluated against those real
                            cases before they reach production.
                        </p>
                        <p>
                            The outcome is an AI workflow your team can trust, measure, and improve over time.
                        </p>
                        <Link href="/#contact" className="inline-flex text-2xl font-black text-[#1F73E8] hover:text-[#155FCC]">
                            Start with a consultation -&gt;
                        </Link>
                    </div>
                </div>
            </section>

            <CTASection />
        </MarketingPage>
    );
}
