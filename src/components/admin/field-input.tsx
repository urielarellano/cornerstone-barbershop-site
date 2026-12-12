"use client";

import { useId } from "react";
import type { Field } from "@/lib/admin-fields";
import { PhotoInput } from "./photo-input";
import { inputClass, Label } from "./ui";

export type BarberOption = { id: string; name: string };

export function FieldInput(props: {
  field: Field;
  value: unknown;
  barbers?: BarberOption[];
  onBusy?: (busy: boolean) => void;
}) {
  const id = useId();
  const { field: f, value } = props;
  const text = value == null ? "" : String(value);
  const common = { id, name: f.name, required: f.required, className: inputClass };

  if (f.type === "photo") {
    return (
      <PhotoInput name={f.name} label={f.label} help={f.help} value={text} required={f.required} onBusy={props.onBusy} />
    );
  }
  if (f.type === "checkbox") {
    return (
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
        <input type="checkbox" name={f.name} defaultChecked={Boolean(value)} className="size-6 accent-pine" />
        {f.label}
      </label>
    );
  }
  return (
    <Label label={f.label} help={f.help} htmlFor={id}>
      {f.type === "textarea" ? (
        <textarea {...common} rows={4} defaultValue={text} />
      ) : f.type === "barber" ? (
        <select {...common} defaultValue={text}>
          <option value="">{f.emptyLabel ?? "Not set"}</option>
          {props.barbers?.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          type={f.type === "url" ? "url" : "text"}
          inputMode={f.type === "price" ? "decimal" : f.type === "minutes" ? "numeric" : undefined}
          list={f.suggestions ? `${id}-list` : undefined}
          defaultValue={f.type === "price" && text ? String(Number(text) / 100) : text}
        />
      )}
      {f.suggestions && (
        <datalist id={`${id}-list`}>
          {f.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </Label>
  );
}
