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
    {
        step: "Step 01",
        title: "Discover",
        description: "We map your workflows and identify where agents create the most leverage.",
    },
    {
        step: "Step 02",
        title: "Design",
        description:
            "We define behavior, guardrails, and the human-in-the-loop points before writing code.",
    },
    {
        step: "Step 03",
        title: "Build",
        description: "We build and evaluate the agent against your real cases until it's dependable.",
    },
    {
        step: "Step 04",
        title: "Integrate",
        description: "We connect it to your systems, hand off cleanly, and support it in production.",
    },
];

export default function Home() {
    return (
        <MarketingPage>
            <section className="bg-[#0B1B31]">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-44">
                    <div className="inline-flex rounded-lg bg-[#153763] px-7 py-4 text-2xl font-bold text-[#86B7FF]">
                        Applied AI for enterprise teams
                    </div>

                    <h1 className="mt-20 max-w-6xl text-6xl font-black leading-[1.05] tracking-tight text-white md:text-8xl lg:text-[7.25rem]">
                        Custom AI agents that accelerate your team&apos;s work.
                    </h1>

                    <p className="mt-14 max-w-6xl text-3xl leading-relaxed text-[#AFC0D8]">
                        Orbit259 is a done-for-you studio. We design, build, and integrate agents that deliver
                        measurable outcomes, securely, on your stack, with your people in control.
                    </p>

                    <div className="mt-16 flex flex-col gap-6 sm:flex-row">
                        <Link
                            href="mailto:hello@orbit259.com"
                            className="rounded-xl bg-[#1F73E8] px-12 py-7 text-center text-2xl font-bold text-white transition-colors hover:bg-[#155FCC]"
                        >
                            Book a consultation
                        </Link>
                        <Link
                            href="/services"
                            className="rounded-xl border-2 border-[#4A5D77] px-12 py-7 text-center text-2xl font-bold text-white transition-colors hover:border-[#86B7FF] hover:bg-white/5"
                        >
                            View services
                        </Link>
                    </div>
                </div>
            </section>

            <section id="about" className="bg-white">
                <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 md:grid-cols-2 lg:px-8 lg:py-36">
                    <h2 className="text-5xl font-black leading-[1.08] tracking-tight text-[#0A1830] md:text-7xl">
                        We build agents that do the work, not demos that impress.
                    </h2>
                    <p className="text-3xl leading-relaxed text-[#46536B]">
                        Most AI projects stall between a promising prototype and something a business can actually
                        rely on. Orbit259 closes that gap. We scope the high-impact use cases, build the agents end
                        to end, and connect them to the systems your team already uses, so the value shows up in your
                        operations, not a slide.
                    </p>
                </div>
            </section>

            <section className="border-y border-[#E7EDF6] bg-[#F5F8FC]">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-32">
                    <SectionHeader
                        title="What we build"
                        description="Comprehensive AI solutions designed to augment your workforce."
                        action={
                            <Link href="/services" className="text-2xl font-black text-[#1F73E8] hover:text-[#155FCC]">
                                All services -&gt;
                            </Link>
                        }
                    />

                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {services.map((service) => (
                            <article
                                key={service.number}
                                className="rounded-3xl border border-[#DDE6F1] bg-white p-12 shadow-sm"
                            >
                                <NumberBadge>{service.number}</NumberBadge>
                                <h3 className="mt-12 text-4xl font-black leading-tight tracking-tight text-[#0A1830]">
                                    {service.title}
                                </h3>
                                <p className="mt-8 text-2xl leading-relaxed text-[#46536B]">{service.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-36">
                    <SectionHeader
                        title="How we work"
                        description="A focused engagement, from first use case to a system your team relies on."
                    />

                    <div className="mt-20 grid border-t-4 border-[#0A1830] md:grid-cols-4">
                        {processSteps.map((item) => (
                            <article
                                key={item.step}
                                className="border-[#DDE6F1] py-14 md:border-l md:px-12 first:md:border-l-0"
                            >
                                <p className="text-2xl font-black text-[#1F73E8]">{item.step}</p>
                                <h3 className="mt-10 text-4xl font-black text-[#0A1830]">{item.title}</h3>
                                <p className="mt-8 text-2xl leading-relaxed text-[#46536B]">{item.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <CTASection />
        </MarketingPage>
    );
}
