import type { TimeRange } from "@/lib/types";

export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function toTimeString(minutes: number): string {
  const h = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  return toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime);
}

/** Subtracts a list of busy ranges from a list of open ranges, returning the remaining free ranges. */
export function subtractRanges(open: TimeRange[], busy: TimeRange[]): TimeRange[] {
  let free = open.map((r) => ({ ...r }));
  for (const b of busy) {
    const next: TimeRange[] = [];
    for (const f of free) {
      const fs = toMinutes(f.startTime);
      const fe = toMinutes(f.endTime);
      const bs = toMinutes(b.startTime);
      const be = toMinutes(b.endTime);
      if (be <= fs || bs >= fe) {
        // no overlap
        next.push(f);
        continue;
      }
      if (bs > fs) {
        next.push({ startTime: f.startTime, endTime: toTimeString(bs) });
      }
      if (be < fe) {
        next.push({ startTime: toTimeString(be), endTime: f.endTime });
      }
    }
    free = next;
  }
  return free.filter((r) => toMinutes(r.endTime) > toMinutes(r.startTime));
}

/** Merges overlapping/adjacent ranges into the smallest equivalent set, sorted by start time. */
export function mergeRanges(ranges: TimeRange[]): TimeRange[] {
  const sorted = [...ranges].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
  const merged: TimeRange[] = [];
  for (const r of sorted) {
    const last = merged[merged.length - 1];
    if (last && toMinutes(r.startTime) <= toMinutes(last.endTime)) {
      last.endTime = toTimeString(Math.max(toMinutes(last.endTime), toMinutes(r.endTime)));
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

/** Generates candidate start times within free ranges that fit the given duration, stepped every `stepMinutes`. */
export function generateStartTimes(
  freeRanges: TimeRange[],
  durationMinutes: number,
  stepMinutes = 15
): string[] {
  const starts: string[] = [];
  for (const range of freeRanges) {
    const rangeStart = toMinutes(range.startTime);
    const rangeEnd = toMinutes(range.endTime);
    for (let t = rangeStart; t + durationMinutes <= rangeEnd; t += stepMinutes) {
      starts.push(toTimeString(t));
    }
  }
  return starts;
}
