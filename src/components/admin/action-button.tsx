"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/app/admin/actions";
import { Notice } from "./ui";

export function ActionButton(props: { action: () => Promise<Result>; label: string; confirm?: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const [busy, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        disabled={busy}
        className="btn bg-stone-dark"
        onClick={() => {
          if (props.confirm && !confirm(props.confirm)) return;
          start(async () => {
            const r = await props.action();
            start(() => setResult(r));
          });
        }}
      >
        {busy ? "Working…" : props.label}
      </button>
      <Notice result={result} />
    </div>
  );
}
