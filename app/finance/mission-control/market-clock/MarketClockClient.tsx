"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    AlertTriangle,
    Clock3,
    Maximize2,
    Minimize2,
} from "lucide-react";
import { MARKET_CLOCK_TITLE } from "./config";
import { marketClockDisplayFont } from "./fonts";
import {
    deriveMarketClockTimeline,
    formatClock,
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

export default function MarketClockClient() {
    const [nowMinutes, setNowMinutes] = useState<number | null>(null);
    const [todayLabel, setTodayLabel] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"regular" | "fit">("regular");
    const fullscreenRef = useRef<HTMLDivElement | null>(null);
    const segmentRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const hasAutoScrolledRef = useRef(false);
    const minuteTickTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        const syncNow = () => {
            setNowMinutes(getCurrentMinutesInTimeZone(tradingDayMetadata.meta.timezone));
            setTodayLabel(getCurrentDateLabelInTimeZone(tradingDayMetadata.meta.timezone));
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
    const timelineState = getMarketClockPhase(nowMinutes, timeline);
    const markerRatio = timelineState.phase === "active" ? getMarkerRatio(nowMinutes, timeline) : null;
    const nowLabel = nowMinutes === null
        ? "Syncing ET clock"
        : `${formatClock(nowMinutes, DISPLAY_CLOCK_FORMAT)} ET`;
    const currentDateLabel = todayLabel ?? "Syncing date";
    const dayRangeLabel = `${formatClock(timeline.dayStartMinutes, DISPLAY_CLOCK_FORMAT)} - ${formatClock(timeline.dayEndMinutes, DISPLAY_CLOCK_FORMAT)} ET`;
    const timelineTicks = buildTimelineTicks(timeline, DISPLAY_CLOCK_FORMAT);
    const regularTimelineHeight = getRegularTimelineHeight(timeline);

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
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                <div className="border-l border-slate-800 pl-4 text-right">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.2em] text-slate-500`}
                                    >
                                        Current ET
                                    </p>
                                    <p className={`${marketClockDisplayFont.className} text-lg font-bold text-white`}>
                                        {nowLabel}
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        {renderPhaseLabel(timelineState.phase, timelineState.activeSegment)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void exitFitMode();
                                    }}
                                    aria-pressed={viewMode === "fit"}
                                    className={`${marketClockDisplayFont.className} inline-flex items-center gap-2 border border-slate-700/90 bg-white/[0.03] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-[#3B82F6] motion-reduce:transition-none`}
                                >
                                    <Minimize2 className="h-4 w-4" />
                                    Exit fit view
                                </button>
                            </div>
                        </div>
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
                            : `${nowLabel}. ${renderPhaseLabel(timelineState.phase, timelineState.activeSegment)}.`}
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
                                <div className="border-l border-slate-800 pl-4">
                                    <p
                                        className={`${marketClockDisplayFont.className} text-xs font-semibold uppercase tracking-[0.2em] text-slate-500`}
                                    >
                                        Current ET
                                    </p>
                                    <p className={`${marketClockDisplayFont.className} text-lg font-bold text-white`}>
                                        {nowLabel}
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        {renderPhaseLabel(timelineState.phase, timelineState.activeSegment)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void enterFitMode();
                                    }}
                                    aria-controls="market-clock-regular-timeline"
                                    aria-pressed={false}
                                    className={`${marketClockDisplayFont.className} inline-flex items-center gap-2 border border-slate-700/90 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-[#3B82F6] motion-reduce:transition-none`}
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
                            {timelineState.activeSegment ? (
                                <span style={{ color: timelineState.activeSegment.categoryMeta.color }}>
                                    Live: {timelineState.activeSegment.name}
                                </span>
                            ) : null}
                        </div>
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
                            : `${nowLabel}. ${renderPhaseLabel(timelineState.phase, timelineState.activeSegment)}.`}
                    </p>
                </div>
            )}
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
