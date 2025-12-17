"use client";

import React from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    TimeScale,
    Filler,
    ScriptableContext,
} from "chart.js";
import { Line } from "react-chartjs-2";
import "chartjs-adapter-date-fns";
import { Inter } from "next/font/google";
import { Layers, BookOpen, Crosshair, Info, Zap } from "lucide-react";

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    TimeScale,
    Filler
);

// Font configuration
const inter = Inter({ subsets: ["latin"] });

// Types
interface StockData {
    ticker: string;
    name: string;
    sector: string;
    returnVal: string;
    narrative: string;
    signals: string[];
    chartData: {
        x: string;
        y: number;
        signal: string | null;
        narrative?: string;
    }[];
}

// Data
const stocks: StockData[] = [
    {
        ticker: "SNDK",
        name: "SanDisk Corporation",
        sector: "Hardware / Storage",
        returnVal: "+457%",
        narrative:
            "SanDisk re-emerged as an independent entity in Feb 2025. The stock was driven by a 'triple tailwind': a valuation reset post-spin, a massive AI-driven demand for high-speed SSDs, and eventual S&P 500 inclusion.",
        signals: [
            "<strong>Feb 24:</strong> Spin-off 'Orphan' entry. Forced selling created a non-fundamental bottom.",
            "<strong>Sept 4:</strong> 10% Price Hike confirmed 'Supercycle' pricing power.",
        ],
        chartData: [
            { x: "2025-01-15", y: 48, signal: null },
            {
                x: "2025-02-24",
                y: 36,
                signal: "Spin-off Bottom",
                narrative:
                    "Forced selling from WDC holders creates artificial floor at $36.",
            },
            { x: "2025-04-10", y: 42, signal: null },
            { x: "2025-06-15", y: 75, signal: null },
            {
                x: "2025-09-04",
                y: 115,
                signal: "Price Hike",
                narrative:
                    "Public 10% price hike confirms supply is stripped. Margins expand.",
            },
            {
                x: "2025-11-24",
                y: 210,
                signal: "S&P 500 Add",
                narrative:
                    "Index inclusion announcement triggers mandated buying gap-up.",
            },
            { x: "2025-12-31", y: 240, signal: null },
        ],
    },
    {
        ticker: "WDC",
        name: "Western Digital",
        sector: "Hardware / Storage",
        returnVal: "+280%",
        narrative:
            "Post-spin, WDC became a pure-play HDD manufacturer. The 'AI Data Lake' thesis drove demand for mass storage, re-rating the stock from a low cyclical multiple to an infrastructure essential.",
        signals: [
            "<strong>Feb 13:</strong> Valuation Arbitrage. Trading at 4x EBITDA vs peers at 10x.",
            "<strong>Oct 6:</strong> Morgan Stanley 'Top Pick' upgrade on AI demand.",
        ],
        chartData: [
            { x: "2025-01-10", y: 45, signal: null },
            {
                x: "2025-02-13",
                y: 52,
                signal: "Arbitrage Open",
                narrative:
                    "Post-spin clarity reveals massive valuation discount vs Seagate.",
            },
            { x: "2025-05-20", y: 78, signal: null },
            {
                x: "2025-10-06",
                y: 135,
                signal: "Analyst Pivot",
                narrative:
                    "Upgrade to 'Overweight' citing unprecedented AI data lake demand.",
            },
            {
                x: "2025-12-12",
                y: 175,
                signal: "Nasdaq-100",
                narrative:
                    "Inclusion validates shift from legacy tech to AI infrastructure.",
            },
            { x: "2025-12-31", y: 198, signal: null },
        ],
    },
    {
        ticker: "HOOD",
        name: "Robinhood Markets",
        sector: "Fintech",
        returnVal: "+233%",
        narrative:
            "HOOD shed its meme status by hitting GAAP profitability and launching 'Prediction Markets'—a monopoly on event contracts (elections) that competitors couldn't touch.",
        signals: [
            "<strong>Aug 15:</strong> Product Launch (Prediction Markets). created a new asset class.",
            "<strong>Sept 5:</strong> S&P 500 Inclusion confirmed institutional grade status.",
        ],
        chartData: [
            { x: "2025-01-01", y: 18, signal: null },
            {
                x: "2025-05-08",
                y: 25,
                signal: "Crypto Pivot",
                narrative: "Expansion into EU Crypto diversifies revenue base.",
            },
            {
                x: "2025-08-15",
                y: 55,
                signal: "Product Launch",
                narrative:
                    "Prediction Markets go live. Millions of contracts traded in Week 1.",
            },
            {
                x: "2025-09-05",
                y: 80,
                signal: "Institutionalizing",
                narrative: "S&P 500 inclusion forces active managers to buy.",
            },
            { x: "2025-12-31", y: 105, signal: null },
        ],
    },
    {
        ticker: "STX",
        name: "Seagate Technology",
        sector: "Hardware / Storage",
        returnVal: "+217%",
        narrative:
            "Seagate led with HAMR technology, enabling 30TB+ drives. This coincided with a 4-year cloud hardware replacement cycle, creating a 'double peak' of demand.",
        signals: [
            "<strong>Apr 16:</strong> Golden Cross (Technical).",
            "<strong>Oct 22:</strong> 'Sold Out' confirmation for HAMR drives.",
        ],
        chartData: [
            { x: "2025-01-01", y: 85, signal: null },
            {
                x: "2025-04-16",
                y: 110,
                signal: "Golden Cross",
                narrative:
                    "Price reclaims 200-day MA while inventory hits critical lows.",
            },
            { x: "2025-07-15", y: 140, signal: null },
            {
                x: "2025-10-22",
                y: 200,
                signal: "Sold Out",
                narrative: "Management confirms 30TB+ drives sold out through 2026.",
            },
            { x: "2025-12-31", y: 280, signal: null },
        ],
    },
    {
        ticker: "WBD",
        name: "Warner Bros. Discovery",
        sector: "Media",
        returnVal: "+181%",
        narrative:
            "A deep value play that turned into a bidding war. Trading at ~$7, it was undervalued relative to its library. In December, Netflix and Paramount engaged in a tender war.",
        signals: [
            "<strong>July 18:</strong> Strategic Review. CEO admits structure isn't working.",
            "<strong>Dec 5:</strong> Netflix Bid ($27.75).",
        ],
        chartData: [
            { x: "2025-01-01", y: 11, signal: null },
            {
                x: "2025-07-18",
                y: 7.5,
                signal: "Deep Value Floor",
                narrative:
                    "CEO puts 'For Sale' sign up. Stock creates hard floor at $7.",
            },
            { x: "2025-11-01", y: 9.0, signal: null },
            {
                x: "2025-12-05",
                y: 27.75,
                signal: "Bidding War",
                narrative:
                    "Netflix bid validates 'Sum of Parts' thesis. Price triples overnight.",
            },
            { x: "2025-12-31", y: 30.5, signal: null },
        ],
    },
    {
        ticker: "MU",
        name: "Micron Technology",
        sector: "Semiconductors",
        returnVal: "+178%",
        narrative:
            "Driven by the shortage of High Bandwidth Memory (HBM) for NVIDIA GPUs. Management confirmed in March they were 'sold out' through 2026.",
        signals: [
            "<strong>Mar 20:</strong> 'Sold Out' Guidance on Earnings Call.",
            "<strong>Sept 23:</strong> Margin Expansion via HBM mix shift.",
        ],
        chartData: [
            { x: "2025-01-01", y: 85, signal: null },
            {
                x: "2025-03-20",
                y: 115,
                signal: "Golden Warning",
                narrative:
                    "Explicitly 'Sold Out' for 18 months. Guarantees pricing power.",
            },
            { x: "2025-06-01", y: 130, signal: null },
            {
                x: "2025-09-23",
                y: 155,
                signal: "Margin Breakout",
                narrative: "High-margin HBM chips become dominant revenue source.",
            },
            { x: "2025-12-31", y: 165, signal: null },
        ],
    },
    {
        ticker: "PLTR",
        name: "Palantir",
        sector: "Software / AI",
        returnVal: "+144%",
        narrative:
            "Proved it could scale beyond government work. US Commercial revenue grew 54% YoY in Q3 via its 'Bootcamp' sales model.",
        signals: [
            "<strong>Feb 4:</strong> Commercial Revenue acceleration.",
            "<strong>May 6:</strong> The 'Bear Trap' Dip.",
        ],
        chartData: [
            { x: "2025-01-01", y: 90, signal: null },
            {
                x: "2025-02-04",
                y: 115,
                signal: "Growth Acceleration",
                narrative:
                    "Q4 Earnings show Commercial revs growing 2x faster than Gov.",
            },
            {
                x: "2025-05-06",
                y: 110,
                signal: "Bear Trap",
                narrative: "Post-earnings dip bought aggressively by institutions.",
            },
            { x: "2025-08-01", y: 160, signal: null },
            { x: "2025-12-31", y: 220, signal: null },
        ],
    },
];

export default function FinancePage() {
    return (
        <div
            className={`${inter.className} min-h-screen bg-[#0F172A] text-[#E2E8F0] selection:bg-[#3B82F6] selection:text-white`}
        >
            {/* Header */}
            <header className="fixed top-0 w-full bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800 z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20">
                            <Layers className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white">
                                Market Alpha <span className="text-[#3B82F6]">2025</span>
                            </h1>
                            <p className="text-[10px] uppercase tracking-widest text-slate-400">
                                Signal Detection Report
                            </p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-[#F59E0B]"></span>{" "}
                            Prediction Point
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-[#3B82F6]"></span> Price
                            Action
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 pt-32 pb-24 space-y-24">
                {/* Intro */}
                <section className="text-center max-w-3xl mx-auto space-y-6 animate-fade-in-up">
                    <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">
                        Anatomy of the{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] to-[#10B981]">
                            Explosion
                        </span>
                    </h2>
                    <p className="text-lg text-slate-400">
                        We analyzed the top 7 performing stocks of 2025 to pinpoint the
                        exact dates and signals where the breakout became predictable.
                        <span className="text-[#F59E0B] font-bold block mt-2">
                            Hover over the orange dots on the charts to see the "Find" logic.
                        </span>
                    </p>
                </section>

                {/* Stock Container */}
                <div id="stock-feed" className="space-y-32">
                    {stocks.map((stock, index) => (
                        <StockCard key={stock.ticker} stock={stock} index={index} />
                    ))}
                </div>
            </main>

            <footer className="text-center py-12 text-slate-600 text-sm border-t border-slate-800">
                <p>&copy; 2025 Orbit259 Analytics. Educational Retrospective.</p>
            </footer>

            <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>
        </div>
    );
}

function StockCard({ stock, index }: { stock: StockData; index: number }) {
    // Chart Logic
    const data = {
        datasets: [
            {
                label: "Price",
                data: stock.chartData,
                borderColor: "#3B82F6",
                borderWidth: 2,
                backgroundColor: (context: ScriptableContext<"line">) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, "rgba(59, 130, 246, 0.2)");
                    gradient.addColorStop(1, "rgba(59, 130, 246, 0)");
                    return gradient;
                },
                fill: true,
                tension: 0.4,
                pointRadius: (ctx: ScriptableContext<"line">) =>
                    // @ts-ignore - raw type inference issue
                    ctx.raw?.signal ? 8 : 0,
                pointHoverRadius: (ctx: ScriptableContext<"line">) =>
                    // @ts-ignore
                    ctx.raw?.signal ? 10 : 0,
                pointBackgroundColor: (ctx: ScriptableContext<"line">) =>
                    // @ts-ignore
                    ctx.raw?.signal ? "#F59E0B" : "#3B82F6",
                pointBorderColor: "#fff",
                pointBorderWidth: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "nearest" as const,
            axis: "x" as const,
            intersect: false,
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: "#0B1120",
                titleColor: "#F59E0B",
                bodyColor: "#E2E8F0",
                borderColor: "#334155",
                borderWidth: 1,
                padding: 12,
                displayColors: false,
                callbacks: {
                    title: (context: any) => {
                        const point = context[0].raw;
                        if (point.signal) return `SIGNAL: ${point.signal}`;
                        return new Date(point.x).toLocaleDateString();
                    },
                    label: (context: any) => {
                        const point = context.raw;
                        if (point.narrative) {
                            const words = point.narrative.split(" ");
                            const lines = [];
                            let line = "";
                            words.forEach((word: string) => {
                                if ((line + word).length > 40) {
                                    lines.push(line);
                                    line = "";
                                }
                                line += word + " ";
                            });
                            lines.push(line);
                            return lines;
                        }
                        return `Price: $${point.y}`;
                    },
                },
            },
        },
        scales: {
            x: {
                type: "time" as const,
                time: { unit: "month" as const },
                grid: { color: "#1E293B" },
                ticks: { color: "#64748B" },
            },
            y: {
                grid: { color: "#1E293B" },
                ticks: { color: "#64748B" },
            },
        },
    };

    return (
        <article className="group animate-fade-in-up">
            {/* Title Bar */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-4">
                    <h3 className="text-6xl font-black text-white opacity-10 group-hover:opacity-20 transition-opacity select-none">
                        0{index + 1}
                    </h3>
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-4xl font-bold text-white tracking-tight">
                                {stock.ticker}
                            </h2>
                            <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300">
                                {stock.sector}
                            </span>
                        </div>
                        <p className="text-[#3B82F6] font-medium mt-1">{stock.name}</p>
                    </div>
                </div>
                <div className="text-right mt-4 md:mt-0">
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">
                        Total Return
                    </div>
                    <div className="text-3xl font-bold text-[#10B981]">
                        {stock.returnVal}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Left: Narrative & Signals */}
                <div className="space-y-8">
                    <div className="bg-[#1E293B] p-8 rounded-2xl border border-slate-700/50 shadow-xl">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <BookOpen className="w-4 h-4" /> The Narrative
                        </h4>
                        <p className="text-slate-300 leading-relaxed text-lg">
                            {stock.narrative}
                        </p>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Crosshair className="w-4 h-4 text-[#F59E0B]" /> The Entry Signals
                        </h4>
                        <ul className="space-y-4">
                            {stock.signals.map((sig, i) => (
                                <li
                                    key={i}
                                    className="flex items-start gap-3 text-slate-300 bg-slate-800/50 p-3 rounded-lg border border-slate-700"
                                >
                                    <Zap className="w-4 h-4 text-[#F59E0B] mt-1 shrink-0" />
                                    <span
                                        className="text-sm"
                                        dangerouslySetInnerHTML={{ __html: sig }}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right: Chart & Timeline */}
                <div className="relative bg-slate-900/50 p-6 rounded-2xl border border-slate-800 h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-widest">
                            Price Trajectory & Signal Points
                        </h4>
                        <div className="flex gap-2 text-[10px] font-bold uppercase">
                            <span className="px-2 py-1 bg-[#F59E0B]/20 text-[#F59E0B] rounded">
                                Signal Event
                            </span>
                        </div>
                    </div>

                    <div className="w-full h-[300px]">
                        <Line data={data} options={options} />
                    </div>

                    <p className="mt-4 text-xs text-center text-slate-500 flex items-center justify-center gap-1">
                        <Info className="w-3 h-3" />
                        Hover over the <span className="text-[#F59E0B]">
                            Orange Points
                        </span>{" "}
                        to see the prediction narrative.
                    </p>
                </div>
            </div>
        </article>
    );
}
