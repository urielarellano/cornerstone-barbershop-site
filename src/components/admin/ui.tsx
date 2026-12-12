"use client";

import { startTransition, useActionState, useId, type ComponentProps, type ReactNode } from "react";
import type { Result } from "@/app/admin/actions";

export const inputClass =
  "block w-full min-h-12 rounded-[3px] border border-ink-soft/50 bg-white px-3 py-2 text-base";

export function Label(props: { label: string; help?: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={props.htmlFor} className="mb-1.5 block font-semibold">{props.label}</label>
      {props.children}
      {props.help && <p className="mt-1.5 text-sm text-ink-soft">{props.help}</p>}
    </div>
  );
}

export function Input({ label, help, ...rest }: { label: string; help?: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <Label label={label} help={help} htmlFor={id}>
      <input id={id} className={inputClass} {...rest} />
    </Label>
  );
}

export function Notice({ result }: { result: Result | null }) {
  return (
    <p role="status" className={`font-medium empty:hidden ${result?.ok ? "text-pine" : "text-brick-dark"}`}>
      {result?.message}
    </p>
  );
}

export function ActionForm(props: {
  action: (prev: Result | null, form: FormData) => Promise<Result>;
  submit: string;
  children: ReactNode;
}) {
  const [result, run, busy] = useActionState(props.action, null);
  return (
    <form
      method="post"
      className="grid gap-5"
      onSubmit={(e) => {
        // Submitting this way keeps what was typed if the save is refused.
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        startTransition(() => run(form));
      }}
    >
      {props.children}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={busy} className="btn bg-pine text-chalk hover:bg-pine-light">
          {busy ? "Working…" : props.submit}
        </button>
        <Notice result={result} />
      </div>
    </form>
  );
}
