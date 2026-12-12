"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import { useId, useState, useTransition } from "react";
import { deleteItem, reorder, saveItem, type Result } from "@/app/admin/actions";
import { COLLECTIONS, fieldsFor, type CollectionName, type Field } from "@/lib/admin-fields";
import { photoUrl } from "@/lib/env";
import type { Staff } from "@/lib/types";
import { FieldInput, type BarberOption } from "./field-input";
import { Notice } from "./ui";

export type Row = { id: string; is_visible: boolean; [key: string]: unknown };

type Props = { name: CollectionName; role: Staff["role"]; rows: Row[]; barbers: BarberOption[] };

export function CollectionEditor({ name, role, rows, barbers }: Props) {
  const { noun } = COLLECTIONS[name];
  const fields = fieldsFor(name, role);
  const dndId = useId();
  const [order, setOrder] = useState<string[] | null>(null);
  const [editing, setEditing] = useState<string | null>(null); // row id, or "new"
  const [result, setResult] = useState<Result | null>(null);
  const [busy, start] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // `order` only exists while a new order is being saved.
  const items = order ? order.flatMap((id) => rows.find((r) => r.id === id) ?? []) : rows;

  const run = (work: () => Promise<Result>, close = false) =>
    start(async () => {
      const r = await work();
      start(() => {
        setResult(r);
        setOrder(null);
        if (r.ok && close) setEditing(null);
      });
    });

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const ids = items.map((r) => r.id);
    const next = arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
    setOrder(next);
    run(() => reorder(name, next));
  }

  const open = (id: string) => {
    setResult(null);
    setEditing(id);
  };

  // Photos are easy to recognize in the list, so they can be deleted from there.
  const quickDelete = name === "photos";

  const remove = (row: Row) => {
    const which = row.caption ? `the photo "${row.caption}"` : `this ${noun}`;
    const extra = name === "barbers" ? " Their hours, prices and login go too." : "";
    if (confirm(`Delete ${which}?${extra} This can't be undone.`)) {
      run(() => deleteItem(name, row.id), true);
    }
  };

  const form = (row?: Row) => (
    <ItemForm
      fields={fields}
      row={row}
      barbers={barbers}
      busy={busy}
      onCancel={() => setEditing(null)}
      onSave={(data) => run(() => saveItem(name, row?.id ?? null, data), true)}
      onDelete={row && !quickDelete ? () => remove(row) : undefined}
    />
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="btn bg-brick text-chalk hover:bg-brick-dark" onClick={() => open("new")}>
          Add a {noun}
        </button>
        <Notice result={result} />
      </div>

      {editing === "new" && <div className="bg-chalk p-5">{form()}</div>}
      {items.length === 0 && editing !== "new" && (
        <p className="py-8">Nothing here yet. Add the first {noun}.</p>
      )}

      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((r) => r.id)} strategy={verticalListSortingStrategy}>
          <ul className="grid gap-2">
            {items.map((row) => (
              <SortableRow
                key={row.id}
                row={row}
                fields={fields}
                barbers={barbers}
                disabled={busy || editing !== null}
                onEdit={() => open(row.id)}
                onDelete={quickDelete ? () => remove(row) : undefined}
              >
                {editing === row.id && form(row)}
              </SortableRow>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableRow(props: {
  row: Row;
  fields: Field[];
  barbers: BarberOption[];
  disabled: boolean;
  onEdit: () => void;
  onDelete?: () => void;
  children: React.ReactNode;
}) {
  const { row, fields } = props;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
    disabled: props.disabled,
  });
  const image = fields.find((f) => f.type === "photo");
  const path = image && (row[image.name] as string | null);
  const title = String(row.quote ?? row.name ?? row.question ?? (row.caption || row.style || "Photo"));
  const details = [
    typeof row.price_cents === "number" && `$${row.price_cents / 100}${row.price_is_from ? "+" : ""}`,
    row.author,
    props.barbers.find((b) => b.id === row.barber_id)?.name,
    row.is_featured && "Featured",
    !row.is_visible && "Hidden",
  ].filter(Boolean);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`min-w-0 bg-chalk ${isDragging ? "relative z-10 shadow-xl" : ""}`}
    >
      {props.children ? (
        <div className="p-5">{props.children}</div>
      ) : (
        <div className="flex items-center gap-3 pr-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Move ${title}`}
            className="flex min-h-16 w-12 shrink-0 cursor-grab touch-none items-center justify-center self-stretch text-ink-soft hover:bg-stone-dark"
          >
            <svg viewBox="0 0 12 20" className="h-5" fill="currentColor" aria-hidden="true">
              {[3, 10, 17].flatMap((y) => [2, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" />))}
            </svg>
          </button>
          {path && (
            <Image src={photoUrl(path)} alt="" width={72} height={72} className="my-2 size-18 shrink-0 object-cover" />
          )}
          <div className="min-w-0 flex-1 py-3">
            <p className="line-clamp-2 font-semibold break-words">{title}</p>
            {details.length > 0 && <p className="truncate text-sm text-ink-soft">{details.join(", ")}</p>}
          </div>
          <button
            type="button"
            onClick={props.onEdit}
            aria-label={`Edit ${title}`}
            className="btn min-h-12 bg-stone px-4 hover:bg-stone-dark"
          >
            Edit
          </button>
          {props.onDelete && (
            <button
              type="button"
              disabled={props.disabled}
              onClick={props.onDelete}
              aria-label={`Delete ${title}`}
              title="Delete"
              className="btn min-h-12 bg-stone px-3 text-brick-dark hover:bg-stone-dark"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
              </svg>
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function ItemForm(props: {
  fields: Field[];
  row?: Row;
  barbers: BarberOption[];
  busy: boolean;
  onSave: (data: FormData) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const busy = props.busy || uploading;
  return (
    <form
      className="grid grid-cols-1 gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        props.onSave(new FormData(e.currentTarget));
      }}
    >
      {props.fields.map((f) => (
        <FieldInput
          key={f.name}
          field={f}
          value={props.row ? props.row[f.name] : f.name === "is_visible" || null}
          barbers={props.barbers}
          onBusy={setUploading}
        />
      ))}
      <div className="flex flex-wrap gap-3">
        <button disabled={busy} className="btn bg-pine text-chalk hover:bg-pine-light">
          {busy ? "Working…" : "Save"}
        </button>
        <button type="button" disabled={busy} onClick={props.onCancel} className="btn bg-stone-dark">
          Cancel
        </button>
        {props.onDelete && (
          <button type="button" disabled={busy} onClick={props.onDelete} className="btn ml-auto text-brick-dark underline">
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
