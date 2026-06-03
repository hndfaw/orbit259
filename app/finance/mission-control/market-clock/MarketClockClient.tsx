"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    AlertTriangle,
    Clock3,
    Maximize2,
    Minimize2,
    Settings2,
} from "lucide-react";
import { MARKET_CLOCK_TITLE } from "./config";
import { marketClockDisplayFont } from "./fonts";
import {
    deriveMarketClockTimeline,
    formatClock,
    getCurrentDateInputValueInTimeZone,
    getCurrentDateLabelInTimeZone,
    getCurrentMinutesInTimeZone,
    getMarkerRatio,
    getMarketClockPhase,
    hexToRgba,
    tradingDayMetadata,
    type DerivedMarketClockSegment,
    type DerivedMarketClockTimeline,
} from "./timeline-utils";

const timelineResult = deriveMarketClockTimeline(tradingDayMetadata);
const TICK_INTERVAL_MINUTES = 30;
const GRID_RULE_COLOR = "rgba(9, 13, 19, 0.56)";
const SEGMENT_SEPARATOR_COLOR = "rgba(71, 85, 105, 0.34)";
const INACTIVE_SEGMENT_FILL_COLOR = "rgba(30, 41, 59, 0.44)";
const INACTIVE_SEGMENT_RAIL_COLOR = "rgba(100, 116, 139, 0.7)";
const INACTIVE_SEGMENT_LABEL_COLOR = "rgba(148, 163, 184, 0.7)";
const TIMELINE_SURFACE_COLOR = "#090D13";
const PAGE_SURFACE_COLOR = "#0F172A";
const DISPLAY_CLOCK_FORMAT = "h:mm A";
const DISPLAY_CLOCK_FORMAT_LABEL = "12H Clock";
const HEADER_BUTTON_BASE_CLASS = `${marketClockDisplayFont.className} inline-flex items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 motion-reduce:transition-none`;
const HEADER_BUTTON_ACTIVE_CLASS = "border-orange-300/60 bg-orange-400/10 text-orange-100 focus:ring-[#F97316]";
const HEADER_BUTTON_IDLE_CLASS = "border-slate-700/90 bg-white/[0.03] text-white hover:bg-white/[0.08] focus:ring-[#3B82F6]";

export default function MarketClockClient() {
    const [nowMinutes, setNowMinutes] = useState<number | null>(null);
    const [todayLabel, setTodayLabel] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"regular" | "fit">("regular");
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [simulationEnabled, setSimulationEnabled] = useState(false);
    const [simulationMinutes, setSimulationMinutes] = useState<number | null>(
        timelineResult.ok ? timelineResult.data.dayStartMinutes : null
    );
    const [simulationDate, setSimulationDate] = useState("");
    const fullscreenRef = useRef<HTMLDivElement | null>(null);
    const segmentRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const hasAutoScrolledRef = useRef(false);
    const minuteTickTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        const syncNow = () => {
            setNowMinutes(getCurrentMinutesInTimeZone(tradingDayMetadata.meta.timezone));
            setTodayLabel(getCurrentDateLabelInTimeZone(tradingDayMetadata.meta.timezone));
            setSimulationDate((currentDate) => (
                currentDate || getCurrentDateInputValueInTimeZone(tradingDayMetadata.meta.timezone)
            ));
        };
        const scheduleNextSync = () => {
            const millisecondsIntoMinute = Date.now() % 60_000;
            const millisecondsUntilNextMinute = millisecondsIntoMinute === 0
                ? 60_000
                : 60_000 - millisecondsIntoMinute;

            minuteTickTimeoutRef.current = window.setTimeout(() => {
                syncNow();
                scheduleNextSync();
            }, millisecondsUntilNextMinute);
        };

        syncNow();
        scheduleNextSync();

        return () => {
            if (minuteTickTimeoutRef.current !== null) {
                window.clearTimeout(minuteTickTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                setViewMode((currentMode) => currentMode === "fit" ? "regular" : currentMode);
            }
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    useEffect(() => {
        if (viewMode !== "fit") {
            return;
        }

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape") {
                return;
            }

            setViewMode("regular");

            if (document.fullscreenElement) {
                void document.exitFullscreen();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [viewMode]);

    useEffect(() => {
        if (!timelineResult.ok || viewMode !== "regular" || hasAutoScrolledRef.current) {
            return;
        }

        const timelineState = getMarketClockPhase(nowMinutes, timelineResult.data);

        if (!timelineState.activeSegment) {
            return;
        }

        const target = segmentRefs.current[timelineState.activeSegment.id];

        if (!target) {
            return;
        }

        hasAutoScrolledRef.current = true;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        target.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "center",
        });
    }, [nowMinutes, viewMode]);

    async function enterFitMode() {
        setViewMode("fit");

        if (fullscreenRef.current?.requestFullscreen) {
            try {
                await fullscreenRef.current.requestFullscreen();
            } catch {
                // Fall back to the fixed overlay layout if Fullscreen API access is unavailable.
            }
        }
    }

    async function exitFitMode() {
        setViewMode("regular");

        if (document.fullscreenElement) {
            try {
                await document.exitFullscreen();
            } catch {
                // Ignore exit failures and keep the non-fullscreen layout active.
            }
        }
    }

    if (!timelineResult.ok) {
        return (
            <section
                className="border border-red-500/30 bg-[#1E293B] p-6 sm:p-8 shadow-2xl"
                aria-labelledby="market-clock-error-title"
            >
                <div className="flex items-start gap-4">
                    <div className="bg-red-500/10 p-3 text-red-300">
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                    <div className="space-y-3">
                        <h3
                            id="market-clock-error-title"
                            className={`${marketClockDisplayFont.className} text-2xl font-bold tracking-[-0.02em] text-white`}
                        >
                            {MARKET_CLOCK_TITLE} cannot render this metadata
                        </h3>
                        <p className="text-sm text-slate-300">
                            The timeline JSON failed validation, so the module is showing a safe error state instead of a broken schedule.
                        </p>
                        <ul className="space-y-2 text-sm text-red-200">
                            {timelineResult.errors.map((error) => (
                                <li key={error} className="border border-red-500/20 bg-red-500/5 px-4 py-3">
                                    {error}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>
        );
    }

    const timeline = timelineResult.data;
    const simulationMinutesValue = simulationMinutes ?? timeline.dayStartMinutes;
    const effectiveNowMinutes = simulationEnabled ? simulationMinutesValue : nowMinutes;
    const timelineState = getMarketClockPhase(effectiveNowMinutes, timeline);
    const markerRatio = timelineState.phase === "active" || simulationEnabled
        ? getMarkerRatio(effectiveNowMinutes, timeline)
        : null;
    const nowLabel = effectiveNowMinutes === null
        ? "Syncing ET clock"
        : `${formatClock(effectiveNowMinutes, DISPLAY_CLOCK_FORMAT)} ET`;
    const currentDateLabel = simulationEnabled
        ? formatDateInputLabel(simulationDate)
        : todayLabel ?? "Syncing date";
    const dayRangeLabel = `${formatClock(timeline.dayStartMinutes, DISPLAY_CLOCK_FORMAT)} - ${formatClock(timeline.dayEndMinutes, DISPLAY_CLOCK_FORMAT)} ET`;
    const timelineTicks = buildTimelineTicks(timeline, DISPLAY_CLOCK_FORMAT);
    const regularTimelineHeight = getRegularTimelineHeight(timeline);
    const phaseLabel = renderPhaseLabel(timelineState.phase, timelineState.activeSegment);
    const settingsPanelId = viewMode === "fit"
        ? "market-clock-fit-settings"
        : "market-clock-regular-settings";

    function handleSimulationToggle(enabled: boolean) {
        if (enabled) {
            setSimulationMinutes((currentMinutes) => clampMinutes(
                currentMinutes ?? nowMinutes ?? timeline.dayStartMinutes,
                timeline.dayStartMinutes,
                timeline.dayEndMinutes
            ));
            setSimulationDate((currentDate) => (
                currentDate || getCurrentDateInputValueInTimeZone(timeline.meta.timezone)
            ));
        }

        setSimulationEnabled(enabled);
    }

    return (
        <div
            ref={fullscreenRef}
            className={`${marketClockDisplayFont.className} ${viewMode === "fit" ? "fixed inset-0 z-50" : ""}`}
            style={viewMode === "fit" ? { backgroundColor: PAGE_SURFACE_COLOR } : undefined}
        >
            {viewMode === "fit" ? (
                <div className="flex h-full flex-col">
                    <header
                        className="border-b border-slate-800/90 px-4 py-4 backdrop-blur sm:px-6 lg:px-8"
                        style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
                    >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-3">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.24em] text-slate-500`}
                                    >
                                        Mission Control
                                    </p>
                                    <span className="border-l border-slate-800 pl-3 text-sm text-slate-400">
                                        {currentDateLabel}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h3
                                        className={`${marketClockDisplayFont.className} text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl`}
                                    >
                                        {MARKET_CLOCK_TITLE}
                                    </h3>
                                    <span className="border-l border-slate-800 pl-3 text-sm text-slate-400">
                                        {dayRangeLabel}
                                    </span>
                                    <span className="border-l border-slate-800 pl-3 text-sm text-slate-400">
                                        {DISPLAY_CLOCK_FORMAT_LABEL}
                                    </span>
                                    <MarketClockStatusBadge
                                        simulationEnabled={simulationEnabled}
                                        phase={timelineState.phase}
                                        activeSegment={timelineState.activeSegment}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                <div className="min-w-[240px] border-l border-slate-800 pl-4 text-right sm:min-w-[260px]">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.2em] text-slate-500`}
                                    >
                                        {simulationEnabled ? "Simulated ET" : "Current ET"}
                                    </p>
                                    <p className={`${marketClockDisplayFont.className} text-lg font-bold text-white`}>
                                        {nowLabel}
                                    </p>
                                    <p className="whitespace-nowrap text-sm text-slate-400">
                                        {phaseLabel}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSettingsOpen((isOpen) => !isOpen);
                                    }}
                                    aria-expanded={settingsOpen}
                                    aria-controls={settingsPanelId}
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${
                                        settingsOpen ? HEADER_BUTTON_ACTIVE_CLASS : HEADER_BUTTON_IDLE_CLASS
                                    }`}
                                >
                                    <Settings2 className="h-4 w-4" />
                                    Settings
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void exitFitMode();
                                    }}
                                    aria-pressed={viewMode === "fit"}
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${HEADER_BUTTON_IDLE_CLASS}`}
                                >
                                    <Minimize2 className="h-4 w-4" />
                                    Exit fit view
                                </button>
                            </div>
                        </div>

                        {settingsOpen ? (
                            <MarketClockSettingsPanel
                                panelId={settingsPanelId}
                                timeline={timeline}
                                simulationEnabled={simulationEnabled}
                                simulationMinutes={simulationMinutesValue}
                                simulationDate={simulationDate}
                                onSimulationToggle={handleSimulationToggle}
                                onSimulationMinutesChange={setSimulationMinutes}
                                onSimulationDateChange={setSimulationDate}
                            />
                        ) : null}
                    </header>

                    <div className="min-h-0 flex-1">
                        <TimelineBoard
                            variant="fit"
                            timeline={timeline}
                            timelineState={timelineState}
                            ticks={timelineTicks}
                            markerRatio={markerRatio}
                            nowLabel={nowLabel}
                            refMap={segmentRefs}
                        />
                    </div>

                    <p className="sr-only" aria-live="polite">
                        {timelineState.phase === "loading"
                            ? "Synchronizing current Eastern Time."
                            : `${nowLabel}. ${phaseLabel}.`}
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    <section className="border-b border-slate-800/80 pb-5">
                        <div className="flex flex-wrap items-end justify-between gap-5">
                            <div className="max-w-3xl space-y-3">
                                <div className="flex flex-wrap items-center gap-3">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.24em] text-slate-500`}
                                    >
                                        {timeline.meta.title}
                                    </p>
                                    <span className="border-l border-slate-800 pl-3 text-sm text-slate-400">
                                        {currentDateLabel}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h3
                                        className={`${marketClockDisplayFont.className} text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl`}
                                    >
                                        {MARKET_CLOCK_TITLE}
                                    </h3>
                                    <span className="border-l border-slate-800 pl-3 text-sm text-slate-400">
                                        {dayRangeLabel}
                                    </span>
                                    <span className="border-l border-slate-800 pl-3 text-sm text-slate-400">
                                        {DISPLAY_CLOCK_FORMAT_LABEL}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-end gap-5">
                                <div className="min-w-[240px] border-l border-slate-800 pl-4 sm:min-w-[260px]">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.2em] text-slate-500`}
                                    >
                                        {simulationEnabled ? "Simulated ET" : "Current ET"}
                                    </p>
                                    <p className={`${marketClockDisplayFont.className} text-lg font-bold text-white`}>
                                        {nowLabel}
                                    </p>
                                    <p className="whitespace-nowrap text-sm text-slate-400">
                                        {phaseLabel}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSettingsOpen((isOpen) => !isOpen);
                                    }}
                                    aria-expanded={settingsOpen}
                                    aria-controls={settingsPanelId}
                                    className={`${HEADER_BUTTON_BASE_CLASS} py-3 ${
                                        settingsOpen ? HEADER_BUTTON_ACTIVE_CLASS : HEADER_BUTTON_IDLE_CLASS
                                    }`}
                                >
                                    <Settings2 className="h-4 w-4" />
                                    Settings
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void enterFitMode();
                                    }}
                                    aria-controls="market-clock-regular-timeline"
                                    aria-pressed={false}
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${HEADER_BUTTON_IDLE_CLASS} py-3`}
                                >
                                    <Maximize2 className="h-4 w-4" />
                                    Fit view
                                </button>
                            </div>
                        </div>

                        <div
                            className={`${marketClockDisplayFont.className} mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500`}
                        >
                            <span className="inline-flex items-center gap-2">
                                <Clock3 className="h-3.5 w-3.5" />
                                {formatTimeZoneLabel(timeline.meta.timezone)}
                            </span>
                            <span>{timeline.segments.length} segments</span>
                            <MarketClockStatusBadge
                                simulationEnabled={simulationEnabled}
                                phase={timelineState.phase}
                                activeSegment={timelineState.activeSegment}
                            />
                        </div>

                        {settingsOpen ? (
                            <MarketClockSettingsPanel
                                panelId={settingsPanelId}
                                timeline={timeline}
                                simulationEnabled={simulationEnabled}
                                simulationMinutes={simulationMinutesValue}
                                simulationDate={simulationDate}
                                onSimulationToggle={handleSimulationToggle}
                                onSimulationMinutesChange={setSimulationMinutes}
                                onSimulationDateChange={setSimulationDate}
                            />
                        ) : null}
                    </section>

                    <TimelineBoard
                        variant="regular"
                        timeline={timeline}
                        timelineState={timelineState}
                        ticks={timelineTicks}
                        markerRatio={markerRatio}
                        nowLabel={nowLabel}
                        refMap={segmentRefs}
                        explicitHeight={regularTimelineHeight}
                    />

                    <p className="sr-only" aria-live="polite">
                        {timelineState.phase === "loading"
                            ? "Synchronizing current Eastern Time."
                            : `${nowLabel}. ${phaseLabel}.`}
                    </p>
                </div>
            )}
        </div>
    );
}

function MarketClockStatusBadge({
    simulationEnabled,
    phase,
    activeSegment,
}: {
    simulationEnabled: boolean;
    phase: "loading" | "pre" | "active" | "closed";
    activeSegment: DerivedMarketClockSegment | null;
}) {
    const statusName = getCompactPhaseLabel(phase, activeSegment);
    const statusColor = activeSegment?.categoryMeta.color ?? (simulationEnabled ? "#FDBA74" : "#94A3B8");

    return (
        <span
            className={`${marketClockDisplayFont.className} inline-flex min-w-[220px] items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em]`}
            style={{ color: statusColor }}
        >
            <span
                className={`h-4 w-0.5 ${simulationEnabled ? "animate-pulse bg-orange-300 shadow-[0_0_12px_rgba(251,146,60,0.95)] motion-reduce:animate-none" : ""}`}
                style={{ backgroundColor: simulationEnabled ? undefined : statusColor }}
                aria-hidden="true"
            />
            {simulationEnabled ? "Simulation" : "Live"}: {statusName}
        </span>
    );
}

function MarketClockSettingsPanel({
    panelId,
    timeline,
    simulationEnabled,
    simulationMinutes,
    simulationDate,
    onSimulationToggle,
    onSimulationMinutesChange,
    onSimulationDateChange,
}: {
    panelId: string;
    timeline: DerivedMarketClockTimeline;
    simulationEnabled: boolean;
    simulationMinutes: number;
    simulationDate: string;
    onSimulationToggle: (enabled: boolean) => void;
    onSimulationMinutesChange: (minutes: number) => void;
    onSimulationDateChange: (date: string) => void;
}) {
    const timeSliderLabelId = `${panelId}-time-label`;

    return (
        <div
            id={panelId}
            className="mt-5 border border-orange-300/20 bg-[#090D13]/90 p-4 shadow-[0_20px_80px_rgba(2,6,23,0.45)]"
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl space-y-1">
                    <p
                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.22em] text-orange-200/80`}
                    >
                        Settings
                    </p>
                    <h4 className={`${marketClockDisplayFont.className} text-lg font-semibold text-white`}>
                        Simulation controls
                    </h4>
                    <p className="text-sm text-slate-400">
                        Override the live ET clock to test segment states, marker position, and date display.
                    </p>
                </div>

                <button
                    type="button"
                    role="switch"
                    aria-checked={simulationEnabled}
                    onClick={() => {
                        onSimulationToggle(!simulationEnabled);
                    }}
                    className={`${marketClockDisplayFont.className} inline-flex min-w-[190px] items-center justify-between gap-4 border px-3 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-orange-300 motion-reduce:transition-none ${
                        simulationEnabled
                            ? "border-orange-300/50 bg-orange-400/10 text-orange-100"
                            : "border-slate-700/80 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                    }`}
                >
                    <span>Simulation mode</span>
                    <span
                        className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em]"
                        aria-hidden="true"
                    >
                        <span
                            className={`h-3 w-0.5 ${simulationEnabled ? "animate-pulse bg-orange-300 shadow-[0_0_12px_rgba(251,146,60,0.9)] motion-reduce:animate-none" : "bg-slate-600"}`}
                        />
                        <span
                            style={{
                                color: simulationEnabled ? "#FDBA74" : undefined,
                            }}
                        >
                            {simulationEnabled ? "On" : "Off"}
                        </span>
                    </span>
                </button>
            </div>

            <div
                className={`mt-5 grid gap-4 transition-opacity motion-reduce:transition-none md:grid-cols-[minmax(0,1fr)_220px] ${
                    simulationEnabled ? "opacity-100" : "opacity-45"
                }`}
            >
                <div className="block border border-slate-800/90 bg-white/[0.02] p-4">
                    <span className="mb-3 flex items-center justify-between gap-4">
                        <span
                            id={timeSliderLabelId}
                            className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.18em] text-slate-500`}
                        >
                            Time override
                        </span>
                        <span className={`${marketClockDisplayFont.className} text-sm font-semibold text-orange-100`}>
                            {formatClock(simulationMinutes, DISPLAY_CLOCK_FORMAT)} ET
                        </span>
                    </span>
                    <SimulationTimeSlider
                        timeline={timeline}
                        value={simulationMinutes}
                        disabled={!simulationEnabled}
                        labelId={timeSliderLabelId}
                        onChange={onSimulationMinutesChange}
                    />
                    <span
                        className={`${marketClockDisplayFont.className} mt-3 flex justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500`}
                    >
                        <span>{formatClock(timeline.dayStartMinutes, DISPLAY_CLOCK_FORMAT)}</span>
                        <span>{formatClock(timeline.dayEndMinutes, DISPLAY_CLOCK_FORMAT)}</span>
                    </span>
                </div>

                <label className="block border border-slate-800/90 bg-white/[0.02] p-4">
                    <span
                        className={`${marketClockDisplayFont.className} mb-3 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500`}
                    >
                        Date override
                    </span>
                    <input
                        type="date"
                        value={simulationDate}
                        disabled={!simulationEnabled}
                        onInput={(event) => {
                            onSimulationDateChange(event.currentTarget.value);
                        }}
                        onChange={(event) => {
                            onSimulationDateChange(event.target.value);
                        }}
                        className={`${marketClockDisplayFont.className} w-full border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm font-semibold text-white outline-none transition-colors focus:border-orange-300 disabled:cursor-not-allowed motion-reduce:transition-none`}
                        style={{ colorScheme: "dark" }}
                    />
                </label>
            </div>
        </div>
    );
}

function SimulationTimeSlider({
    timeline,
    value,
    disabled,
    labelId,
    onChange,
}: {
    timeline: DerivedMarketClockTimeline;
    value: number;
    disabled: boolean;
    labelId: string;
    onChange: (minutes: number) => void;
}) {
    const progress = ((value - timeline.dayStartMinutes) / timeline.totalMinutes) * 100;
    const clampedProgress = Math.max(0, Math.min(100, progress));

    function setValueFromPointer(event: React.PointerEvent<HTMLDivElement>) {
        if (disabled) {
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();
        const pointerRatio = rect.width === 0
            ? 0
            : (event.clientX - rect.left) / rect.width;
        const clampedRatio = Math.max(0, Math.min(1, pointerRatio));
        const nextMinutes = Math.round(timeline.dayStartMinutes + (timeline.totalMinutes * clampedRatio));

        onChange(clampMinutes(nextMinutes, timeline.dayStartMinutes, timeline.dayEndMinutes));
    }

    function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
        if (disabled) {
            return;
        }

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        setValueFromPointer(event);
    }

    function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            return;
        }

        setValueFromPointer(event);
    }

    function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (disabled) {
            return;
        }

        const movementByKey: Record<string, number> = {
            ArrowDown: -1,
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowUp: 1,
            PageDown: -15,
            PageUp: 15,
        };

        if (event.key === "Home") {
            event.preventDefault();
            onChange(timeline.dayStartMinutes);
            return;
        }

        if (event.key === "End") {
            event.preventDefault();
            onChange(timeline.dayEndMinutes);
            return;
        }

        const movement = movementByKey[event.key];

        if (movement === undefined) {
            return;
        }

        event.preventDefault();
        onChange(clampMinutes(value + movement, timeline.dayStartMinutes, timeline.dayEndMinutes));
    }

    return (
        <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-labelledby={labelId}
            aria-disabled={disabled}
            aria-valuemin={timeline.dayStartMinutes}
            aria-valuemax={timeline.dayEndMinutes}
            aria-valuenow={value}
            aria-valuetext={`${formatClock(value, DISPLAY_CLOCK_FORMAT)} ET`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            className={`${marketClockDisplayFont.className} relative h-8 touch-none outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                disabled ? "cursor-not-allowed" : "cursor-ew-resize"
            }`}
        >
            <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-slate-700/90" />
            <div
                className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-orange-400 shadow-[0_0_16px_rgba(251,146,60,0.45)] motion-reduce:transition-none"
                style={{
                    width: `${clampedProgress}%`,
                    transition: "width 180ms ease",
                }}
            />
            <div
                className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 bg-orange-300 shadow-[0_0_16px_rgba(251,146,60,0.85)] motion-reduce:transition-none"
                style={{
                    left: `${clampedProgress}%`,
                    transition: "left 180ms ease",
                }}
            />
        </div>
    );
}

function TimelineBoard({
    variant,
    timeline,
    timelineState,
    ticks,
    markerRatio,
    nowLabel,
    refMap,
    explicitHeight,
}: {
    variant: "regular" | "fit";
    timeline: DerivedMarketClockTimeline;
    timelineState: ReturnType<typeof getMarketClockPhase>;
    ticks: TimelineTick[];
    markerRatio: number | null;
    nowLabel: string;
    refMap: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
    explicitHeight?: number;
}) {
    const boardHeightStyle = explicitHeight ? { height: `${explicitHeight}px` } : undefined;

    return (
        <section
            id={variant === "regular" ? "market-clock-regular-timeline" : "market-clock-fit-timeline"}
            className={
                variant === "regular"
                    ? ""
                    : "grid h-full grid-cols-[88px_minmax(0,1fr)] pb-5 sm:grid-cols-[104px_minmax(0,1fr)] sm:pb-6"
            }
            aria-label={`${MARKET_CLOCK_TITLE} ${variant === "regular" ? "timeline" : "fullscreen fit timeline"}`}
        >
            {variant === "regular" ? (
                <div className="grid grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[104px_minmax(0,1fr)]">
                    <div style={boardHeightStyle}>
                        <TimeRail ticks={ticks} variant={variant} />
                    </div>
                    <div
                        className="relative border border-slate-800/90"
                        style={{ ...boardHeightStyle, backgroundColor: TIMELINE_SURFACE_COLOR }}
                    >
                        <TimelineSurface
                            variant={variant}
                            timeline={timeline}
                            timelineState={timelineState}
                            ticks={ticks}
                            markerRatio={markerRatio}
                            nowLabel={nowLabel}
                            refMap={refMap}
                        />
                    </div>
                </div>
            ) : (
                <>
                    <div>
                        <TimeRail ticks={ticks} variant={variant} />
                    </div>
                    <div className="relative border border-slate-800/90" style={{ backgroundColor: TIMELINE_SURFACE_COLOR }}>
                        <TimelineSurface
                            variant={variant}
                            timeline={timeline}
                            timelineState={timelineState}
                            ticks={ticks}
                            markerRatio={markerRatio}
                            nowLabel={nowLabel}
                            refMap={refMap}
                        />
                    </div>
                </>
            )}
        </section>
    );
}

function TimelineSurface({
    variant,
    timeline,
    timelineState,
    ticks,
    markerRatio,
    nowLabel,
    refMap,
}: {
    variant: "regular" | "fit";
    timeline: DerivedMarketClockTimeline;
    timelineState: ReturnType<typeof getMarketClockPhase>;
    ticks: TimelineTick[];
    markerRatio: number | null;
    nowLabel: string;
    refMap: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}) {
    const segmentBoundaryMinutes = new Set(timeline.segments.slice(1).map((segment) => segment.startMinutes));

    return (
        <div className="relative h-full">
            {ticks
                .filter((tick) => !segmentBoundaryMinutes.has(tick.minutes))
                .map((tick) => (
                <div
                    key={`${variant}-${tick.minutes}`}
                    className="pointer-events-none absolute inset-x-0 border-t"
                    style={{
                        top: `${tick.ratio * 100}%`,
                        borderColor: GRID_RULE_COLOR,
                    }}
                    aria-hidden="true"
                />
                ))}

            {markerRatio !== null ? (
                <div
                    aria-label={`Current time marker at ${nowLabel}`}
                    className="pointer-events-none absolute inset-x-0 z-20 motion-reduce:transition-none"
                    style={{
                        top: `${markerRatio * 100}%`,
                        transition: "top 400ms ease",
                    }}
                >
                    <div className="absolute inset-x-0 border-t border-dashed border-[#93C5FD]/90" />
                    <div className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full border border-[#05070B] bg-[#3B82F6]" />
                    <span
                        className={`${marketClockDisplayFont.className} absolute right-3 top-0 -translate-y-1/2 bg-[#05070B] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#93C5FD] sm:text-[11px]`}
                    >
                        {nowLabel}
                    </span>
                </div>
            ) : null}

            {timeline.segments.map((segment, index) => (
                <TimelineSegmentBlock
                    key={`${variant}-${segment.id}`}
                    segment={segment}
                    timeline={timeline}
                    isActive={timelineState.activeSegment?.id === segment.id}
                    isLastSegment={index === timeline.segments.length - 1}
                    refCallback={(node) => {
                        refMap.current[segment.id] = node;
                    }}
                />
            ))}
        </div>
    );
}

function TimelineSegmentBlock({
    segment,
    timeline,
    isActive,
    isLastSegment,
    refCallback,
}: {
    segment: DerivedMarketClockSegment;
    timeline: DerivedMarketClockTimeline;
    isActive: boolean;
    isLastSegment: boolean;
    refCallback: (node: HTMLDivElement | null) => void;
}) {
    const topRatio = (segment.startMinutes - timeline.dayStartMinutes) / timeline.totalMinutes;
    const heightRatio = segment.durationMinutes / timeline.totalMinutes;
    const hasTopSeparator = segment.startMinutes !== timeline.dayStartMinutes;
    const compact = segment.durationMinutes <= 30;
    const medium = segment.durationMinutes > 30 && segment.durationMinutes < 60;

    return (
        <article
            ref={refCallback}
            aria-current={isActive ? "step" : undefined}
            className="absolute inset-x-0 motion-reduce:transition-none"
            style={{
                top: `${topRatio * 100}%`,
                height: `${heightRatio * 100}%`,
                backgroundColor: isActive
                    ? hexToRgba(segment.categoryMeta.color, 0.19)
                    : INACTIVE_SEGMENT_FILL_COLOR,
                boxShadow: [
                    `inset 4px 0 0 ${isActive ? segment.categoryMeta.color : INACTIVE_SEGMENT_RAIL_COLOR}`,
                    hasTopSeparator ? `inset 0 1px 0 ${SEGMENT_SEPARATOR_COLOR}` : "",
                    isLastSegment ? `inset 0 -1px 0 ${SEGMENT_SEPARATOR_COLOR}` : "",
                ].filter(Boolean).join(", "),
            }}
        >
            <div className="flex h-full min-h-0 flex-col justify-between px-3 py-2 sm:px-4 sm:py-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p
                            className={`${marketClockDisplayFont.className} text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400`}
                        >
                            {formatClock(segment.startMinutes, DISPLAY_CLOCK_FORMAT)} - {formatClock(segment.endMinutes, DISPLAY_CLOCK_FORMAT)} ET
                        </p>
                        <h4
                            className={`${marketClockDisplayFont.className} truncate text-sm font-semibold tracking-[-0.01em] text-white sm:text-base`}
                        >
                            {segment.name}
                        </h4>
                    </div>

                    <div className="flex items-center gap-2">
                        <span
                            className={`${marketClockDisplayFont.className} shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em]`}
                            style={{ color: isActive ? segment.categoryMeta.color : INACTIVE_SEGMENT_LABEL_COLOR }}
                            title={segment.categoryMeta.desc}
                        >
                            {segment.categoryMeta.label}
                        </span>
                    </div>
                </div>

                {!compact ? (
                    <div className="min-h-0">
                        <p className={`text-sm text-slate-200 ${medium ? "line-clamp-2" : "line-clamp-3"}`}>
                            {segment.description}
                        </p>
                    </div>
                ) : (
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                        <span className="truncate">{segment.description}</span>
                    </div>
                )}
            </div>
        </article>
    );
}

function TimeRail({
    ticks,
    variant,
}: {
    ticks: TimelineTick[];
    variant: "regular" | "fit";
}) {
    return (
        <div className="relative h-full">
            {ticks.map((tick) => (
                <div
                    key={`rail-${variant}-${tick.minutes}`}
                    className="absolute inset-x-0"
                    style={{ top: `${tick.ratio * 100}%` }}
                    aria-hidden="true"
                >
                    {tick.label ? (
                        <span
                            className={`${marketClockDisplayFont.className} absolute right-4 -translate-y-1/2 whitespace-nowrap text-right text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 sm:right-5 sm:text-xs`}
                        >
                            {tick.label}
                        </span>
                    ) : null}
                </div>
            ))}
        </div>
    );
}

interface TimelineTick {
    minutes: number;
    ratio: number;
    isMajor: boolean;
    label: string | null;
}

function clampMinutes(minutes: number, minMinutes: number, maxMinutes: number): number {
    return Math.max(minMinutes, Math.min(minutes, maxMinutes));
}

function formatDateInputLabel(dateInputValue: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInputValue);

    if (!match) {
        return "Select simulation date";
    }

    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);

    if (Number.isNaN(year) || Number.isNaN(monthIndex) || Number.isNaN(day)) {
        return "Select simulation date";
    }

    return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date(year, monthIndex, day));
}

function buildTimelineTicks(
    timeline: DerivedMarketClockTimeline,
    displayClockFormat: string
): TimelineTick[] {
    const ticks: TimelineTick[] = [];

    for (
        let tickMinutes = timeline.dayStartMinutes;
        tickMinutes <= timeline.dayEndMinutes;
        tickMinutes += TICK_INTERVAL_MINUTES
    ) {
        const isBoundary = tickMinutes === timeline.dayStartMinutes || tickMinutes === timeline.dayEndMinutes;
        const isMajor = isBoundary || tickMinutes % 60 === 0;

        ticks.push({
            minutes: tickMinutes,
            ratio: (tickMinutes - timeline.dayStartMinutes) / timeline.totalMinutes,
            isMajor,
            label: isMajor ? formatRailLabel(tickMinutes, displayClockFormat) : null,
        });
    }

    if (ticks.at(-1)?.minutes !== timeline.dayEndMinutes) {
        ticks.push({
            minutes: timeline.dayEndMinutes,
            ratio: 1,
            isMajor: true,
            label: formatRailLabel(timeline.dayEndMinutes, displayClockFormat),
        });
    }

    return ticks;
}

function formatRailLabel(minutesSinceMidnight: number, displayClockFormat: string): string {
    return formatClock(minutesSinceMidnight, displayClockFormat);
}

function formatTimeZoneLabel(timeZone: string): string {
    const primaryLabel = timeZone.split("/").at(-1) ?? timeZone;

    return primaryLabel.replace(/_/g, " ");
}

function getRegularTimelineHeight(timeline: DerivedMarketClockTimeline): number {
    return Math.max(timeline.totalMinutes * 2.8, timeline.segments.length * 96);
}

function getCompactPhaseLabel(
    phase: "loading" | "pre" | "active" | "closed",
    activeSegment: DerivedMarketClockSegment | null
): string {
    if (phase === "loading") {
        return "Syncing";
    }

    if (phase === "pre") {
        return "Pre-market";
    }

    if (phase === "closed") {
        return "Closed";
    }

    return activeSegment?.name ?? "Session";
}

function renderPhaseLabel(
    phase: "loading" | "pre" | "active" | "closed",
    activeSegment: DerivedMarketClockSegment | null
): string {
    if (phase === "loading") {
        return "Synchronizing with Eastern Time";
    }

    if (phase === "pre") {
        return "Pre-market";
    }

    if (phase === "closed") {
        return "Closed";
    }

    if (!activeSegment) {
        return "Live session";
    }

    return `Active segment: ${activeSegment.name}`;
}
