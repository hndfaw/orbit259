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
import {
    Layers,
    BookOpen,
    Crosshair,
    Info,
    Zap,
    TrendingUp,
    Search,
    ArrowUpRight,
    Calendar,
} from "lucide-react";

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
interface PriceEvent {
    date: string;
    price: string;
    trend: string; // or 'catalyst' depending on column name
    event: string;
}

interface StockData {
    rank: number;
    ticker: string;
    name: string;
    sector: string;
    returnVal: string;
    catalyst: string; // For the summary table
    corporateProfile: string;
    narrative: string;
    priceActionTracker: PriceEvent[];
    trackerColumns: string[]; // ["Month", "Price", "Trend", "Event"]
    theFind: {
        signal: string;
        entry: string;
    };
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
        rank: 1,
        ticker: "SNDK",
        name: "SanDisk Corporation",
        sector: "Technology / Storage",
        returnVal: "~479%",
        catalyst: "Spin-off valuation reset; AI Flash supercycle.",
        corporateProfile:
            "SanDisk Corporation re-emerged as an independent, publicly traded entity in February 2025, following its spin-off from Western Digital. The company is a global leader in flash memory solutions (NAND), powering everything from consumer electronics to the high-performance Solid State Drives (SSDs) used in AI data centers.",
        narrative:
            "SanDisk experienced a 'triple tailwind' that forced a repricing of the asset: Spin-Off Valuation Reset (initially traded at a discount), AI Storage Demand (massive SSD upgrades for data centers), and S&P 500 Inclusion (triggering massive buying from index funds).",
        trackerColumns: ["Month", "Avg. Price", "Trend", "Key Event / Catalyst"],
        priceActionTracker: [
            {
                date: "Feb '25",
                price: "~$36.00",
                trend: "Base",
                event: "Spin-off debut; initial 'orphan' selling pressure.",
            },
            {
                date: "May '25",
                price: "~$45.00",
                trend: "Accumulation",
                event: "Market begins to recognize AI SSD demand.",
            },
            {
                date: "Aug '25",
                price: "~$115.00",
                trend: "Breakout",
                event: "Reports of tight inventory; first price hikes.",
            },
            {
                date: "Nov '25",
                price: "~$220.00",
                trend: "Surge",
                event: "S&P 500 inclusion announced; 50% contract price hike.",
            },
            {
                date: "Dec '25",
                price: "~$240.00",
                trend: "Peak",
                event: "Institutional FOMO buying.",
            },
        ],
        theFind: {
            signal:
                "The Stock traded flat/down as Western Digital shareholders sold the new shares they didn't want (Feb-Apr 2025).",
            entry:
                "Buying during the consolidation period ($36-$45 range) before the first major price hike announcement in September.",
        },
        chartData: [
            { x: "2025-02-01", y: 36, signal: "Spin-off Debut", narrative: "Orphan selling pressure creates floor." },
            { x: "2025-05-15", y: 45, signal: null },
            { x: "2025-08-15", y: 115, signal: "Breakout", narrative: "Tight inventory & price hikes reported." },
            { x: "2025-11-15", y: 220, signal: "S&P 500 Add", narrative: "Index inclusion triggers gap up." },
            { x: "2025-12-31", y: 240, signal: null },
        ],
    },
    {
        rank: 2,
        ticker: "WDC",
        name: "Western Digital",
        sector: "Technology / Storage",
        returnVal: "~285%",
        catalyst: "Conglomerate breakup; HDD pricing power.",
        corporateProfile:
            "Post-spin-off, Western Digital is a pure-play Hard Disk Drive (HDD) manufacturer. They control roughly half of the global market for mass-capacity drives used by cloud hyperscalers (Google, Amazon, Microsoft).",
        narrative:
            "The market realized that spinning off the capital-intensive Flash business left WDC as a high-free-cash-flow machine. Simultaneously, AI training created a need for massive 'data lakes' stored on cheap HDDs, driving pricing power. In December, the company joined the Nasdaq-100.",
        trackerColumns: ["Quarter", "Price Range", "Valuation Theme", ""],
        priceActionTracker: [
            {
                date: "Q1 2025",
                price: "$50 - $60",
                trend: "Conglomerate Discount",
                event: "(Pre-spin valuation)",
            },
            {
                date: "Q2 2025",
                price: "$80 - $100",
                trend: "Value Discovery",
                event: "(Pure-play HDD thesis forms)",
            },
            {
                date: "Q3 2025",
                price: "$120 - $140",
                trend: "Cyclical Turn",
                event: "(Inventory shortages emerge)",
            },
            {
                date: "Q4 2025",
                price: "$160 - $187",
                trend: "Growth Multiple",
                event: "(Nasdaq-100 inclusion)",
            },
        ],
        theFind: {
            signal:
                "Immediate value disparity (Feb 2025). Analysts noted the standalone HDD business was trading at ~4x EBITDA, while peer Seagate traded at ~10x.",
            entry: "Buying WDC immediately upon the completion of the SanDisk spin-off.",
        },
        chartData: [
            { x: "2025-02-01", y: 55, signal: "Spin Complete", narrative: "Trading at 4x EBITDA vs Peers 10x." },
            { x: "2025-05-15", y: 90, signal: null },
            { x: "2025-08-15", y: 130, signal: "Shortages", narrative: "Inventory shortages drive pricing." },
            { x: "2025-12-15", y: 180, signal: "Nasdaq-100", narrative: "Inclusion validates growth multiple." },
            { x: "2025-12-31", y: 187, signal: null },
        ],
    },
    {
        rank: 3,
        ticker: "STX",
        name: "Seagate Technology",
        sector: "Technology / Storage",
        returnVal: "~232%",
        catalyst: "HAMR technology adoption; Cloud replacement cycle.",
        corporateProfile:
            "Seagate is the primary competitor to WDC. In 2025, they aggressively rolled out HAMR (Heat-Assisted Magnetic Recording) drives, which allow for significantly higher storage density (30TB+ per drive) than competitors.",
        narrative:
            "Data centers ran out of physical space. They couldn't build new facilities fast enough, so they had to replace old drives with denser ones. Seagate was the only supplier with volume HAMR shipments, giving them a temporary monopoly on density.",
        trackerColumns: ["Date", "Price Approx.", "Catalyst", ""],
        priceActionTracker: [
            {
                date: "Jan '25",
                price: "~$85.00",
                trend: "Cloud inventory destocking ends.",
                event: "",
            },
            {
                date: "Apr '25",
                price: "~$120.00",
                trend: "Golden Cross: 50-day MA crosses 200-day MA.",
                event: "",
            },
            {
                date: "July '25",
                price: "~$180.00",
                trend: "Volume shipments of HAMR 30TB drives confirmed.",
                event: "",
            },
            {
                date: "Oct '25",
                price: "~$240.00",
                trend: "Earnings beat driven by hyperscaler demand.",
                event: "",
            },
            {
                date: "Dec '25",
                price: "~$285.00",
                trend: "All-time highs on 2026 guidance.",
                event: "",
            },
        ],
        theFind: {
            signal:
                "The 'Inventory Bottom' (Q1 2025). Cloud providers signaled their inventory levels had dropped to critical lows.",
            entry:
                "Buying when inventory turnover metrics peaked and the technical 'Golden Cross' occurred in April.",
        },
        chartData: [
            { x: "2025-01-15", y: 85, signal: null },
            { x: "2025-04-10", y: 120, signal: "Golden Cross", narrative: "Technical breakout coupled with inventory bottom." },
            { x: "2025-07-15", y: 180, signal: "HAMR Scale", narrative: "30TB+ drives shipping in volume." },
            { x: "2025-10-20", y: 240, signal: null },
            { x: "2025-12-31", y: 285, signal: null },
        ],
    },
    {
        rank: 4,
        ticker: "HOOD",
        name: "Robinhood Markets",
        sector: "Financials",
        returnVal: "~222%",
        catalyst: "Prediction Markets launch; Profitability.",
        corporateProfile:
            "Robinhood shed its 'meme stock' reputation in 2025 by reaching GAAP profitability and launching Prediction Markets, which allow users to trade contracts on election and event outcomes.",
        narrative:
            "The launch of prediction markets in August was a massive hit, generating a new, high-margin revenue stream. This, combined with S&P 500 inclusion in September, forced institutional investors to buy the stock.",
        trackerColumns: ["Month", "Stock Price", "Product/Event", ""],
        priceActionTracker: [
            {
                date: "Jan '25",
                price: "~$35.00",
                trend: "GAAP Profitability confirmed.",
                event: "",
            },
            {
                date: "Jun '25",
                price: "~$50.00",
                trend: "Gold Card rollout accelerates.",
                event: "",
            },
            {
                date: "Aug '25",
                price: "~$65.00",
                trend: "Launch: Prediction Markets (Election Trading).",
                event: "",
            },
            {
                date: "Sept '25",
                price: "~$85.00",
                trend: "Event: S&P 500 Inclusion.",
                event: "",
            },
            {
                date: "Nov '25",
                price: "~$125.00",
                trend: "Election trading volume peaks (2B+ contracts).",
                event: "",
            },
        ],
        theFind: {
            signal:
                "Product Launch Announcement (August 2025). The introduction of prediction markets differentiated them from competitors.",
            entry:
                "Buying the 'News' of the product launch in August ($55 range) to catch the pre-election trading frenzy.",
        },
        chartData: [
            { x: "2025-01-15", y: 35, signal: "Profitability", narrative: "GAAP Profitability Confirmed." },
            { x: "2025-06-15", y: 50, signal: null },
            { x: "2025-08-15", y: 65, signal: "Launch", narrative: "Prediction Markets launch. New asset class created." },
            { x: "2025-09-15", y: 85, signal: "S&P 500", narrative: "Inclusion forces institutional buying." },
            { x: "2025-11-15", y: 125, signal: "Volume Peak", narrative: "Election trading hits 2B+ contracts." },
            { x: "2025-12-31", y: 130, signal: null },
        ],
    },
    {
        rank: 5,
        ticker: "MU",
        name: "Micron Technology",
        sector: "Technology / Semis",
        returnVal: "~177%",
        catalyst: "HBM shortage; 'Sold Out' guidance.",
        corporateProfile:
            "Micron manufactures memory chips (DRAM). They became critical to the AI stack by producing High Bandwidth Memory (HBM) that sits next to NVIDIA GPUs.",
        narrative:
            "In March 2025, management announced they were 'sold out' of HBM capacity for 2025 and most of 2026. This scarcity guaranteed revenue and allowed for massive margin expansion.",
        trackerColumns: ["Event", "Date", "Stock Reaction", "Price Level"],
        priceActionTracker: [
            {
                date: "Dec '24",
                price: "~$85",
                trend: "Neutral",
                event: "Q1 Earnings",
            },
            {
                date: "Mar '25",
                price: "~$115",
                trend: "Gap Up (+15%)",
                event: "'Sold Out' Call",
            },
            {
                date: "June '25",
                price: "~$140",
                trend: "Continuation",
                event: "Price Hikes",
            },
            {
                date: "Sept '25",
                price: "~$170",
                trend: "Breakout",
                event: "HBM3E Volume",
            },
            {
                date: "Dec '25",
                price: "~$235",
                trend: "Highs",
                event: "Year End",
            },
        ],
        theFind: {
            signal:
                "The 'Sold Out' Guidance (March 2025). In commodity cycles, when a company sells out capacity for 18 months, pricing leverage shifts entirely to them.",
            entry: "Buying the earnings gap up in March.",
        },
        chartData: [
            { x: "2024-12-15", y: 85, signal: null },
            { x: "2025-03-15", y: 115, signal: "Sold Out", narrative: "Capacity sold out for 18 months. Pricing power guaranteed." },
            { x: "2025-06-15", y: 140, signal: null },
            { x: "2025-09-15", y: 170, signal: "HBM3E", narrative: "High volume shipments of HBM3E." },
            { x: "2025-12-31", y: 235, signal: null },
        ],
    },
    {
        rank: 6,
        ticker: "WBD",
        name: "Warner Bros. Discovery",
        sector: "Communication",
        returnVal: "~171%",
        catalyst: "M&A bidding war (Netflix vs. Paramount).",
        corporateProfile:
            "A media giant owning HBO, Warner Bros. Studios, and CNN. Deeply undervalued for most of the year due to debt load.",
        narrative:
            "The stock was dead money until the bidding war began. In December 2025, Netflix bid $27.75 for the studios/streaming assets. Days later, Paramount launched a hostile all-cash tender for the whole company at $30.00.",
        trackerColumns: ["Period", "Avg. Price", "Activity", ""],
        priceActionTracker: [
            {
                date: "Jan - Jun",
                price: "$10 - $12",
                trend: "Downtrend / Stagnation.",
                event: "",
            },
            {
                date: "July",
                price: "~$7.50",
                trend: "Low Point: 'Strategic Review' announced.",
                event: "",
            },
            {
                date: "Aug - Nov",
                price: "$8 - $10",
                trend: "Speculation builds.",
                event: "",
            },
            {
                date: "Dec 5",
                price: "$26.00",
                trend: "Spike: Netflix Bid Announced.",
                event: "",
            },
            {
                date: "Dec 8",
                price: "$29.50",
                trend: "Spike: Paramount Hostile Tender.",
                event: "",
            },
        ],
        theFind: {
            signal:
                "'Everything is on the table' (July 2025). CEO David Zaslav signaled a willingness to break up the company when the stock was at $7.",
            entry: "Deep Value purchase at <6x EBITDA.",
        },
        chartData: [
            { x: "2025-01-15", y: 11, signal: null },
            { x: "2025-07-15", y: 7.5, signal: "Strategic Review", narrative: "CEO puts everything on the table. Floor established." },
            { x: "2025-11-15", y: 9, signal: null },
            { x: "2025-12-05", y: 26, signal: "Netflix Bid", narrative: "Netflix bids $27.75 for assets." },
            { x: "2025-12-08", y: 29.5, signal: "Paramount Bid", narrative: "Hostile tender offer at $30.00." },
            { x: "2025-12-31", y: 30, signal: null },
        ],
    },
    {
        rank: 7,
        ticker: "NEM",
        name: "Newmont Corporation",
        sector: "Materials / Mining",
        returnVal: "~164%",
        catalyst: "Gold price rally; Flight to safety.",
        corporateProfile:
            "Newmont is the world's largest gold mining company. As a miner, Newmont offers 'operational leverage'—its profits expand faster than the metal price when gold rises above production costs.",
        narrative:
            "Gold prices shattered records in 2025 due to geopolitical instability. Newmont acted as a leveraged play on this trend.",
        trackerColumns: ["Quarter", "Gold Price", "NEM Stock", "Leverage Effect"],
        priceActionTracker: [
            {
                date: "Q1 '25",
                price: "$2,100",
                trend: "~$35",
                event: "Flat",
            },
            {
                date: "Q2 '25",
                price: "$2,400",
                trend: "~$52",
                event: "Breakout",
            },
            {
                date: "Q3 '25",
                price: "$2,650",
                trend: "~$75",
                event: "Acceleration",
            },
            {
                date: "Q4 '25",
                price: "$3,000+",
                trend: "~$98",
                event: "Peak Profitability",
            },
        ],
        theFind: {
            signal:
                "The Golden Cross (April 2025). NEM stock crossed above its 200-day moving average as gold prices broke $2,400.",
            entry: "Buying the technical breakout in April.",
        },
        chartData: [
            { x: "2025-01-15", y: 35, signal: null },
            { x: "2025-04-15", y: 52, signal: "Golden Cross", narrative: "Stock crosses 200DMA as Gold breaks $2,400." },
            { x: "2025-08-15", y: 75, signal: null },
            { x: "2025-12-15", y: 98, signal: "Peak", narrative: "Gold > $3,000 oz. Leverage effect maximizes margins." },
            { x: "2025-12-31", y: 102, signal: null },
        ],
    },
];

export default function MarketAlphaReport() {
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

                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 pt-32 pb-24 space-y-24">
                {/* Executive Summary & Intro */}
                <section className="space-y-12 animate-fade-in-up">
                    <div className="text-center max-w-4xl mx-auto space-y-6">
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight">
                            Anatomy of the <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] to-[#10B981]">
                                S&P 500's Top Performers
                            </span>
                        </h2>
                        <p className="text-lg md:text-xl text-slate-400 font-light px-4">
                            A Retrospective Analysis of Structural Dislocations and Secular Trends
                        </p>
                        <div className="inline-flex items-center justify-center gap-2 text-xs md:text-sm text-[#F59E0B] font-bold uppercase tracking-widest bg-[#F59E0B]/10 py-2 px-4 rounded-full whitespace-nowrap">
                            <Calendar className="w-4 h-4" /> December 16, 2025
                        </div>
                    </div>


                    <div className="bg-[#1E293B] p-6 md:p-12 rounded-3xl border border-slate-700/50 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 md:p-8 opacity-5">
                            <TrendingUp className="w-32 h-32 md:w-64 md:h-64 text-white" />
                        </div>
                        <div className="relative z-10 max-w-3xl">
                            <h3 className="text-xl md:text-2xl font-bold text-white mb-6 flex items-center gap-3">
                                <span className="w-1 h-8 bg-[#3B82F6] rounded-full shrink-0"></span>
                                Executive Summary: The Year of Structure and Infrastructure
                            </h3>
                            <div className="space-y-6 text-slate-300 text-base md:text-lg leading-relaxed">
                                <p>
                                    The equity landscape of 2025 was defined not merely by the continuation of the artificial intelligence (AI) secular bull market, but by its broadening into the physical and structural infrastructure required to sustain it.
                                </p>
                                <p>
                                    While 2023 and 2024 were characterized by the meteoric rise of chip designers and hyperscalers, 2025 became the year of the <strong className="text-white">"enablers"</strong>—the companies providing the essential storage, memory, and financial rails for the next generation of the digital economy.
                                </p>
                                <p>
                                    The S&P 500’s performance was idiosyncratic, driven by special situations: corporate breakups, strategic mergers, and cyclical inflections. The top performers were companies that underwent significant structural transformations or found themselves at the precise intersection of supply scarcity and insatiable demand.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Rank Table */}
                    <div className="overflow-x-auto rounded-2xl border border-slate-800 shadow-xl">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#0B1120] text-slate-400 text-xs uppercase tracking-widest">
                                    <th className="p-4 border-b border-slate-800">Rank</th>
                                    <th className="p-4 border-b border-slate-800">Company</th>
                                    <th className="p-4 border-b border-slate-800">Ticker</th>
                                    <th className="p-4 border-b border-slate-800">Sector</th>
                                    <th className="p-4 border-b border-slate-800">Primary Catalyst</th>
                                    <th className="p-4 border-b border-slate-800 text-right">Est. Return</th>
                                </tr>
                            </thead>
                            <tbody className="bg-[#1E293B]/50 text-sm font-medium text-slate-300">
                                {stocks.map((s) => (
                                    <tr key={s.ticker} className="hover:bg-slate-800/50 transition-colors border-b border-slate-800 last:border-0 group">
                                        <td className="p-4 text-white font-bold group-hover:text-[#3B82F6] transition-colors">{s.rank}</td>
                                        <td className="p-4 text-white font-bold">{s.name}</td>
                                        <td className="p-4 text-[#3B82F6] font-mono">{s.ticker}</td>
                                        <td className="p-4 text-slate-400">{s.sector}</td>
                                        <td className="p-4 text-slate-400">{s.catalyst}</td>
                                        <td className="p-4 text-right text-[#10B981] font-bold">{s.returnVal}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Stock Container */}
                <div id="stock-feed" className="space-y-32">
                    {stocks.map((stock) => (
                        <StockCard key={stock.ticker} stock={stock} />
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
        </div >
    );
}

function StockCard({ stock }: { stock: StockData }) {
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
                    // @ts-ignore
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
        <article className="group animate-fade-in-up scroll-mt-32" id={stock.ticker.toLowerCase()}>
            {/* Title Bar */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-4">
                    <h3 className="text-6xl font-black text-white opacity-10 group-hover:opacity-20 transition-opacity select-none">
                        0{stock.rank}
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
                        2025 Return
                    </div>
                    <div className="text-3xl font-bold text-[#10B981]">
                        {stock.returnVal}
                    </div>
                </div>
            </div>

            <div className="space-y-12">

                {/* Narrative Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <div>
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                Corporate Profile
                            </h4>
                            <p className="text-slate-300 leading-relaxed text-base border-l-2 border-slate-700 pl-4">
                                {stock.corporateProfile}
                            </p>
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-[#3B82F6]" /> The 2025 Narrative
                            </h4>
                            <p className="text-white leading-relaxed text-lg font-medium">
                                {stock.narrative}
                            </p>
                        </div>
                    </div>

                    {/* "The Find" Box */}
                    <div className="bg-[#1E293B] bg-gradient-to-b from-[#1E293B] to-[#0B1120] p-6 rounded-2xl border border-[#F59E0B]/30 shadow-[0_0_30px_rgba(245,158,11,0.1)] relative overflow-hidden group/find">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/find:opacity-20 transition-opacity">
                            <Search className="w-24 h-24 text-[#F59E0B]" />
                        </div>
                        <h4 className="text-[#F59E0B] font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                            <Crosshair className="w-4 h-4" /> The "Find" Strategy
                        </h4>

                        <div className="space-y-6 relative z-10">
                            <div>
                                <span className="text-xs uppercase text-slate-500 font-bold block mb-1">The Signal</span>
                                <p className="text-slate-200 text-sm leading-relaxed">{stock.theFind.signal}</p>
                            </div>
                            <div>
                                <span className="text-xs uppercase text-slate-500 font-bold block mb-1">The Entry</span>
                                <p className="text-white font-bold text-sm leading-relaxed flex items-center gap-2">
                                    <ArrowUpRight className="w-4 h-4 text-[#10B981]" />
                                    {stock.theFind.entry}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Price Action Tracker & Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Table */}
                    <div className="bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden">
                        <div className="p-4 border-b border-slate-800 bg-[#0B1120]">
                            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-[#3B82F6]" /> Price Action Tracker
                            </h4>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#0B1120]/50 text-slate-500 text-xs uppercase">
                                    <tr>
                                        {stock.trackerColumns.filter(c => c).map(c => (
                                            <th key={c} className="p-3 border-b border-slate-800">{c}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {stock.priceActionTracker.map((row, i) => (
                                        <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                                            <td className="p-3 font-mono text-slate-400">{row.date}</td>
                                            <td className="p-3 text-white font-bold">{row.price}</td>
                                            <td className="p-3 text-[#3B82F6]">{row.trend}</td>
                                            <td className="p-3 text-slate-400 text-xs">{row.event}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Right: Chart */}
                    <div className="relative bg-slate-900/50 p-6 rounded-2xl border border-slate-800 h-[320px]">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-widest">
                                Visualizing The Breakout
                            </h4>
                            <div className="flex gap-2 text-[10px] font-bold uppercase">
                                <span className="px-2 py-1 bg-[#F59E0B]/20 text-[#F59E0B] rounded">
                                    Signal
                                </span>
                            </div>
                        </div>

                        <div className="w-full h-[220px]">
                            <Line data={data} options={options} />
                        </div>
                    </div>
                </div>

            </div>
        </article>
    );
}
