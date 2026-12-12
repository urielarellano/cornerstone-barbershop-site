"use client";

import { useState, useTransition } from "react";
import { saveHours, type Result } from "@/app/admin/actions";
import { DAYS, WEEK } from "@/lib/hours";
import type { Hours } from "@/lib/types";
import { inputClass, Notice } from "./ui";

export function HoursEditor(props: { barberId: string; name: string; initial: Hours }) {
  const [hours, setHours] = useState(props.initial);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, start] = useTransition();

  const setDay = (day: number, spans: [string, string][]) => {
    setResult(null);
    setHours((h) => ({ ...h, [day]: spans }));
  };

  return (
    <section className="bg-chalk p-5">
      <h2 className="text-xl font-semibold">{props.name}</h2>
      <div className="my-4">
        {WEEK.map((day) => {
          const spans = hours[day] ?? [];
          return (
            <div key={day} className={`grid gap-3 border-t border-stone-dark py-3 sm:grid-cols-[10rem_1fr] ${spans.length ? "" : "grid-cols-[10rem_1fr]"}`}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 self-start font-semibold">
                <input
                  type="checkbox"
                  className="size-6 accent-pine"
                  checked={spans.length > 0}
                  onChange={(e) => setDay(day, e.target.checked ? [["09:00", "17:00"]] : [])}
                />
                {DAYS[day]}
              </label>
              <div className="grid gap-2">
                {spans.length === 0 && <p className="flex min-h-11 items-center text-ink-soft">Closed</p>}
                {spans.map((span, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {[0, 1].map((end) => (
                      <input
                        key={end}
                        type="time"
                        aria-label={`${DAYS[day]} ${end ? "closes" : "opens"}`}
                        className={`${inputClass} min-w-0`}
                        value={span[end]}
                        onChange={(e) =>
                          setDay(
                            day,
                            spans.map((s, j) =>
                              j !== i ? s : end ? [s[0], e.target.value] : [e.target.value, s[1]],
                            ),
                          )
                        }
                      />
                    ))}
                    {spans.length > 1 && (
                      <button
                        type="button"
                        className="min-h-11 cursor-pointer px-2 underline"
                        onClick={() => setDay(day, spans.filter((_, j) => j !== i))}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                {spans.length > 0 && spans.length < 3 && (
                  <button
                    type="button"
                    className="cursor-pointer justify-self-start py-2 text-sm underline"
                    onClick={() => setDay(day, [...spans, ["", ""]])}
                  >
                    Split this day around a break
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={busy}
          className="btn bg-pine text-chalk hover:bg-pine-light"
          onClick={() =>
            start(async () => {
              const r = await saveHours(props.barberId, hours);
              start(() => setResult(r));
            })
          }
        >
          {busy ? "Working…" : "Save hours"}
        </button>
        <Notice result={result} />
      </div>
    </section>
  );
}
