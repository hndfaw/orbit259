import rawTradingDayMetadata from "@/data/timeline.json";
import rawMag7LayerMetadata from "@/data/layer.mag7.json";
import rawSpyLayerMetadata from "@/data/layer.spy.json";

export interface MarketClockMeta {
    schemaVersion?: number;
    title: string;
    timezone: string;
    clockFormat: string;
    note?: string;
    changelog?: string[];
}

export interface MarketClockCategory {
    label: string;
    color: string;
    desc: string;
}

export interface MarketClockSegment {
    id: string;
    name: string;
    start: string;
    category: string;
    description: string;
    explainer?: string;
    inferred: boolean;
    flag: string | null;
}

export interface MarketClockTimeline {
    dayStart: string;
    dayEnd: string;
    segments: MarketClockSegment[];
}

export interface MarketClockMetadata {
    meta: MarketClockMeta;
    categories: Record<string, MarketClockCategory>;
    timeline: MarketClockTimeline;
}

export type MarketClockStatConfidence = "verified" | "unverified";

export interface MarketClockLayerStat {
    value: number;
    label: string;
    confidence: MarketClockStatConfidence;
}

export interface MarketClockLayerAnnotation {
    segmentId: string;
    title: string;
    body: string;
    signal: string | null;
    stat: MarketClockLayerStat | null;
    flag: string | null;
}

export interface MarketClockLayerRule {
    segmentId: string | null;
    title: string;
    body: string;
    flag: string | null;
}

export interface MarketClockAnnotationLayer {
    layer: string;
    label: string;
    color: string;
    annotations: MarketClockLayerAnnotation[];
    rules: MarketClockLayerRule[];
}

export interface DerivedMarketClockSegment extends MarketClockSegment {
    startMinutes: number;
    endMinutes: number;
    durationMinutes: number;
    categoryMeta: MarketClockCategory;
}

export interface DerivedMarketClockTimeline {
    meta: MarketClockMeta;
    categories: Record<string, MarketClockCategory>;
    dayStartMinutes: number;
    dayEndMinutes: number;
    totalMinutes: number;
    segments: DerivedMarketClockSegment[];
}

export type MarketClockValidationResult =
    | { ok: true; data: DerivedMarketClockTimeline }
    | { ok: false; errors: string[] };

export type MarketClockPhase = "loading" | "pre" | "active" | "closed";

export interface DerivedMarketClockAnnotation extends MarketClockLayerAnnotation {
    layerId: string;
    layerLabel: string;
    layerColor: string;
    isOrphan: boolean;
}

export interface DerivedMarketClockRule extends MarketClockLayerRule {
    layerId: string;
    layerLabel: string;
    layerColor: string;
    isOrphan: boolean;
}

export interface DerivedMarketClockLayerWarning {
    kind: "annotation" | "rule";
    layerLabel: string;
    title: string;
    segmentId: string;
}

export interface DerivedMarketClockAnnotationLayer {
    id: string;
    label: string;
    color: string;
    annotations: DerivedMarketClockAnnotation[];
    rules: DerivedMarketClockRule[];
    annotationsBySegment: Record<string, DerivedMarketClockAnnotation[]>;
    rulesBySegment: Record<string, DerivedMarketClockRule[]>;
    sessionRules: DerivedMarketClockRule[];
    warnings: DerivedMarketClockLayerWarning[];
}

interface TimeZoneDateParts {
    year: number;
    month: number;
    day: number;
}

export const tradingDayMetadata: MarketClockMetadata = {
    meta: rawTradingDayMetadata.meta,
    categories: rawTradingDayMetadata.categories,
    timeline: rawTradingDayMetadata.timeline,
};

export const marketClockAnnotationLayerMetadata: MarketClockAnnotationLayer[] = [
    rawSpyLayerMetadata as MarketClockAnnotationLayer,
    rawMag7LayerMetadata as MarketClockAnnotationLayer,
];

export function parseClockToMinutes(clock: string): number | null {
    const match = /^(\d{2}):(\d{2})$/.exec(clock);

    if (!match) {
        return null;
    }

    const hours = Number(match[1]);
    const minutes = Number(match[2]);

    if (Number.isNaN(hours) || Number.isNaN(minutes) || hours > 23 || minutes > 59) {
        return null;
    }

    return hours * 60 + minutes;
}

export function formatClock(minutesSinceMidnight: number, clockFormat: string): string {
    const normalizedMinutes = Math.max(0, Math.min(23 * 60 + 59, minutesSinceMidnight));
    const hours = Math.floor(normalizedMinutes / 60);
    const minutes = normalizedMinutes % 60;

    if (clockFormat === "HH:MM") {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }

    if (clockFormat === "h:mm A") {
        const suffix = hours >= 12 ? "PM" : "AM";
        const hours12 = hours % 12 === 0 ? 12 : hours % 12;

        return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
    }

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function hexToRgba(hexColor: string, alpha: number): string {
    const sanitized = hexColor.replace("#", "");
    const normalized = sanitized.length === 3
        ? sanitized.split("").map((value) => `${value}${value}`).join("")
        : sanitized;

    const red = Number.parseInt(normalized.slice(0, 2), 16);
    const green = Number.parseInt(normalized.slice(2, 4), 16);
    const blue = Number.parseInt(normalized.slice(4, 6), 16);

    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function deriveMarketClockTimeline(metadata: MarketClockMetadata): MarketClockValidationResult {
    const errors: string[] = [];
    const dayStartMinutes = parseClockToMinutes(metadata.timeline.dayStart);
    const dayEndMinutes = parseClockToMinutes(metadata.timeline.dayEnd);

    if (dayStartMinutes === null) {
        errors.push(`Invalid dayStart value "${metadata.timeline.dayStart}".`);
    }

    if (dayEndMinutes === null) {
        errors.push(`Invalid dayEnd value "${metadata.timeline.dayEnd}".`);
    }

    if (dayStartMinutes !== null && dayEndMinutes !== null && dayStartMinutes >= dayEndMinutes) {
        errors.push("dayStart must be earlier than dayEnd.");
    }

    if (metadata.timeline.segments.length === 0) {
        errors.push("timeline.segments must contain at least one segment.");
    }

    const parsedSegments = metadata.timeline.segments.map((segment) => {
        const startMinutes = parseClockToMinutes(segment.start);

        if (startMinutes === null) {
            errors.push(`Segment "${segment.id}" has an invalid start time "${segment.start}".`);
        }

        const categoryMeta = metadata.categories[segment.category];

        if (!categoryMeta) {
            errors.push(`Segment "${segment.id}" references unknown category "${segment.category}".`);
        }

        return {
            segment,
            startMinutes,
            categoryMeta,
        };
    });

    parsedSegments.forEach((parsedSegment, index) => {
        const previous = parsedSegments[index - 1];

        if (!previous || previous.startMinutes === null || parsedSegment.startMinutes === null) {
            return;
        }

        if (parsedSegment.startMinutes <= previous.startMinutes) {
            errors.push(
                `Segment starts must be strictly ascending. "${parsedSegment.segment.id}" starts at ${parsedSegment.segment.start}, which is not later than ${previous.segment.start}.`
            );
        }
    });

    const firstStart = parsedSegments[0]?.startMinutes ?? null;
    const lastStart = parsedSegments.at(-1)?.startMinutes ?? null;

    if (
        dayStartMinutes !== null &&
        firstStart !== null &&
        firstStart < dayStartMinutes
    ) {
        errors.push("The first segment must start at or after dayStart.");
    }

    if (
        dayEndMinutes !== null &&
        lastStart !== null &&
        lastStart >= dayEndMinutes
    ) {
        errors.push("The last segment must start before dayEnd.");
    }

    if (errors.length > 0 || dayStartMinutes === null || dayEndMinutes === null) {
        return {
            ok: false,
            errors,
        };
    }

    const segments: DerivedMarketClockSegment[] = parsedSegments.map((parsedSegment, index) => {
        const nextStart = parsedSegments[index + 1]?.startMinutes ?? dayEndMinutes;
        const startMinutes = parsedSegment.startMinutes as number;
        const categoryMeta = parsedSegment.categoryMeta as MarketClockCategory;

        return {
            ...parsedSegment.segment,
            startMinutes,
            endMinutes: nextStart,
            durationMinutes: nextStart - startMinutes,
            categoryMeta,
        };
    });

    return {
        ok: true,
        data: {
            meta: metadata.meta,
            categories: metadata.categories,
            dayStartMinutes,
            dayEndMinutes,
            totalMinutes: dayEndMinutes - dayStartMinutes,
            segments,
        },
    };
}

export function deriveMarketClockAnnotationLayers(
    layers: MarketClockAnnotationLayer[],
    timeline: DerivedMarketClockTimeline
): DerivedMarketClockAnnotationLayer[] {
    const segmentIds = new Set(timeline.segments.map((segment) => segment.id));

    return layers.map((layer) => {
        const annotationsBySegment: Record<string, DerivedMarketClockAnnotation[]> = {};
        const rulesBySegment: Record<string, DerivedMarketClockRule[]> = {};
        const sessionRules: DerivedMarketClockRule[] = [];
        const warnings: DerivedMarketClockLayerWarning[] = [];

        const annotations = layer.annotations.map((annotation) => {
            const isOrphan = !segmentIds.has(annotation.segmentId);
            const derivedAnnotation: DerivedMarketClockAnnotation = {
                ...annotation,
                layerId: layer.layer,
                layerLabel: layer.label,
                layerColor: layer.color,
                isOrphan,
            };

            if (isOrphan) {
                warnings.push({
                    kind: "annotation",
                    layerLabel: layer.label,
                    title: annotation.title,
                    segmentId: annotation.segmentId,
                });
            } else {
                annotationsBySegment[annotation.segmentId] = [
                    ...(annotationsBySegment[annotation.segmentId] ?? []),
                    derivedAnnotation,
                ];
            }

            return derivedAnnotation;
        });

        const rules = layer.rules.map((rule) => {
            const isOrphan = rule.segmentId !== null && !segmentIds.has(rule.segmentId);
            const derivedRule: DerivedMarketClockRule = {
                ...rule,
                layerId: layer.layer,
                layerLabel: layer.label,
                layerColor: layer.color,
                isOrphan,
            };

            if (isOrphan && rule.segmentId) {
                warnings.push({
                    kind: "rule",
                    layerLabel: layer.label,
                    title: rule.title,
                    segmentId: rule.segmentId,
                });
            } else if (rule.segmentId === null) {
                sessionRules.push(derivedRule);
            } else {
                rulesBySegment[rule.segmentId] = [
                    ...(rulesBySegment[rule.segmentId] ?? []),
                    derivedRule,
                ];
            }

            return derivedRule;
        });

        return {
            id: layer.layer,
            label: layer.label,
            color: layer.color,
            annotations,
            rules,
            annotationsBySegment,
            rulesBySegment,
            sessionRules,
            warnings,
        };
    });
}

export function getCurrentMinutesInTimeZone(timeZone: string): number {
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
    const parts = formatter.formatToParts(new Date());
    const hours = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
    const minutes = Number(parts.find((part) => part.type === "minute")?.value ?? "0");

    return hours * 60 + minutes;
}

export function getCurrentDateLabelInTimeZone(timeZone: string): string {
    return new Intl.DateTimeFormat("en-US", {
        timeZone,
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date());
}

export function getCurrentDateInputValueInTimeZone(timeZone: string): string {
    const dateParts = getDatePartsInTimeZone(new Date(), timeZone);

    return [
        dateParts.year,
        String(dateParts.month).padStart(2, "0"),
        String(dateParts.day).padStart(2, "0"),
    ].join("-");
}

export function formatZonedClockFromSourceMinutes(
    minutesSinceMidnight: number,
    sourceTimeZone: string,
    displayTimeZone: string,
    clockFormat: string,
    options: { includeTimeZone?: boolean } = {}
): string {
    const includeTimeZone = options.includeTimeZone ?? true;

    if (sourceTimeZone === displayTimeZone && sourceTimeZone === "America/New_York") {
        return includeTimeZone
            ? `${formatClock(minutesSinceMidnight, clockFormat)} ET`
            : formatClock(minutesSinceMidnight, clockFormat);
    }

    const sourceDate = getDatePartsInTimeZone(new Date(), sourceTimeZone);
    const zonedDate = zonedTimeToUtc(
        sourceDate,
        Math.floor(minutesSinceMidnight / 60),
        minutesSinceMidnight % 60,
        sourceTimeZone
    );
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: displayTimeZone,
        hour: clockFormat === "HH:MM" ? "2-digit" : "numeric",
        minute: "2-digit",
        hour12: clockFormat !== "HH:MM",
        timeZoneName: "short",
    });
    const parts = formatter.formatToParts(zonedDate);
    const hour = parts.find((part) => part.type === "hour")?.value ?? "0";
    const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
    const dayPeriod = parts.find((part) => part.type === "dayPeriod")?.value;
    const timeZoneName = parts.find((part) => part.type === "timeZoneName")?.value ?? displayTimeZone;
    const timeLabel = clockFormat === "HH:MM"
        ? `${hour}:${minute}`
        : `${hour}:${minute}${dayPeriod ? ` ${dayPeriod}` : ""}`;

    return includeTimeZone ? `${timeLabel} ${timeZoneName}` : timeLabel;
}

export function formatClockRangeForDisplay(
    startMinutes: number,
    endMinutes: number,
    sourceTimeZone: string,
    displayTimeZone: string,
    clockFormat: string,
    options: { includeTimeZone?: boolean } = {}
): string {
    const startLabel = formatZonedClockFromSourceMinutes(
        startMinutes,
        sourceTimeZone,
        displayTimeZone,
        clockFormat,
        options
    );
    const endLabel = formatZonedClockFromSourceMinutes(
        endMinutes,
        sourceTimeZone,
        displayTimeZone,
        clockFormat,
        options
    );

    return `${startLabel} - ${endLabel}`;
}

export function getMarketClockPhase(
    nowMinutes: number | null,
    timeline: DerivedMarketClockTimeline
): {
    phase: MarketClockPhase;
    activeSegment: DerivedMarketClockSegment | null;
} {
    if (nowMinutes === null) {
        return {
            phase: "loading",
            activeSegment: null,
        };
    }

    if (nowMinutes < timeline.dayStartMinutes) {
        return {
            phase: "pre",
            activeSegment: null,
        };
    }

    if (nowMinutes >= timeline.dayEndMinutes) {
        return {
            phase: "closed",
            activeSegment: null,
        };
    }

    const activeSegment = timeline.segments.find(
        (segment) => segment.startMinutes <= nowMinutes && nowMinutes < segment.endMinutes
    ) ?? null;

    return {
        phase: "active",
        activeSegment,
    };
}

export function getMarkerRatio(
    nowMinutes: number | null,
    timeline: DerivedMarketClockTimeline
): number | null {
    if (nowMinutes === null) {
        return null;
    }

    const clampedMinutes = Math.max(
        timeline.dayStartMinutes,
        Math.min(nowMinutes, timeline.dayEndMinutes)
    );

    return (clampedMinutes - timeline.dayStartMinutes) / timeline.totalMinutes;
}

function getDatePartsInTimeZone(date: Date, timeZone: string): TimeZoneDateParts {
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    });
    const parts = formatter.formatToParts(date);

    return {
        year: Number(parts.find((part) => part.type === "year")?.value ?? "0"),
        month: Number(parts.find((part) => part.type === "month")?.value ?? "0"),
        day: Number(parts.find((part) => part.type === "day")?.value ?? "0"),
    };
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const year = Number(parts.find((part) => part.type === "year")?.value ?? "0");
    const month = Number(parts.find((part) => part.type === "month")?.value ?? "0");
    const day = Number(parts.find((part) => part.type === "day")?.value ?? "0");
    const hours = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
    const minutes = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
    const seconds = Number(parts.find((part) => part.type === "second")?.value ?? "0");
    const asUtc = Date.UTC(year, month - 1, day, hours, minutes, seconds);

    return asUtc - date.getTime();
}

function zonedTimeToUtc(
    dateParts: TimeZoneDateParts,
    hours: number,
    minutes: number,
    timeZone: string
): Date {
    const utcGuess = Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, hours, minutes);
    const offset = getTimeZoneOffsetMs(new Date(utcGuess), timeZone);

    return new Date(utcGuess - offset);
}

export function formatViewerLocalRange(
    startMinutes: number,
    endMinutes: number,
    sourceTimeZone: string,
    viewerTimeZone: string | null
): string | null {
    if (!viewerTimeZone || viewerTimeZone === sourceTimeZone) {
        return null;
    }

    const sourceDate = getDatePartsInTimeZone(new Date(), sourceTimeZone);
    const startDate = zonedTimeToUtc(
        sourceDate,
        Math.floor(startMinutes / 60),
        startMinutes % 60,
        sourceTimeZone
    );
    const endDate = zonedTimeToUtc(
        sourceDate,
        Math.floor(endMinutes / 60),
        endMinutes % 60,
        sourceTimeZone
    );
    const timeFormatter = new Intl.DateTimeFormat(undefined, {
        timeZone: viewerTimeZone,
        hour: "numeric",
        minute: "2-digit",
    });
    const zoneFormatter = new Intl.DateTimeFormat(undefined, {
        timeZone: viewerTimeZone,
        timeZoneName: "short",
    });
    const zoneName = zoneFormatter.formatToParts(startDate)
        .find((part) => part.type === "timeZoneName")?.value ?? viewerTimeZone;

    return `${timeFormatter.format(startDate)} - ${timeFormatter.format(endDate)} ${zoneName}`;
}
