'use client';

import FeatureCard from './FeatureCard';
import { MessageSquare, Bot, Workflow, Network } from 'lucide-react';

const features = [
    {
        title: "Conversational Agents",
        description: "Custom chatbots for support, intake, and triage. We build agents that understand your business context.",
        icon: <MessageSquare className="w-6 h-6" />
    },
    {
        title: "Internal Copilots",
        description: "Assistants that help your team draft responses, summarize docs, and automate repetitive admin tasks.",
        icon: <Bot className="w-6 h-6" />
    },
    {
        title: "Workflow Automation",
        description: "Agents that follow multi-step procedures: collecting info, filling forms, and updating your systems.",
        icon: <Workflow className="w-6 h-6" />
    },
    {
        title: "System Integration",
        description: "We connect AI directly to your existing tools (CRM, Helpdesk, API) so you don't have to switch platforms.",
        icon: <Network className="w-6 h-6" />
    }
];

export default function FeaturesSection() {
    return (
        <section className="py-32 px-4 relative z-10">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-20">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">Augment, Don&apos;t Replace</h2>
                    <p className="text-white/60 max-w-2xl mx-auto">
                        We build practical AI solutions that speed up existing work and help your team do more, with humans always in control.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <FeatureCard key={index} {...feature} />
                    ))}
                </div>
            </div>
        </section>
    );
}
