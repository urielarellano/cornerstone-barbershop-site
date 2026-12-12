"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { photoUrl } from "@/lib/env";
import type { Photo } from "@/lib/types";

type Props = { photos: Photo[]; barbers: { id: string; name: string }[] };

const FIRST = 14;

export function Gallery({ photos, barbers }: Props) {
  const [barber, setBarber] = useState("");
  const [style, setStyle] = useState("");
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  // Where a button press is heading, so quick presses add up mid-scroll.
  const target = useRef<number | null>(null);

  if (!photos.length) return <EmptyWall />;

  const styles = [...new Set(photos.map((p) => p.style).filter(Boolean))];
  const people = barbers.filter((b) => photos.some((p) => p.barber_id === b.id));
  const matches = photos.filter(
    (p) => (!barber || p.barber_id === barber) && (!style || p.style === style),
  );
  const shown = all ? matches : matches.slice(0, FIRST);
  const current = matches[open];
  const describe = (p: Photo) => {
    const name = barbers.find((b) => b.id === p.barber_id)?.name;
    return (p.caption || p.style || "Haircut") + (name ? `, by ${name}` : "");
  };
  const goTo = (i: number, behavior: ScrollBehavior) =>
    track.current?.scrollTo({ left: i * track.current.clientWidth, behavior });
  const step = (by: number) => {
    const next = Math.min(Math.max((target.current ?? open) + by, 0), matches.length - 1);
    target.current = next;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    goTo(next, still ? "instant" : "smooth");
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-x-8 gap-y-3">
        {people.length > 1 && (
          <Filter
            label="Barber"
            value={barber}
            onChange={setBarber}
            options={people.map((b) => [b.id, b.name.split(" ")[0]])}
          />
        )}
        {styles.length > 1 && (
          <Filter
            label="Style"
            value={style}
            onChange={setStyle}
            options={styles.map((s) => [s, s])}
          />
        )}
      </div>

      {matches.length === 0 && (
        <p className="py-12 text-lg">No photos match both filters yet. Try another style.</p>
      )}

      <div className="courses">
        {shown.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className="group relative cursor-pointer overflow-hidden bg-stone-dark"
            onClick={() => {
              setOpen(i);
              target.current = null;
              dialog.current?.showModal();
              goTo(i, "instant");
            }}
          >
            <Image
              src={photoUrl(p.image_path)}
              alt={describe(p)}
              fill
              sizes="(min-width: 48rem) 34vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </button>
        ))}
      </div>

      {shown.length < matches.length && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="btn mt-8 bg-pine text-chalk hover:bg-pine-light"
        >
          Show all {matches.length} photos
        </button>
      )}

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        className="on-dark m-auto h-dvh max-h-none w-screen max-w-none overflow-hidden bg-pine-deep text-chalk backdrop:bg-ink/80 md:h-[92dvh] md:w-[min(92vw,64rem)] md:rounded-md"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <div className="flex h-full flex-col">
          <div
            ref={track}
            className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]"
            onScroll={(e) => {
              const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
              setOpen(i);
              if (i === target.current) target.current = null;
            }}
            onPointerDown={() => (target.current = null)}
            onWheel={() => (target.current = null)}
          >
            {matches.map((p) => (
              <div key={p.id} className="relative h-full w-full shrink-0 snap-center snap-always">
                <Image
                  src={photoUrl(p.image_path)}
                  alt={describe(p)}
                  fill
                  sizes="(min-width: 64rem) 64rem, 100vw"
                  className="object-contain"
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <p aria-live="polite">
              {current && describe(current)}
              <span className="block text-sm text-stone">
                {open + 1} of {matches.length}
              </span>
            </p>
            <div className="flex gap-2">
              <button type="button" disabled={open === 0} onClick={() => step(-1)} className="btn bg-pine-light px-4">
                Previous
              </button>
              <button type="button" disabled={open >= matches.length - 1} onClick={() => step(1)} className="btn bg-pine-light px-4">
                Next
              </button>
              <button type="button" onClick={() => dialog.current?.close()} className="btn bg-chalk px-4 text-ink">
                Close
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Filter(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[][];
}) {
  return (
    <div role="group" aria-label={props.label} className="flex flex-wrap gap-1.5">
      {[["", `Every ${props.label.toLowerCase()}`], ...props.options].map(([value, text]) => (
        <button
          key={value}
          type="button"
          aria-pressed={props.value === value}
          onClick={() => props.onChange(value)}
          className="min-h-11 cursor-pointer rounded-[3px] bg-stone-dark px-4 font-medium hover:bg-chalk aria-pressed:bg-pine aria-pressed:text-chalk"
        >
          {text}
        </button>
      ))}
    </div>
  );
}

const IDEAS = [
  "Mid fade, side view",
  "Textured top, front",
  "Beard line-up",
  "Kids cut",
  "Taper, back view",
  "Skin fade, close-up",
  "Long hair, scissors",
];
const SHADES = ["bg-[#bcc5be]", "bg-[#c9cfc9]", "bg-[#b1bcb4]", "bg-[#c2cac3]"];

function EmptyWall() {
  return (
    <div className="courses">
      {IDEAS.map((idea, i) => (
        <div key={idea} className={`flex flex-col justify-end p-4 text-ink ${SHADES[(i * 3) % 4]}`}>
          <p className="text-sm">Photo to come</p>
          <p className="font-semibold">{idea}</p>
        </div>
      ))}
    </div>
  );
}
