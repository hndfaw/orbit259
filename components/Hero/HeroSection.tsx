'use client';

import { motion } from 'framer-motion';
import MagneticButton from '@/components/ui/MagneticButton';
import { ArrowRight } from 'lucide-react';

export default function HeroSection() {
    return (
        <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
            {/* Abstract AI Core Visual */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] -z-10 opacity-40 pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.1, 1], rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border border-indigo-500/20"
                />
                <motion.div
                    animate={{ scale: [1.1, 1, 1.1], rotate: -360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-12 rounded-full border border-purple-500/20"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 blur-3xl rounded-full animate-pulse" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10 max-w-4xl mx-auto"
            >
                <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-indigo-300">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    System Online
                </div>

                <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
                    Intelligence in <br />
                    <span className="text-indigo-400">Orbit259</span>
                </h1>

                <p className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed">
                    We design and build custom AI agents that accelerate your team&apos;s work. A done-for-you studio for businesses that want results, not just tools.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <MagneticButton
                        disabled
                        className="bg-white/50 text-white/50 cursor-not-allowed border-transparent hover:bg-white/50"
                    >
                        Contact Us
                    </MagneticButton>
                    <a href="/services">
                        <MagneticButton className="bg-transparent hover:bg-white/5">
                            <span className="flex items-center gap-2">
                                View Services <ArrowRight className="w-4 h-4" />
                            </span>
                        </MagneticButton>
                    </a>
                </div>
            </motion.div>
        </section >
    );
}
