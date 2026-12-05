import { Temporal as TemporalPolyfill } from "temporal-polyfill";
import type { TaskStatusValue } from "@/lib/validations/task";

const TemporalAPI: typeof TemporalPolyfill =
  (globalThis as unknown as { Temporal?: typeof TemporalPolyfill }).Temporal ??
  TemporalPolyfill;

export type DeadlineUrgencyLevel =
  | "completed"
  | "overdue"
  | "due_today"
  | "urgent"
  | "scheduled";

export interface DeadlineInfo {
  urgency: DeadlineUrgencyLevel;
  label: string;
  relativeText: string;
  formattedDate: string;
  isOverdue: boolean;
}

function toZonedDeadline(
  deadlineInput: string | Date,
  timeZone: string,
): TemporalPolyfill.ZonedDateTime {
  if (deadlineInput instanceof Date) {
    return TemporalAPI.Instant.from(deadlineInput.toISOString()).toZonedDateTimeISO(
      timeZone,
    );
  }

  const trimmed = deadlineInput.trim();
  // Check if string carries explicit UTC 'Z' or +/-HH:MM offset
  if (/[zZ]$|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return TemporalAPI.Instant.from(trimmed).toZonedDateTimeISO(timeZone);
  }

  const [datePart, timePart = "23:59"] = trimmed.split("T");
  return TemporalAPI.PlainDate.from(datePart)
    .toPlainDateTime(timePart)
    .toZonedDateTime(timeZone);
}

function formatDurationId(duration: TemporalPolyfill.Duration): string {
  const absDuration = duration.abs();
  try {
    return absDuration.toLocaleString("id-ID", { style: "short" });
  } catch {
    const parts: string[] = [];
    if (absDuration.days > 0) parts.push(`${absDuration.days} hr`);
    if (absDuration.hours > 0) parts.push(`${absDuration.hours} jam`);
    if (parts.length === 0) parts.push(`${absDuration.minutes} mnt`);
    return parts.join(" ");
  }
}

export function evaluateDeadline(
  deadlineInput: string | Date,
  status: TaskStatusValue,
  options?: { now?: Date; timeZone?: string },
): DeadlineInfo {
  const tz = options?.timeZone ?? TemporalAPI.Now.timeZoneId();
  const nowZdt = options?.now
    ? TemporalAPI.Instant.from(options.now.toISOString()).toZonedDateTimeISO(tz)
    : TemporalAPI.Now.zonedDateTimeISO(tz);

  const targetZdt = toZonedDeadline(deadlineInput, tz);
  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: tz,
  }).format(new Date(targetZdt.epochMilliseconds));

  if (status === "done") {
    return {
      urgency: "completed",
      label: "Selesai",
      relativeText: "Tugas telah diselesaikan",
      formattedDate,
      isOverdue: false,
    };
  }

  const remaining = nowZdt.until(targetZdt, {
    largestUnit: "day",
    smallestUnit: "minute",
  });

  if (remaining.sign < 0) {
    const elapsed = nowZdt.since(targetZdt, {
      largestUnit: "day",
      smallestUnit: "minute",
    });
    return {
      urgency: "overdue",
      label: "Terlambat",
      relativeText: `Lewat ${formatDurationId(elapsed)}`,
      formattedDate,
      isOverdue: true,
    };
  }

  if (remaining.sign === 0) {
    return {
      urgency: "due_today",
      label: "Hari Ini",
      relativeText: "Batas waktu sekarang",
      formattedDate,
      isOverdue: false,
    };
  }

  const isSameCalendarDay =
    TemporalAPI.PlainDate.compare(nowZdt.toPlainDate(), targetZdt.toPlainDate()) === 0;

  if (isSameCalendarDay) {
    return {
      urgency: "due_today",
      label: "Hari Ini",
      relativeText: `Sisa ${formatDurationId(remaining)}`,
      formattedDate,
      isOverdue: false,
    };
  }

  const within48Hours =
    TemporalAPI.Duration.compare(
      remaining,
      TemporalAPI.Duration.from({ hours: 48 }),
      { relativeTo: nowZdt },
    ) <= 0;

  if (within48Hours) {
    return {
      urgency: "urgent",
      label: "Mendesak",
      relativeText: `Sisa ${formatDurationId(remaining)}`,
      formattedDate,
      isOverdue: false,
    };
  }

  return {
    urgency: "scheduled",
    label: "Terjadwal",
    relativeText: `Sisa ${formatDurationId(remaining)}`,
    formattedDate,
    isOverdue: false,
  };
}

export function toDateTimeLocalValue(
  isoOrDate: string | Date,
  timeZone?: string,
): string {
  const tz = timeZone ?? TemporalAPI.Now.timeZoneId();
  const zdt = toZonedDeadline(isoOrDate, tz);
  const dateStr = zdt.toPlainDate().toString();
  const timeStr = zdt.toPlainTime().toString({ smallestUnit: "minute" });
  return `${dateStr}T${timeStr}`;
}

export function fromDateTimeLocalValue(
  localDateTime: string,
  timeZone?: string,
): string {
  const trimmed = localDateTime.trim();
  if (!trimmed) return "";
  if (/[zZ]$|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return new Date(trimmed).toISOString();
  }
  const tz = timeZone ?? TemporalAPI.Now.timeZoneId();
  const [datePart, timePart = "23:59"] = trimmed.split("T");
  const zdt = TemporalAPI.PlainDate.from(datePart)
    .toPlainDateTime(timePart)
    .toZonedDateTime(tz);
  return zdt.toInstant().toString();
}

export function getDefaultDeadlineLocalValue(timeZone?: string): string {
  const tz = timeZone ?? TemporalAPI.Now.timeZoneId();
  const tomorrow = TemporalAPI.Now.zonedDateTimeISO(tz)
    .add({ days: 1 })
    .withPlainTime({ hour: 23, minute: 59 });
  const dateStr = tomorrow.toPlainDate().toString();
  const timeStr = tomorrow.toPlainTime().toString({ smallestUnit: "minute" });
  return `${dateStr}T${timeStr}`;
}

