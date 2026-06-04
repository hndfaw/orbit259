"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    AlertTriangle,
    Clock3,
    CircleHelp,
    Maximize2,
    Minimize2,
    Settings2,
} from "lucide-react";
import { MARKET_CLOCK_TITLE } from "./config";
import { marketClockDisplayFont } from "./fonts";
import {
    deriveMarketClockAnnotationLayers,
    deriveMarketClockTimeline,
    formatClockRangeForDisplay,
    formatZonedClockFromSourceMinutes,
    getCurrentDateInputValueInTimeZone,
    getCurrentDateLabelInTimeZone,
    getCurrentMinutesInTimeZone,
    getMarkerRatio,
    getMarketClockPhase,
    hexToRgba,
    marketClockAnnotationLayerMetadata,
    tradingDayMetadata,
    type DerivedMarketClockAnnotation,
    type DerivedMarketClockAnnotationLayer,
    type DerivedMarketClockRule,
    type DerivedMarketClockSegment,
    type DerivedMarketClockTimeline,
} from "./timeline-utils";

const timelineResult = deriveMarketClockTimeline(tradingDayMetadata);
const annotationLayers = timelineResult.ok
    ? deriveMarketClockAnnotationLayers(marketClockAnnotationLayerMetadata, timelineResult.data)
    : [];
const TICK_INTERVAL_MINUTES = 30;
const SEGMENT_SEPARATOR_COLOR = "rgba(71, 85, 105, 0.34)";
const INACTIVE_SEGMENT_FILL_COLOR = "rgba(30, 41, 59, 0.44)";
const INACTIVE_SEGMENT_RAIL_COLOR = "rgba(100, 116, 139, 0.7)";
const INACTIVE_SEGMENT_LABEL_COLOR = "rgba(148, 163, 184, 0.7)";
const TIMELINE_SURFACE_COLOR = "#090D13";
const PAGE_SURFACE_COLOR = "#0F172A";
const ACTIVE_LAYER_CONTENT_OPACITY = 1;
const INACTIVE_LAYER_CONTENT_OPACITY = 0.42;
const EMPTY_LAYER_CONTENT_OPACITY = 0.22;
const DISPLAY_CLOCK_FORMAT = "h:mm A";
const DISPLAY_CLOCK_FORMAT_LABEL = "12H Clock";
const HEADER_BUTTON_BASE_CLASS = `${marketClockDisplayFont.className} group relative inline-flex h-10 w-10 items-center justify-center border text-sm font-semibold transition-colors focus:outline-none focus:ring-2 motion-reduce:transition-none`;
const HEADER_BUTTON_ACTIVE_CLASS = "border-orange-300/60 bg-orange-400/10 text-orange-100 focus:ring-[#F97316]";
const HEADER_BUTTON_IDLE_CLASS = "border-slate-700/90 bg-white/[0.03] text-white hover:bg-white/[0.08] focus:ring-[#3B82F6]";

type DisplayTimeZoneMode = "market" | "local";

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
    const [displayTimeZoneMode, setDisplayTimeZoneMode] = useState<DisplayTimeZoneMode>("market");
    const [enabledLayerIds, setEnabledLayerIds] = useState<Set<string>>(
        () => new Set(annotationLayers.map((layer) => layer.id))
    );
    const [viewerTimeZone, setViewerTimeZone] = useState<string | null>(null);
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
        const timezoneDetectionTimeout = window.setTimeout(() => {
            setViewerTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? null);
        }, 0);

        return () => {
            window.clearTimeout(timezoneDetectionTimeout);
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
    const marketTimeZone = timeline.meta.timezone;
    const displayTimeZone = displayTimeZoneMode === "local" && viewerTimeZone
        ? viewerTimeZone
        : marketTimeZone;
    const displayTimeZoneLabel = displayTimeZoneMode === "local" && viewerTimeZone
        ? "Local Time"
        : "Eastern Time";
    const displayTimeZoneDetail = `${formatTimeZoneLabel(displayTimeZone)} · ${getTimeZoneShortLabel(displayTimeZone)}`;
    const simulationMinutesValue = simulationMinutes ?? timeline.dayStartMinutes;
    const effectiveNowMinutes = simulationEnabled ? simulationMinutesValue : nowMinutes;
    const timelineState = getMarketClockPhase(effectiveNowMinutes, timeline);
    const markerRatio = timelineState.phase === "active" || simulationEnabled
        ? getMarkerRatio(effectiveNowMinutes, timeline)
        : null;
    const nowLabel = effectiveNowMinutes === null
        ? "Syncing clock"
        : formatZonedClockFromSourceMinutes(
            effectiveNowMinutes,
            marketTimeZone,
            displayTimeZone,
            DISPLAY_CLOCK_FORMAT,
            { includeTimeZone: false }
        );
    const currentDateLabel = simulationEnabled
        ? formatDateInputLabel(simulationDate)
        : displayTimeZoneMode === "local"
            ? getCurrentDateLabelInTimeZone(displayTimeZone)
            : todayLabel ?? "Syncing date";
    const dayRangeLabel = formatClockRangeForDisplay(
        timeline.dayStartMinutes,
        timeline.dayEndMinutes,
        marketTimeZone,
        displayTimeZone,
        DISPLAY_CLOCK_FORMAT,
        { includeTimeZone: false }
    );
    const timelineTicks = buildTimelineTicks(
        timeline,
        DISPLAY_CLOCK_FORMAT,
        marketTimeZone,
        displayTimeZone
    );
    const regularTimelineHeight = getRegularTimelineHeight(timeline);
    const phaseLabel = renderPhaseLabel(timelineState.phase, timelineState.activeSegment);
    const settingsPanelId = viewMode === "fit"
        ? "market-clock-fit-settings"
        : "market-clock-regular-settings";
    const activeAnnotationLayers = annotationLayers.filter((layer) => enabledLayerIds.has(layer.id));

    function toggleAnnotationLayer(layerId: string) {
        setEnabledLayerIds((currentLayerIds) => {
            const nextLayerIds = new Set(currentLayerIds);

            if (nextLayerIds.has(layerId)) {
                nextLayerIds.delete(layerId);
            } else {
                nextLayerIds.add(layerId);
            }

            return nextLayerIds;
        });
    }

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
            className={`${marketClockDisplayFont.className} ${viewMode === "fit" ? "fixed inset-0 z-50 h-dvh max-h-dvh overflow-hidden" : ""}`}
            style={viewMode === "fit" ? { backgroundColor: PAGE_SURFACE_COLOR } : undefined}
        >
            {viewMode === "fit" ? (
                <div className="flex h-full min-h-0 flex-col overflow-hidden">
                    <header
                        className="shrink-0 border-b border-slate-800/90 px-4 py-2.5 backdrop-blur sm:px-6 lg:px-8"
                        style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
                    >
                        <div className="flex min-h-0 flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-wrap items-center gap-3">
                                <h3
                                    className={`${marketClockDisplayFont.className} text-xl font-bold tracking-[-0.02em] text-white sm:text-2xl`}
                                >
                                    {MARKET_CLOCK_TITLE}
                                </h3>
                                <span className="border-l border-slate-800 pl-3 text-xs text-slate-400 sm:text-sm">
                                    {currentDateLabel}
                                </span>
                                <span className="border-l border-slate-800 pl-3 text-xs text-slate-400 sm:text-sm">
                                    {dayRangeLabel}
                                </span>
                                <span className="border-l border-slate-800 pl-3 text-xs text-slate-400 sm:text-sm">
                                    {DISPLAY_CLOCK_FORMAT_LABEL}
                                </span>
                                <TimeZoneBadge
                                    label={displayTimeZoneLabel}
                                    detail={displayTimeZoneDetail}
                                />
                                <LayerToggleGroup
                                    layers={annotationLayers}
                                    enabledLayerIds={enabledLayerIds}
                                    onToggle={toggleAnnotationLayer}
                                    compact
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <div className="flex min-w-[230px] items-center justify-end gap-3 border-l border-slate-800 pl-4 text-right">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500`}
                                    >
                                        {simulationEnabled ? "Simulated" : "Current"} {displayTimeZoneMode === "local" ? "Local" : "ET"}
                                    </p>
                                    <p className={`${marketClockDisplayFont.className} text-base font-bold text-white sm:text-lg`}>
                                        {nowLabel}
                                    </p>
                                    <MarketClockStatusBadge
                                        simulationEnabled={simulationEnabled}
                                        phase={timelineState.phase}
                                        activeSegment={timelineState.activeSegment}
                                        compact
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSettingsOpen((isOpen) => !isOpen);
                                    }}
                                    aria-expanded={settingsOpen}
                                    aria-controls={settingsPanelId}
                                    aria-label="Settings"
                                    title="Settings"
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${settingsOpen ? HEADER_BUTTON_ACTIVE_CLASS : HEADER_BUTTON_IDLE_CLASS}`}
                                >
                                    <Settings2 className="h-4 w-4" />
                                    <HeaderButtonTooltip label="Settings" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void exitFitMode();
                                    }}
                                    aria-pressed={viewMode === "fit"}
                                    aria-label="Exit fit view"
                                    title="Exit fit view"
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${HEADER_BUTTON_IDLE_CLASS}`}
                                >
                                    <Minimize2 className="h-4 w-4" />
                                    <HeaderButtonTooltip label="Exit fit view" />
                                </button>
                            </div>
                        </div>

                        {settingsOpen ? (
                            <MarketClockSettingsPanel
                                panelId={settingsPanelId}
                                simulationEnabled={simulationEnabled}
                                simulationMinutes={simulationMinutesValue}
                                simulationDate={simulationDate}
                                displayTimeZoneMode={displayTimeZoneMode}
                                marketTimeZone={marketTimeZone}
                                displayTimeZone={displayTimeZone}
                                viewerTimeZone={viewerTimeZone}
                                onSimulationToggle={handleSimulationToggle}
                                onSimulationDateChange={setSimulationDate}
                                onDisplayTimeZoneModeChange={setDisplayTimeZoneMode}
                            />
                        ) : null}

                        <LayerWarningStrip layers={activeAnnotationLayers} compact />
                        <SessionRulesStrip layers={activeAnnotationLayers} compact />
                    </header>

                    <div className="min-h-0 flex-1 overflow-hidden py-3 sm:py-4">
                        <TimelineBoard
                            variant="fit"
                            timeline={timeline}
                            timelineState={timelineState}
                            ticks={timelineTicks}
                            markerRatio={markerRatio}
                            nowLabel={nowLabel}
                            refMap={segmentRefs}
                            currentMinutes={effectiveNowMinutes}
                            sourceTimeZone={marketTimeZone}
                            displayTimeZone={displayTimeZone}
                            simulationEnabled={simulationEnabled}
                            activeAnnotationLayers={activeAnnotationLayers}
                            onSimulationMinutesChange={setSimulationMinutes}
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
                                    <TimeZoneBadge
                                        label={displayTimeZoneLabel}
                                        detail={displayTimeZoneDetail}
                                    />
                                    <LayerToggleGroup
                                        layers={annotationLayers}
                                        enabledLayerIds={enabledLayerIds}
                                        onToggle={toggleAnnotationLayer}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-end gap-5">
                                <div className="min-w-[240px] border-l border-slate-800 pl-4 sm:min-w-[260px]">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.2em] text-slate-500`}
                                    >
                                        {simulationEnabled ? "Simulated" : "Current"} {displayTimeZoneMode === "local" ? "Local" : "ET"}
                                    </p>
                                    <p className={`${marketClockDisplayFont.className} text-lg font-bold text-white`}>
                                        {nowLabel}
                                    </p>
                                    <MarketClockStatusBadge
                                        simulationEnabled={simulationEnabled}
                                        phase={timelineState.phase}
                                        activeSegment={timelineState.activeSegment}
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSettingsOpen((isOpen) => !isOpen);
                                    }}
                                    aria-expanded={settingsOpen}
                                    aria-controls={settingsPanelId}
                                    aria-label="Settings"
                                    title="Settings"
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${settingsOpen ? HEADER_BUTTON_ACTIVE_CLASS : HEADER_BUTTON_IDLE_CLASS}`}
                                >
                                    <Settings2 className="h-4 w-4" />
                                    <HeaderButtonTooltip label="Settings" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void enterFitMode();
                                    }}
                                    aria-controls="market-clock-regular-timeline"
                                    aria-pressed={false}
                                    aria-label="Fit view"
                                    title="Fit view"
                                    className={`${HEADER_BUTTON_BASE_CLASS} ${HEADER_BUTTON_IDLE_CLASS}`}
                                >
                                    <Maximize2 className="h-4 w-4" />
                                    <HeaderButtonTooltip label="Fit view" />
                                </button>
                            </div>
                        </div>

                        {settingsOpen ? (
                            <MarketClockSettingsPanel
                                panelId={settingsPanelId}
                                simulationEnabled={simulationEnabled}
                                simulationMinutes={simulationMinutesValue}
                                simulationDate={simulationDate}
                                displayTimeZoneMode={displayTimeZoneMode}
                                marketTimeZone={marketTimeZone}
                                displayTimeZone={displayTimeZone}
                                viewerTimeZone={viewerTimeZone}
                                onSimulationToggle={handleSimulationToggle}
                                onSimulationDateChange={setSimulationDate}
                                onDisplayTimeZoneModeChange={setDisplayTimeZoneMode}
                            />
                        ) : null}
                    </section>

                    <LayerWarningStrip layers={activeAnnotationLayers} />
                    <SessionRulesStrip layers={activeAnnotationLayers} />

                    <TimelineBoard
                        variant="regular"
                        timeline={timeline}
                        timelineState={timelineState}
                        ticks={timelineTicks}
                        markerRatio={markerRatio}
                        nowLabel={nowLabel}
                        refMap={segmentRefs}
                        explicitHeight={regularTimelineHeight}
                        currentMinutes={effectiveNowMinutes}
                        sourceTimeZone={marketTimeZone}
                        displayTimeZone={displayTimeZone}
                        simulationEnabled={simulationEnabled}
                        activeAnnotationLayers={activeAnnotationLayers}
                        onSimulationMinutesChange={setSimulationMinutes}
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
    compact = false,
}: {
    simulationEnabled: boolean;
    phase: "loading" | "pre" | "active" | "closed";
    activeSegment: DerivedMarketClockSegment | null;
    compact?: boolean;
}) {
    const statusName = getCompactPhaseLabel(phase, activeSegment);
    const statusColor = activeSegment?.categoryMeta.color ?? (simulationEnabled ? "#FDBA74" : "#94A3B8");

    return (
        <span
            className={`${marketClockDisplayFont.className} inline-flex ${compact ? "min-w-0 tracking-[0.14em]" : "min-w-[220px] tracking-[0.18em]"} items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase`}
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

function TimeZoneBadge({
    label,
    detail,
}: {
    label: string;
    detail: string;
}) {
    return (
        <span
            className={`${marketClockDisplayFont.className} inline-flex items-center gap-2 border border-slate-500/40 bg-slate-200/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-100 shadow-[0_0_20px_rgba(148,163,184,0.08)]`}
        >
            <Clock3 className="h-3 w-3 text-slate-300" />
            <span>{label}</span>
            <span className="text-slate-400">{detail}</span>
        </span>
    );
}

function HeaderButtonTooltip({ label }: { label: string }) {
    return (
        <span
            className={`${marketClockDisplayFont.className} pointer-events-none absolute right-0 top-full z-30 mt-2 border border-slate-700/90 bg-[#090D13] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-200 opacity-0 shadow-[0_12px_30px_rgba(2,6,23,0.45)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none`}
            aria-hidden="true"
        >
            {label}
        </span>
    );
}

function LayerToggleGroup({
    layers,
    enabledLayerIds,
    onToggle,
    compact = false,
}: {
    layers: DerivedMarketClockAnnotationLayer[];
    enabledLayerIds: Set<string>;
    onToggle: (layerId: string) => void;
    compact?: boolean;
}) {
    if (layers.length === 0) {
        return null;
    }

    return (
        <div className={`flex flex-wrap items-center ${compact ? "gap-1.5" : "gap-2"}`} aria-label="Annotation layers">
            {layers.map((layer) => {
                const enabled = enabledLayerIds.has(layer.id);

                return (
                    <button
                        key={layer.id}
                        type="button"
                        aria-pressed={enabled}
                        onClick={() => {
                            onToggle(layer.id);
                        }}
                        className={`${marketClockDisplayFont.className} inline-flex items-center gap-2 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors focus:outline-none focus:ring-2 motion-reduce:transition-none ${
                            enabled
                                ? "text-white"
                                : "border-slate-800/90 bg-white/[0.02] text-slate-500 hover:bg-white/[0.05]"
                        }`}
                        style={enabled
                            ? {
                                borderColor: hexToRgba(layer.color, 0.55),
                                backgroundColor: hexToRgba(layer.color, 0.12),
                                boxShadow: `0 0 20px ${hexToRgba(layer.color, 0.06)}`,
                            }
                            : undefined}
                    >
                        <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: enabled ? layer.color : "rgba(100, 116, 139, 0.7)" }}
                            aria-hidden="true"
                        />
                        {layer.label}
                    </button>
                );
            })}
        </div>
    );
}

function LayerWarningStrip({
    layers,
    compact = false,
}: {
    layers: DerivedMarketClockAnnotationLayer[];
    compact?: boolean;
}) {
    const warnings = layers.flatMap((layer) => layer.warnings);

    if (warnings.length === 0) {
        return null;
    }

    return (
        <div
            className={`${compact ? "mt-2 px-3 py-2 text-[10px]" : "border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-xs"} ${marketClockDisplayFont.className} flex flex-wrap items-center gap-2 font-semibold uppercase tracking-[0.14em] text-amber-100`}
            role="status"
        >
            <AlertTriangle className="h-4 w-4 text-amber-200" />
            {warnings.map((warning) => (
                <span
                    key={`${warning.layerLabel}-${warning.kind}-${warning.title}-${warning.segmentId}`}
                    className="border border-amber-200/20 bg-amber-200/10 px-2 py-1"
                >
                    {warning.layerLabel} {warning.kind} &ldquo;{warning.title}&rdquo; points to missing segment &ldquo;{warning.segmentId}&rdquo;
                </span>
            ))}
        </div>
    );
}

function SessionRulesStrip({
    layers,
    compact = false,
}: {
    layers: DerivedMarketClockAnnotationLayer[];
    compact?: boolean;
}) {
    const sessionRules = layers.flatMap((layer) => layer.sessionRules);

    if (sessionRules.length === 0) {
        return null;
    }

    return (
        <div
            className={`${marketClockDisplayFont.className} ${compact ? "mt-2 gap-2 px-3 py-2 text-[10px]" : "gap-3 border border-slate-700/80 bg-white/[0.03] px-4 py-3 text-xs"} flex flex-wrap items-center font-semibold uppercase tracking-[0.14em] text-slate-200`}
            aria-label="Session-wide layer rules"
        >
            {sessionRules.map((rule) => (
                <div
                    key={`${rule.layerId}-${rule.title}`}
                    className="flex min-w-0 items-center gap-2 border border-slate-700/70 bg-[#090D13]/70 px-2.5 py-1.5"
                    style={{ boxShadow: `inset 2px 0 0 ${rule.layerColor}` }}
                >
                    <span style={{ color: rule.layerColor }}>{rule.layerLabel}</span>
                    <span className="text-slate-500">Rule</span>
                    <span className="text-slate-100">{rule.title}</span>
                    <span className={`${compact ? "hidden lg:inline" : ""} normal-case tracking-normal text-slate-400`}>
                        {rule.body}
                    </span>
                    {rule.flag ? <LayerFlagMarker flag={rule.flag} color={rule.layerColor} label={`${rule.title} flag`} /> : null}
                </div>
            ))}
        </div>
    );
}

function MarketClockSettingsPanel({
    panelId,
    simulationEnabled,
    simulationMinutes,
    simulationDate,
    displayTimeZoneMode,
    marketTimeZone,
    displayTimeZone,
    viewerTimeZone,
    onSimulationToggle,
    onSimulationDateChange,
    onDisplayTimeZoneModeChange,
}: {
    panelId: string;
    simulationEnabled: boolean;
    simulationMinutes: number;
    simulationDate: string;
    displayTimeZoneMode: DisplayTimeZoneMode;
    marketTimeZone: string;
    displayTimeZone: string;
    viewerTimeZone: string | null;
    onSimulationToggle: (enabled: boolean) => void;
    onSimulationDateChange: (date: string) => void;
    onDisplayTimeZoneModeChange: (mode: DisplayTimeZoneMode) => void;
}) {
    const localTimeZoneAvailable = Boolean(viewerTimeZone && viewerTimeZone !== marketTimeZone);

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
                        Override the live market clock to test segment states, marker position, and date display.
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
                            className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.18em] text-slate-500`}
                        >
                            Timeline scrubber
                        </span>
                        <span className={`${marketClockDisplayFont.className} text-sm font-semibold text-orange-100`}>
                            {formatZonedClockFromSourceMinutes(
                                simulationMinutes,
                                marketTimeZone,
                                displayTimeZone,
                                DISPLAY_CLOCK_FORMAT,
                                { includeTimeZone: false }
                            )}
                        </span>
                    </span>
                    <p className="text-sm text-slate-400">
                        {simulationEnabled
                            ? "Drag directly on the timeline to move simulated time."
                            : "Turn on Simulation Mode, then drag directly on the timeline."}
                    </p>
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

            <div className="mt-4 border border-slate-800/90 bg-white/[0.02] p-4">
                <p
                    className={`${marketClockDisplayFont.className} mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500`}
                >
                    Timezone display
                </p>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            onDisplayTimeZoneModeChange("market");
                        }}
                        aria-pressed={displayTimeZoneMode === "market"}
                        className={`${marketClockDisplayFont.className} border px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors focus:outline-none focus:ring-2 focus:ring-[#3B82F6] motion-reduce:transition-none ${
                            displayTimeZoneMode === "market"
                                ? "border-slate-300/70 bg-white/10 text-white"
                                : "border-slate-700/80 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07]"
                        }`}
                    >
                        Eastern Time
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (localTimeZoneAvailable) {
                                onDisplayTimeZoneModeChange("local");
                            }
                        }}
                        aria-pressed={displayTimeZoneMode === "local"}
                        disabled={!localTimeZoneAvailable}
                        className={`${marketClockDisplayFont.className} border px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors focus:outline-none focus:ring-2 focus:ring-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none ${
                            displayTimeZoneMode === "local"
                                ? "border-slate-300/70 bg-white/10 text-white"
                                : "border-slate-700/80 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07]"
                        }`}
                    >
                        Local Time{viewerTimeZone ? `: ${formatTimeZoneLabel(viewerTimeZone)}` : ""}
                    </button>
                </div>
            </div>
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
    currentMinutes,
    sourceTimeZone,
    displayTimeZone,
    simulationEnabled,
    activeAnnotationLayers,
    onSimulationMinutesChange,
}: {
    variant: "regular" | "fit";
    timeline: DerivedMarketClockTimeline;
    timelineState: ReturnType<typeof getMarketClockPhase>;
    ticks: TimelineTick[];
    markerRatio: number | null;
    nowLabel: string;
    refMap: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
    explicitHeight?: number;
    currentMinutes: number | null;
    sourceTimeZone: string;
    displayTimeZone: string;
    simulationEnabled: boolean;
    activeAnnotationLayers: DerivedMarketClockAnnotationLayer[];
    onSimulationMinutesChange: (minutes: number) => void;
}) {
    const boardHeightStyle = explicitHeight ? { height: `${explicitHeight}px` } : undefined;

    return (
        <section
            id={variant === "regular" ? "market-clock-regular-timeline" : "market-clock-fit-timeline"}
            className={
                variant === "regular"
                    ? ""
                    : "grid h-full grid-cols-[72px_minmax(0,1fr)] sm:grid-cols-[128px_minmax(0,1fr)] lg:grid-cols-[144px_minmax(0,1fr)]"
            }
            aria-label={`${MARKET_CLOCK_TITLE} ${variant === "regular" ? "timeline" : "fullscreen fit timeline"}`}
        >
            {variant === "regular" ? (
                <div className="grid grid-cols-[72px_minmax(0,1fr)] sm:grid-cols-[104px_minmax(0,1fr)]">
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
                            markerRatio={markerRatio}
                            nowLabel={nowLabel}
                            refMap={refMap}
                            currentMinutes={currentMinutes}
                            sourceTimeZone={sourceTimeZone}
                            displayTimeZone={displayTimeZone}
                            simulationEnabled={simulationEnabled}
                            activeAnnotationLayers={activeAnnotationLayers}
                            onSimulationMinutesChange={onSimulationMinutesChange}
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
                            markerRatio={markerRatio}
                            nowLabel={nowLabel}
                            refMap={refMap}
                            currentMinutes={currentMinutes}
                            sourceTimeZone={sourceTimeZone}
                            displayTimeZone={displayTimeZone}
                            simulationEnabled={simulationEnabled}
                            activeAnnotationLayers={activeAnnotationLayers}
                            onSimulationMinutesChange={onSimulationMinutesChange}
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
    markerRatio,
    nowLabel,
    refMap,
    currentMinutes,
    sourceTimeZone,
    displayTimeZone,
    simulationEnabled,
    activeAnnotationLayers,
    onSimulationMinutesChange,
}: {
    variant: "regular" | "fit";
    timeline: DerivedMarketClockTimeline;
    timelineState: ReturnType<typeof getMarketClockPhase>;
    markerRatio: number | null;
    nowLabel: string;
    refMap: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
    currentMinutes: number | null;
    sourceTimeZone: string;
    displayTimeZone: string;
    simulationEnabled: boolean;
    activeAnnotationLayers: DerivedMarketClockAnnotationLayer[];
    onSimulationMinutesChange: (minutes: number) => void;
}) {
    const firstSegment = timeline.segments[0] ?? null;
    const hasOpeningBuffer = Boolean(firstSegment && firstSegment.startMinutes > timeline.dayStartMinutes);
    const surfaceRef = useRef<HTMLDivElement | null>(null);
    const [activeExplainer, setActiveExplainer] = useState<ExplainerOverlayState | null>(null);
    const [activeLayerOverlay, setActiveLayerOverlay] = useState<LayerOverlayState | null>(null);

    function showExplainer(
        segment: DerivedMarketClockSegment,
        triggerElement: HTMLElement,
        placement: ExplainerPlacement
    ) {
        if (!segment.explainer || !surfaceRef.current) {
            return;
        }

        const surfaceRect = surfaceRef.current.getBoundingClientRect();
        const triggerRect = triggerElement.getBoundingClientRect();
        const tooltipWidth = Math.max(180, Math.min(320, surfaceRect.width - 24));
        const preferredLeft = placement === "left"
            ? triggerRect.left - surfaceRect.left
            : triggerRect.right - surfaceRect.left - tooltipWidth;
        const left = clampNumber(preferredLeft, 12, Math.max(12, surfaceRect.width - tooltipWidth - 12));

        setActiveLayerOverlay(null);
        setActiveExplainer({
            id: segment.id,
            segmentName: segment.name,
            explainer: segment.explainer,
            left,
            top: triggerRect.bottom - surfaceRect.top + 8,
            width: tooltipWidth,
        });
    }

    function showLayerOverlay(
        segment: DerivedMarketClockSegment,
        layerContent: SegmentLayerContent[],
        triggerElement: HTMLElement
    ) {
        if (layerContent.length === 0 || !surfaceRef.current) {
            return;
        }

        const surfaceRect = surfaceRef.current.getBoundingClientRect();
        const triggerRect = triggerElement.getBoundingClientRect();
        const tooltipWidth = Math.max(220, Math.min(360, surfaceRect.width - 24));
        const preferredLeft = triggerRect.left - surfaceRect.left - tooltipWidth - 12;
        const left = clampNumber(preferredLeft, 12, Math.max(12, surfaceRect.width - tooltipWidth - 12));
        const preferredTop = triggerRect.top - surfaceRect.top;
        const top = clampNumber(preferredTop, 12, Math.max(12, surfaceRect.height - 280));

        setActiveExplainer(null);
        setActiveLayerOverlay({
            id: segment.id,
            segmentName: segment.name,
            layerContent,
            left,
            top,
            width: tooltipWidth,
        });
    }

    function scrubTimelineFromPointer(event: React.PointerEvent<HTMLDivElement>) {
        if (!simulationEnabled) {
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();
        const pointerRatio = rect.height === 0
            ? 0
            : (event.clientY - rect.top) / rect.height;
        const clampedRatio = Math.max(0, Math.min(1, pointerRatio));
        const nextMinutes = Math.round(timeline.dayStartMinutes + (timeline.totalMinutes * clampedRatio));

        onSimulationMinutesChange(clampMinutes(nextMinutes, timeline.dayStartMinutes, timeline.dayEndMinutes));
    }

    function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
        if (!simulationEnabled) {
            return;
        }

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        scrubTimelineFromPointer(event);
    }

    function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
        if (!simulationEnabled || !event.currentTarget.hasPointerCapture(event.pointerId)) {
            return;
        }

        scrubTimelineFromPointer(event);
    }

    function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (!simulationEnabled) {
            return;
        }

        const keyboardCurrentMinutes = currentMinutes ?? timeline.dayStartMinutes;
        const movementByKey: Record<string, number> = {
            ArrowDown: 1,
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowUp: -1,
            PageDown: 15,
            PageUp: -15,
        };

        if (event.key === "Home") {
            event.preventDefault();
            onSimulationMinutesChange(timeline.dayStartMinutes);
            return;
        }

        if (event.key === "End") {
            event.preventDefault();
            onSimulationMinutesChange(timeline.dayEndMinutes);
            return;
        }

        const movement = movementByKey[event.key];

        if (movement === undefined) {
            return;
        }

        event.preventDefault();
        onSimulationMinutesChange(clampMinutes(keyboardCurrentMinutes + movement, timeline.dayStartMinutes, timeline.dayEndMinutes));
    }

    return (
        <div
            ref={surfaceRef}
            className={`relative h-full outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                simulationEnabled ? "cursor-ns-resize touch-none" : ""
            }`}
            role={simulationEnabled ? "slider" : undefined}
            tabIndex={simulationEnabled ? 0 : undefined}
            aria-label={simulationEnabled ? "Simulated market time" : undefined}
            aria-valuemin={simulationEnabled ? timeline.dayStartMinutes : undefined}
            aria-valuemax={simulationEnabled ? timeline.dayEndMinutes : undefined}
            aria-valuenow={simulationEnabled ? currentMinutes ?? timeline.dayStartMinutes : undefined}
            aria-valuetext={simulationEnabled ? nowLabel : undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
        >
            {hasOpeningBuffer && firstSegment ? (
                <TimelineEmptyBufferBlock
                    timeline={timeline}
                    endMinutes={firstSegment.startMinutes}
                />
            ) : null}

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

            {timeline.segments.map((segment, index) => {
                const segmentLayerContent = getSegmentLayerContent(activeAnnotationLayers, segment.id);

                return (
                    <TimelineSegmentBlock
                        key={`${variant}-${segment.id}`}
                        segment={segment}
                        variant={variant}
                        timeline={timeline}
                        isActive={timelineState.activeSegment?.id === segment.id}
                        isLastSegment={index === timeline.segments.length - 1}
                        sourceTimeZone={sourceTimeZone}
                        displayTimeZone={displayTimeZone}
                        layerContent={segmentLayerContent}
                        onShowExplainer={showExplainer}
                        onHideExplainer={() => {
                            setActiveExplainer(null);
                        }}
                        onShowLayerOverlay={showLayerOverlay}
                        onHideLayerOverlay={() => {
                            setActiveLayerOverlay(null);
                        }}
                        refCallback={(node) => {
                            refMap.current[segment.id] = node;
                        }}
                    />
                );
            })}

            {activeExplainer ? (
                <SegmentExplainerOverlay tooltip={activeExplainer} />
            ) : null}

            {activeLayerOverlay ? (
                <LayerOverlay tooltip={activeLayerOverlay} />
            ) : null}
        </div>
    );
}

type ExplainerPlacement = "left" | "right";

interface ExplainerOverlayState {
    id: string;
    segmentName: string;
    explainer: string;
    left: number;
    top: number;
    width: number;
}

interface SegmentLayerContent {
    layer: Pick<DerivedMarketClockAnnotationLayer, "id" | "label" | "color">;
    annotations: DerivedMarketClockAnnotation[];
    rules: DerivedMarketClockRule[];
}

interface LayerOverlayState {
    id: string;
    segmentName: string;
    layerContent: SegmentLayerContent[];
    left: number;
    top: number;
    width: number;
}

type SegmentLayerContentItem =
    | { id: string; kind: "annotation"; annotation: DerivedMarketClockAnnotation }
    | { id: string; kind: "rule"; rule: DerivedMarketClockRule }
    | { id: string; kind: "empty"; layer: SegmentLayerContent["layer"] };

function TimelineEmptyBufferBlock({
    timeline,
    endMinutes,
}: {
    timeline: DerivedMarketClockTimeline;
    endMinutes: number;
}) {
    const heightRatio = (endMinutes - timeline.dayStartMinutes) / timeline.totalMinutes;

    return (
        <div
            className="absolute inset-x-0 motion-reduce:transition-none"
            style={{
                top: 0,
                height: `${heightRatio * 100}%`,
                backgroundColor: INACTIVE_SEGMENT_FILL_COLOR,
                boxShadow: `inset 4px 0 0 ${INACTIVE_SEGMENT_RAIL_COLOR}`,
            }}
            aria-hidden="true"
        />
    );
}

function TimelineSegmentBlock({
    segment,
    variant,
    timeline,
    isActive,
    isLastSegment,
    sourceTimeZone,
    displayTimeZone,
    layerContent,
    onShowExplainer,
    onHideExplainer,
    onShowLayerOverlay,
    onHideLayerOverlay,
    refCallback,
}: {
    segment: DerivedMarketClockSegment;
    variant: "regular" | "fit";
    timeline: DerivedMarketClockTimeline;
    isActive: boolean;
    isLastSegment: boolean;
    sourceTimeZone: string;
    displayTimeZone: string;
    layerContent: SegmentLayerContent[];
    onShowExplainer: (
        segment: DerivedMarketClockSegment,
        triggerElement: HTMLElement,
        placement: ExplainerPlacement
    ) => void;
    onHideExplainer: () => void;
    onShowLayerOverlay: (
        segment: DerivedMarketClockSegment,
        layerContent: SegmentLayerContent[],
        triggerElement: HTMLElement
    ) => void;
    onHideLayerOverlay: () => void;
    refCallback: (node: HTMLDivElement | null) => void;
}) {
    const topRatio = (segment.startMinutes - timeline.dayStartMinutes) / timeline.totalMinutes;
    const heightRatio = segment.durationMinutes / timeline.totalMinutes;
    const hasTopSeparator = segment.startMinutes !== timeline.dayStartMinutes;
    const fitView = variant === "fit";
    const compact = segment.durationMinutes <= 30;
    const medium = segment.durationMinutes > 30 && segment.durationMinutes < 60;
    const hasLayerContent = layerContent.length > 0;
    const bodyClassName = fitView
        ? `flex h-full min-h-0 flex-col overflow-hidden ${compact ? "justify-center gap-0.5 px-3 py-1.5 sm:px-5 sm:py-2" : "justify-start gap-1 px-3 py-2 sm:gap-2 sm:px-5 sm:py-3 lg:px-6"}`
        : hasLayerContent
            ? "h-full min-h-0 overflow-hidden px-3 py-2 sm:px-4 sm:py-3"
            : "flex h-full min-h-0 flex-col justify-between overflow-hidden px-3 py-2 sm:px-4 sm:py-3";
    const timeClassName = fitView
        ? `${marketClockDisplayFont.className} text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:text-[clamp(0.64rem,0.95vh,0.78rem)]`
        : `${marketClockDisplayFont.className} text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400`;
    const titleClassName = fitView
        ? `${marketClockDisplayFont.className} min-w-0 truncate text-xs font-semibold tracking-[-0.01em] text-white sm:text-[clamp(0.82rem,1.22vh,1.02rem)]`
        : `${marketClockDisplayFont.className} truncate text-sm font-semibold tracking-[-0.01em] text-white sm:text-base`;
    const descriptionClassName = fitView
        ? `text-[10px] leading-tight text-slate-300 sm:text-[clamp(0.62rem,0.9vh,0.78rem)] ${compact ? "line-clamp-1" : segment.durationMinutes <= 60 ? "line-clamp-2" : "line-clamp-3"}`
        : `text-sm text-slate-200 ${medium ? "line-clamp-2" : "line-clamp-3"}`;

    return (
        <article
            ref={refCallback}
            aria-current={isActive ? "step" : undefined}
            className="absolute inset-x-0 overflow-hidden motion-reduce:transition-none"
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
            <div className={bodyClassName}>
                {hasLayerContent ? (
                    <div className="grid h-full min-h-0 grid-cols-[minmax(150px,0.32fr)_minmax(0,1fr)] gap-3">
                        <div className="flex min-h-0 min-w-0 flex-col justify-between overflow-hidden">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className={timeClassName}>
                                        {formatClockRangeForDisplay(
                                            segment.startMinutes,
                                            segment.endMinutes,
                                            sourceTimeZone,
                                            displayTimeZone,
                                            DISPLAY_CLOCK_FORMAT,
                                            { includeTimeZone: false }
                                        )}
                                    </p>
                                    <div className="flex min-w-0 items-center gap-2">
                                        <h4 className={titleClassName}>
                                            {segment.name}
                                        </h4>
                                        {segment.explainer ? (
                                            <SegmentExplainerTrigger
                                                segment={segment}
                                                placement="right"
                                                onShowExplainer={onShowExplainer}
                                                onHideExplainer={onHideExplainer}
                                            />
                                        ) : null}
                                    </div>
                                </div>
                                <span
                                    className={`${marketClockDisplayFont.className} shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em]`}
                                    style={{ color: isActive ? segment.categoryMeta.color : INACTIVE_SEGMENT_LABEL_COLOR }}
                                    title={segment.categoryMeta.desc}
                                >
                                    {segment.categoryMeta.label}
                                </span>
                            </div>
                            <p className={`${descriptionClassName} ${compact ? "line-clamp-1" : ""}`}>
                                {segment.description}
                            </p>
                        </div>
                        <SegmentLayerContentList
                            layerContent={layerContent}
                            compact={compact}
                            isSegmentActive={isActive}
                        />
                    </div>
                ) : (
                    <>
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className={timeClassName}>
                                    {formatClockRangeForDisplay(
                                        segment.startMinutes,
                                        segment.endMinutes,
                                        sourceTimeZone,
                                        displayTimeZone,
                                        DISPLAY_CLOCK_FORMAT,
                                        { includeTimeZone: false }
                                    )}
                                </p>
                                <div className="flex min-w-0 items-center gap-2">
                                    <h4 className={titleClassName}>
                                        {segment.name}
                                    </h4>
                                    {fitView && segment.explainer ? (
                                        <SegmentExplainerTrigger
                                            segment={segment}
                                            placement="left"
                                            onShowExplainer={onShowExplainer}
                                            onHideExplainer={onHideExplainer}
                                        />
                                    ) : null}
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {fitView && hasLayerContent ? (
                                    <LayerMarkerCluster
                                        segment={segment}
                                        layerContent={layerContent}
                                        onShowLayerOverlay={onShowLayerOverlay}
                                        onHideLayerOverlay={onHideLayerOverlay}
                                    />
                                ) : null}
                                {!fitView && segment.explainer ? (
                                    <SegmentExplainerTrigger
                                        segment={segment}
                                        placement="right"
                                        onShowExplainer={onShowExplainer}
                                        onHideExplainer={onHideExplainer}
                                    />
                                ) : null}
                                <span
                                    className={`${marketClockDisplayFont.className} ${fitView ? "hidden sm:inline" : ""} shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em]`}
                                    style={{ color: isActive ? segment.categoryMeta.color : INACTIVE_SEGMENT_LABEL_COLOR }}
                                    title={segment.categoryMeta.desc}
                                >
                                    {segment.categoryMeta.label}
                                </span>
                            </div>
                        </div>

                        {fitView ? (
                            <div className="min-h-0">
                                <p className={descriptionClassName}>
                                    {segment.description}
                                </p>
                            </div>
                        ) : !compact ? (
                            <div className="min-h-0">
                                <p className={descriptionClassName}>
                                    {segment.description}
                                </p>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                                <span className="truncate">{segment.description}</span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </article>
    );
}

function SegmentExplainerTrigger({
    segment,
    placement,
    onShowExplainer,
    onHideExplainer,
}: {
    segment: DerivedMarketClockSegment;
    placement: ExplainerPlacement;
    onShowExplainer: (
        segment: DerivedMarketClockSegment,
        triggerElement: HTMLElement,
        placement: ExplainerPlacement
    ) => void;
    onHideExplainer: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={`Explainer for ${segment.name}`}
            title={segment.explainer}
            onMouseEnter={(event) => {
                onShowExplainer(segment, event.currentTarget, placement);
            }}
            onMouseLeave={onHideExplainer}
            onFocus={(event) => {
                onShowExplainer(segment, event.currentTarget, placement);
            }}
            onBlur={onHideExplainer}
            onPointerDown={(event) => {
                event.stopPropagation();
            }}
            className="inline-flex h-5 w-5 shrink-0 cursor-help items-center justify-center rounded-full text-slate-200 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
            <CircleHelp className="h-4 w-4" />
        </button>
    );
}

function SegmentExplainerOverlay({ tooltip }: { tooltip: ExplainerOverlayState }) {
    return (
        <div
            className={`${marketClockDisplayFont.className} pointer-events-none absolute z-50 border border-slate-700/90 bg-[#090D13] p-3 text-left text-xs font-medium leading-relaxed text-slate-200 shadow-[0_18px_50px_rgba(2,6,23,0.55)]`}
            style={{
                left: `${tooltip.left}px`,
                top: `${tooltip.top}px`,
                width: `${tooltip.width}px`,
            }}
            role="tooltip"
            aria-label={`Explainer text for ${tooltip.segmentName}`}
        >
            {tooltip.explainer}
        </div>
    );
}

function SegmentLayerContentList({
    layerContent,
    compact,
    isSegmentActive,
}: {
    layerContent: SegmentLayerContent[];
    compact: boolean;
    isSegmentActive: boolean;
}) {
    const contentItems = layerContent.flatMap((content): SegmentLayerContentItem[] => {
        const layerItems: SegmentLayerContentItem[] = [
            ...content.annotations.map((annotation) => ({
                id: `${annotation.layerId}-annotation-${annotation.title}`,
                kind: "annotation" as const,
                annotation,
            })),
            ...content.rules.map((rule) => ({
                id: `${rule.layerId}-rule-${rule.title}`,
                kind: "rule" as const,
                rule,
            })),
        ];

        return layerItems.length > 0
            ? layerItems
            : [{
                id: `${content.layer.id}-empty`,
                kind: "empty" as const,
                layer: content.layer,
            }];
    });

    return (
        <div className={`grid min-h-0 gap-1.5 overflow-hidden ${compact ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 xl:grid-cols-2"}`}>
            {contentItems.map((item) => (
                item.kind === "annotation" ? (
                    <LayerAnnotationCard
                        key={item.id}
                        annotation={item.annotation}
                        compact={compact}
                        isSegmentActive={isSegmentActive}
                    />
                ) : item.kind === "rule" ? (
                    <LayerRuleCard
                        key={item.id}
                        rule={item.rule}
                        compact={compact}
                        isSegmentActive={isSegmentActive}
                    />
                ) : (
                    <LayerEmptyTag
                        key={item.id}
                        layer={item.layer}
                        compact={compact}
                        isSegmentActive={isSegmentActive}
                    />
                )
            ))}
        </div>
    );
}

function LayerAnnotationCard({
    annotation,
    compact,
    isSegmentActive,
}: {
    annotation: DerivedMarketClockAnnotation;
    compact: boolean;
    isSegmentActive: boolean;
}) {
    return (
        <div
            className={`${marketClockDisplayFont.className} min-h-0 overflow-hidden border-l-2 px-2.5 ${compact ? "py-1.5" : "py-2"} text-left transition-opacity motion-reduce:transition-none`}
            style={{
                borderLeftColor: annotation.layerColor,
                backgroundColor: hexToRgba(annotation.layerColor, isSegmentActive ? 0.04 : 0.015),
                opacity: isSegmentActive ? ACTIVE_LAYER_CONTENT_OPACITY : INACTIVE_LAYER_CONTENT_OPACITY,
            }}
        >
            <div className="mb-1 flex min-w-0 items-center gap-2">
                <span
                    className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: annotation.layerColor }}
                >
                    {annotation.layerLabel}
                </span>
                {annotation.signal ? (
                    <span className="shrink-0 bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                        {annotation.signal}
                    </span>
                ) : null}
                <span className={`min-w-0 truncate text-[11px] font-semibold ${isSegmentActive ? "text-white" : "text-slate-300"}`}>
                    {annotation.title}
                </span>
                {annotation.flag ? (
                    <LayerFlagMarker
                        flag={annotation.flag}
                        color={annotation.layerColor}
                        label={`${annotation.title} flag`}
                    />
                ) : null}
            </div>
            <p className={`text-[11px] leading-snug ${isSegmentActive ? "text-slate-300" : "text-slate-400"} ${compact ? "line-clamp-1" : "line-clamp-2"}`}>
                {annotation.body}
            </p>
            {annotation.stat && !compact ? (
                <StatBadge stat={annotation.stat} color={annotation.layerColor} />
            ) : null}
        </div>
    );
}

function LayerRuleCard({
    rule,
    compact,
    isSegmentActive,
}: {
    rule: DerivedMarketClockRule;
    compact: boolean;
    isSegmentActive: boolean;
}) {
    return (
        <div
            className={`${marketClockDisplayFont.className} min-h-0 overflow-hidden border-l-2 px-2.5 ${compact ? "py-1.5" : "py-2"} text-left transition-opacity motion-reduce:transition-none`}
            style={{
                borderLeftColor: rule.layerColor,
                backgroundColor: hexToRgba(rule.layerColor, isSegmentActive ? 0.035 : 0.012),
                opacity: isSegmentActive ? ACTIVE_LAYER_CONTENT_OPACITY : INACTIVE_LAYER_CONTENT_OPACITY,
            }}
        >
            <div className="mb-1 flex min-w-0 items-center gap-2">
                <span
                    className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: rule.layerColor }}
                >
                    {rule.layerLabel}
                </span>
                <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Rule
                </span>
                <span className={`min-w-0 truncate text-[11px] font-semibold ${isSegmentActive ? "text-white" : "text-slate-300"}`}>
                    {rule.title}
                </span>
                {rule.flag ? (
                    <LayerFlagMarker flag={rule.flag} color={rule.layerColor} label={`${rule.title} flag`} />
                ) : null}
            </div>
            <p className={`text-[11px] leading-snug ${isSegmentActive ? "text-slate-300" : "text-slate-400"} ${compact ? "line-clamp-1" : "line-clamp-2"}`}>
                {rule.body}
            </p>
        </div>
    );
}

function LayerEmptyTag({
    layer,
    compact,
    isSegmentActive,
}: {
    layer: SegmentLayerContent["layer"];
    compact: boolean;
    isSegmentActive: boolean;
}) {
    return (
        <div
            className={`${marketClockDisplayFont.className} min-h-0 overflow-hidden border-l-2 px-2.5 ${compact ? "py-1.5" : "py-2"} text-left`}
            style={{
                borderLeftColor: layer.color,
                backgroundColor: hexToRgba(layer.color, isSegmentActive ? 0.025 : 0.01),
                opacity: isSegmentActive ? ACTIVE_LAYER_CONTENT_OPACITY : EMPTY_LAYER_CONTENT_OPACITY,
            }}
        >
            <div className="flex min-w-0 items-center gap-2">
                <span
                    className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: layer.color }}
                >
                    {layer.label}
                </span>
                <span className="min-w-0 truncate text-[11px] text-slate-300">
                    No special action
                </span>
            </div>
        </div>
    );
}

function LayerMarkerCluster({
    segment,
    layerContent,
    onShowLayerOverlay,
    onHideLayerOverlay,
}: {
    segment: DerivedMarketClockSegment;
    layerContent: SegmentLayerContent[];
    onShowLayerOverlay: (
        segment: DerivedMarketClockSegment,
        layerContent: SegmentLayerContent[],
        triggerElement: HTMLElement
    ) => void;
    onHideLayerOverlay: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={`Layer notes for ${segment.name}`}
            title={`Layer notes for ${segment.name}`}
            onMouseEnter={(event) => {
                onShowLayerOverlay(segment, layerContent, event.currentTarget);
            }}
            onMouseLeave={onHideLayerOverlay}
            onFocus={(event) => {
                onShowLayerOverlay(segment, layerContent, event.currentTarget);
            }}
            onBlur={onHideLayerOverlay}
            onClick={(event) => {
                onShowLayerOverlay(segment, layerContent, event.currentTarget);
            }}
            onPointerDown={(event) => {
                event.stopPropagation();
            }}
            className="inline-flex shrink-0 items-center gap-1 border border-slate-700/70 bg-[#090D13]/80 px-1.5 py-1 outline-none transition-colors hover:border-slate-300/70 focus-visible:border-slate-200 focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
            {layerContent.map((content) => (
                <span
                    key={content.layer.id}
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: content.layer.color }}
                    aria-hidden="true"
                />
            ))}
        </button>
    );
}

function LayerOverlay({ tooltip }: { tooltip: LayerOverlayState }) {
    return (
        <div
            className={`${marketClockDisplayFont.className} pointer-events-none absolute z-50 max-h-[260px] overflow-hidden border border-slate-700/90 bg-[#090D13] p-3 text-left text-xs text-slate-200 shadow-[0_18px_50px_rgba(2,6,23,0.55)]`}
            style={{
                left: `${tooltip.left}px`,
                top: `${tooltip.top}px`,
                width: `${tooltip.width}px`,
            }}
            role="tooltip"
            aria-label={`Layer notes for ${tooltip.segmentName}`}
        >
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {tooltip.segmentName}
            </p>
            <div className="space-y-2">
                {tooltip.layerContent.map((content) => (
                    <div key={content.layer.id} className="space-y-1.5">
                        {content.annotations.map((annotation) => (
                            <LayerAnnotationCard
                                key={`${annotation.layerId}-${annotation.title}`}
                                annotation={annotation}
                                compact={false}
                                isSegmentActive
                            />
                        ))}
                        {content.rules.map((rule) => (
                            <LayerRuleCard
                                key={`${rule.layerId}-${rule.title}`}
                                rule={rule}
                                compact={false}
                                isSegmentActive
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

function StatBadge({
    stat,
    color,
}: {
    stat: DerivedMarketClockAnnotation["stat"];
    color: string;
}) {
    if (!stat) {
        return null;
    }

    return (
        <span
            className={`${marketClockDisplayFont.className} mt-1.5 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-300`}
        >
            <span style={{ color }}>{formatStatPercentage(stat.value)}</span>
            <span className="normal-case tracking-normal">{stat.label}</span>
        </span>
    );
}

function LayerFlagMarker({
    flag,
    color,
    label,
}: {
    flag: string;
    color: string;
    label: string;
}) {
    return (
        <span
            className="inline-flex h-3 w-3 shrink-0 rounded-full border"
            style={{
                borderColor: hexToRgba(color, 0.6),
                backgroundColor: hexToRgba(color, 0.9),
                boxShadow: `0 0 10px ${hexToRgba(color, 0.24)}`,
            }}
            title={flag}
            aria-label={label}
        />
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
                    <span
                        className="pointer-events-none absolute right-0 top-0 border-t"
                        style={{
                            width: tick.isMajor ? "28px" : "14px",
                            borderColor: SEGMENT_SEPARATOR_COLOR,
                        }}
                    />
                    {tick.label ? (
                        <span
                            className={`${marketClockDisplayFont.className} absolute right-4 -translate-y-1/2 whitespace-nowrap text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:right-10 sm:text-xs lg:right-12`}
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

function getSegmentLayerContent(
    layers: DerivedMarketClockAnnotationLayer[],
    segmentId: string
): SegmentLayerContent[] {
    return layers
        .map((layer) => ({
            layer: {
                id: layer.id,
                label: layer.label,
                color: layer.color,
            },
            annotations: layer.annotationsBySegment[segmentId] ?? [],
            rules: layer.rulesBySegment[segmentId] ?? [],
        }));
}

function clampMinutes(minutes: number, minMinutes: number, maxMinutes: number): number {
    return Math.max(minMinutes, Math.min(minutes, maxMinutes));
}

function clampNumber(value: number, minValue: number, maxValue: number): number {
    return Math.max(minValue, Math.min(value, maxValue));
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
    displayClockFormat: string,
    sourceTimeZone: string,
    displayTimeZone: string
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
            label: isMajor ? formatRailLabel(tickMinutes, displayClockFormat, sourceTimeZone, displayTimeZone) : null,
        });
    }

    if (ticks.at(-1)?.minutes !== timeline.dayEndMinutes) {
        ticks.push({
            minutes: timeline.dayEndMinutes,
            ratio: 1,
            isMajor: true,
            label: formatRailLabel(timeline.dayEndMinutes, displayClockFormat, sourceTimeZone, displayTimeZone),
        });
    }

    return ticks;
}

function formatRailLabel(
    minutesSinceMidnight: number,
    displayClockFormat: string,
    sourceTimeZone: string,
    displayTimeZone: string
): string {
    return formatZonedClockFromSourceMinutes(
        minutesSinceMidnight,
        sourceTimeZone,
        displayTimeZone,
        displayClockFormat,
        { includeTimeZone: false }
    );
}

function formatTimeZoneLabel(timeZone: string): string {
    const primaryLabel = timeZone.split("/").at(-1) ?? timeZone;

    return primaryLabel.replace(/_/g, " ");
}

function getTimeZoneShortLabel(timeZone: string): string {
    if (timeZone === "America/New_York") {
        return "ET";
    }

    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        timeZoneName: "short",
    });

    return formatter.formatToParts(new Date())
        .find((part) => part.type === "timeZoneName")?.value ?? timeZone;
}

function getRegularTimelineHeight(timeline: DerivedMarketClockTimeline): number {
    return Math.max(timeline.totalMinutes * 2.8, timeline.segments.length * 96);
}

function formatStatPercentage(value: number): string {
    const percentage = value * 100;
    const rounded = Number.isInteger(percentage)
        ? percentage
        : Number(percentage.toFixed(1));

    return `${rounded}%`;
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
