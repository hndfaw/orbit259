"use client";

import React from "react";
import Link from "next/link";
import { Inter } from "next/font/google";
import { ArrowRight, TrendingUp, Crosshair, ArrowLeft } from "lucide-react";
import MagneticButton from "@/components/ui/MagneticButton";

const inter = Inter({ subsets: ["latin"] });

export default function FinanceLandingPage() {
    const currentYear = new Date().getFullYear();

    return (
        <div
            className={`${inter.className} min-h-screen bg-[#0F172A] text-[#E2E8F0] selection:bg-[#3B82F6] selection:text-white`}
        >
            {/* Header / Back Button */}
            <div className="max-w-7xl mx-auto px-6 pt-10">
                <Link href="/" className="inline-block mb-8">
                    <MagneticButton className="bg-white/5 border-white/10 hover:bg-white/10 px-6 py-3">
                        <span className="flex items-center gap-2 text-sm text-white">
                            <ArrowLeft className="w-4 h-4" /> Back to Orbit
                        </span>
                    </MagneticButton>
                </Link>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 pb-24">
                <div className="max-w-3xl mb-16">
                    <h2 className="text-4xl font-black text-white leading-tight mb-4">Finance</h2>
                    <p className="text-lg text-slate-400">
                        Choose a branch for research, retrospectives, and live trading workflows.
                    </p>
                </div>

                {/* Grid of Branches */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <Link
                        href="/finance/observatory"
                        className="group block relative bg-[#1E293B] border border-slate-700/50 rounded-2xl overflow-hidden hover:border-[#3B82F6]/50 transition-all duration-300 hover:shadow-2xl hover:shadow-[#3B82F6]/10 hover:-translate-y-1"
                    >
                        <div className="h-48 bg-gradient-to-br from-[#0B1120] to-[#1e3a8a] relative p-6 flex flex-col justify-end">
                            <div className="absolute top-4 right-4 bg-[#F59E0B] text-[#0B1120] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                                Research
                            </div>
                            <TrendingUp className="w-12 h-12 text-[#3B82F6] opacity-20 absolute top-6 left-6" />
                        </div>
                        <div className="p-8">
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#3B82F6] transition-colors">
                                Observatory
                            </h3>
                            <p className="text-slate-400 text-sm mb-6 line-clamp-2">
                                Research & retrospective deep dives.
                            </p>
                            <div className="flex items-center text-[#3B82F6] text-sm font-bold uppercase tracking-wide gap-2">
                                Explore Branch <ArrowRight className="w-4 h-4" />
                            </div>
                        </div>
                    </Link>

                    <Link
                        href="/finance/mission-control"
                        className="group block relative bg-[#1E293B] border border-slate-700/50 rounded-2xl overflow-hidden hover:border-[#3B82F6]/50 transition-all duration-300 hover:shadow-2xl hover:shadow-[#3B82F6]/10 hover:-translate-y-1"
                    >
                        <div className="h-48 bg-gradient-to-br from-[#0B1120] to-[#1e3a8a] relative p-6 flex flex-col justify-end">
                            <div className="absolute top-4 right-4 bg-[#10B981] text-[#0B1120] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                                Live Tools
                            </div>
                            <Crosshair className="w-12 h-12 text-[#3B82F6] opacity-20 absolute top-6 left-6" />
                        </div>
                        <div className="p-8">
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#3B82F6] transition-colors">
                                Mission Control
                            </h3>
                            <p className="text-slate-400 text-sm mb-6 line-clamp-2">
                                Live trading tools & playbook.
                            </p>
                            <div className="flex items-center text-[#3B82F6] text-sm font-bold uppercase tracking-wide gap-2">
                                Explore Branch <ArrowRight className="w-4 h-4" />
                            </div>
                        </div>
                    </Link>
                </div>
            </main>

            <footer className="text-center py-12 text-slate-600 text-sm border-t border-slate-800">
                <p>&copy; {currentYear} Orbit259 Analytics. Use of this site is educational.</p>
            </footer>
        </div>
    );
}
