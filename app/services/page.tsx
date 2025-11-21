'use client';

import { motion } from 'framer-motion';
import StarField from '@/components/Background/StarField';
import MagneticButton from '@/components/ui/MagneticButton';
import { ArrowLeft, MessageSquare, Bot, Workflow, Network, Search, Shield } from 'lucide-react';
import Link from 'next/link';
import ServiceCard from '@/components/Services/ServiceCard';

const services = [
    {
        title: "Conversational Agents",
        description: "Intelligent chatbots that handle customer support, intake, and triage 24/7. We design agents that understand context, tone, and your specific business rules.",
        icon: <MessageSquare className="w-8 h-8" />,
        features: ["Natural Language Understanding", "Sentiment Analysis", "Seamless Human Handoff"]
    },
    {
        title: "Internal Copilots",
        description: "Empower your team with AI assistants that draft emails, summarize documents, and answer internal queries instantly.",
        icon: <Bot className="w-8 h-8" />,
        features: ["Knowledge Base Integration", "Document Analysis", "Secure Data Handling"]
    },
    {
        title: "Workflow Automation",
        description: "End-to-end automation agents that perform multi-step tasks: collecting data, filling forms, and updating your systems without human intervention.",
        icon: <Workflow className="w-8 h-8" />,
        features: ["Multi-step Logic", "Error Handling", "Audit Logging"]
    },
    {
        title: "System Integration",
        description: "We don't just build chatbots; we connect them to your existing ecosystem (CRM, ERP, Helpdesk) for real-time actions.",
        icon: <Network className="w-8 h-8" />,
        features: ["API Development", "Legacy System Support", "Real-time Sync"]
    },
    {
        title: "Domain-Specific Assistants",
        description: "Specialized agents for niche tasks like legal research, financial analysis, or medical coding.",
        icon: <Search className="w-8 h-8" />,
        features: ["Custom Model Fine-tuning", "Industry Compliance", "High Precision"]
    },
    {
        title: "Strategic Consulting",
        description: "We help you identify high-impact AI use cases and build a roadmap for implementation.",
        icon: <Shield className="w-8 h-8" />,
        features: ["Feasibility Studies", "ROI Analysis", "Pilot Programs"]
    }
];

export default function ServicesPage() {
    return (
        <main className="min-h-screen bg-[#030305] text-white selection:bg-indigo-500/30 pb-20">
            <StarField />

            <div className="relative z-10 max-w-7xl mx-auto px-4 pt-10">
                <Link href="/" className="inline-block mb-12">
                    <MagneticButton className="bg-white/5 border-white/10 hover:bg-white/10 px-6 py-3">
                        <span className="flex items-center gap-2 text-sm">
                            <ArrowLeft className="w-4 h-4" /> Back to Orbit
                        </span>
                    </MagneticButton>
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-20"
                >
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
                        Our Services
                    </h1>
                    <p className="text-xl text-white/60 max-w-2xl mx-auto">
                        Comprehensive AI solutions designed to augment your workforce and accelerate business outcomes.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service, index) => (
                        <ServiceCard key={index} {...service} index={index} />
                    ))}
                </div>
            </div>
        </main>
    );
}
