import { describe, expect, it } from "vitest";
import {
  evaluateDeadline,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/deadline";

describe("Deadline Utility (Temporal API)", () => {
  const fixedNow = new Date("2026-11-28T10:00:00.000Z"); // 17:00 WIB (Asia/Jakarta)
  const tz = "Asia/Jakarta";

  it("marks active tasks past the deadline as overdue", () => {
    const pastDeadline = "2026-11-27T16:59:00.000Z"; // yesterday 23:59 WIB
    const result = evaluateDeadline(pastDeadline, "todo", {
      now: fixedNow,
      timeZone: tz,
    });

    expect(result.urgency).toBe("overdue");
    expect(result.isOverdue).toBe(true);
    expect(result.label).toBe("Terlambat");
  });

  it("does NOT mark completed tasks as overdue even if deadline has passed (AC-05)", () => {
    const pastDeadline = "2026-11-20T10:00:00.000Z";
    const result = evaluateDeadline(pastDeadline, "done", {
      now: fixedNow,
      timeZone: tz,
    });

    expect(result.urgency).toBe("completed");
    expect(result.isOverdue).toBe(false);
    expect(result.label).toBe("Selesai");
  });

  it("identifies tasks due later on the same local calendar day as due_today", () => {
    // fixedNow is 2026-11-28 17:00 WIB; 2026-11-28 23:59 WIB is 16:59Z
    const sameDayDeadline = "2026-11-28T16:59:00.000Z";
    const result = evaluateDeadline(sameDayDeadline, "in_progress", {
      now: fixedNow,
      timeZone: tz,
    });

    expect(result.urgency).toBe("due_today");
    expect(result.isOverdue).toBe(false);
    expect(result.label).toBe("Hari Ini");
  });

  it("identifies tasks due within 48 hours (next day) as urgent", () => {
    // 2026-11-29 23:59 WIB = 2026-11-29T16:59:00.000Z (~31 hours from fixedNow)
    const tomorrowDeadline = "2026-11-29T16:59:00.000Z";
    const result = evaluateDeadline(tomorrowDeadline, "todo", {
      now: fixedNow,
      timeZone: tz,
    });

    expect(result.urgency).toBe("urgent");
    expect(result.isOverdue).toBe(false);
    expect(result.label).toBe("Mendesak");
  });

  it("identifies tasks due beyond 48 hours as scheduled", () => {
    const nextWeekDeadline = "2026-12-05T16:59:00.000Z";
    const result = evaluateDeadline(nextWeekDeadline, "todo", {
      now: fixedNow,
      timeZone: tz,
    });

    expect(result.urgency).toBe("scheduled");
    expect(result.isOverdue).toBe(false);
    expect(result.label).toBe("Terjadwal");
  });

  it("converts local datetime input values without time-zone drift", () => {
    const localInput = "2026-12-01T23:59";
    const isoUtc = fromDateTimeLocalValue(localInput, tz);
    // 23:59 in UTC+7 must be 16:59Z on the same date
    expect(isoUtc).toBe("2026-12-01T16:59:00Z");

    const roundTrip = toDateTimeLocalValue(isoUtc, tz);
    expect(roundTrip).toBe("2026-12-01T23:59");
  });
});

