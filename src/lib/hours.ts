import type { Hours } from "./types";

export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
/** Monday first, the way shop hours are usually posted. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Keeps only well-formed, in-order, non-overlapping times. */
export function cleanHours(raw: unknown): Hours {
  const out: Hours = {};
  if (!raw || typeof raw !== "object") return out;
  for (const day of WEEK) {
    const spans = (raw as Record<string, unknown>)[day];
    if (!Array.isArray(spans)) continue;
    const good = spans
      .filter(
        (s): s is [string, string] =>
          Array.isArray(s) &&
          s.length === 2 &&
          s.every((t) => typeof t === "string" && TIME.test(t)) &&
          s[0] < s[1],
      )
      .sort((a, b) => a[0].localeCompare(b[0]))
      .filter((s, i, all) => i === 0 || s[0] >= all[i - 1][1])
      .slice(0, 3);
    if (good.length) out[day] = good;
  }
  return out;
}

function clock(t: string) {
  const [h, m] = t.split(":").map(Number);
  const hour = h % 12 || 12;
  return `${hour}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

/** Groups neighbouring days that share the same times: "Tue – Fri". */
export function hoursRows(hours: Hours) {
  const rows: { from: number; to: number; times: string[] }[] = [];
  for (const day of WEEK) {
    const times = (hours[day] ?? []).map(([a, b]) => `${clock(a)} – ${clock(b)}`);
    const last = rows.at(-1);
    if (last && last.times.join() === times.join()) last.to = day;
    else rows.push({ from: day, to: day, times });
  }
  return rows.map(({ from, to, times }) => ({
    days:
      from === to
        ? DAYS[from]
        : `${DAYS[from].slice(0, 3)} – ${DAYS[to].slice(0, 3)}`,
    times: times.length ? times : ["Closed"],
  }));
}
