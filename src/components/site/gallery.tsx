"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { photoUrl } from "@/lib/env";
import type { Photo } from "@/lib/types";
import { Choice } from "./choice";
import { useShowBarber } from "./show-barber";

type Props = { photos: Photo[]; barbers: { id: string; name: string }[] };

// Two full rows on a computer. Phones drop the last one to keep their rows even.
const FIRST = 7;

/**
 * Whether a click landed on the photo itself. The <img> fills the whole viewer
 * and the photo is fitted inside it, so the space around it counts as background.
 */
function isOnPicture({ target, clientX, clientY }: MouseEvent) {
  if (!(target instanceof HTMLImageElement) || !target.naturalWidth) return false;
  const box = target.getBoundingClientRect();
  const scale = Math.min(box.width / target.naturalWidth, box.height / target.naturalHeight);
  return (
    Math.abs(clientX - (box.left + box.width / 2)) <= (target.naturalWidth * scale) / 2 &&
    Math.abs(clientY - (box.top + box.height / 2)) <= (target.naturalHeight * scale) / 2
  );
}

export function Gallery({ photos, barbers }: Props) {
  const [barber, setBarber] = useState("");
  const [style, setStyle] = useState("");
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  // Where a button press is heading, so quick presses add up mid-scroll.
  const target = useRef<number | null>(null);

  const pickBarber = (id: string) => {
    setBarber(id);
    setStyle("");
    setAll(false);
  };
  useShowBarber("cuts", pickBarber);

  const theirs = photos.filter((p) => !barber || p.barber_id === barber);
  const styles = [...new Set(theirs.map((p) => p.style).filter(Boolean))];
  const matches = theirs.filter((p) => !style || p.style === style);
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

  const filters = (
    <div className="mb-6 flex flex-wrap gap-x-8 gap-y-3 empty:hidden">
      {barbers.length > 1 && (
        <Choice
          label="Barber"
          value={barber}
          onChange={pickBarber}
          options={[["", "All barbers"], ...barbers.map((b) => [b.id, b.name])]}
        />
      )}
      {styles.length > 1 && (
        <Choice
          label="Style"
          value={style}
          onChange={(s) => {
            setStyle(s);
            setAll(false);
          }}
          options={[["", "All styles"], ...styles.map((s) => [s, s])]}
        />
      )}
    </div>
  );

  if (!photos.length) {
    return (
      <>
        {filters}
        <EmptyWall barbers={barbers} barber={barber} />
      </>
    );
  }

  return (
    <>
      {filters}
      {matches.length === 0 && <p className="py-12 text-lg">The first photos are on the way.</p>}

      <div className="courses">
        {shown.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`group relative cursor-pointer overflow-hidden bg-stone-dark ${
              !all && i === FIRST - 1 ? "max-md:hidden" : ""
            }`}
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
            {/* The dark fade keeps the words readable on any photo. The alt text already says them aloud. */}
            {p.caption && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 bg-linear-to-t from-pine-deep/90 via-pine-deep/70 to-transparent px-3 pt-12 pb-3 text-left text-sm font-semibold text-chalk md:px-4 md:text-base"
              >
                <span className="line-clamp-2 break-words">{p.caption}</span>
              </span>
            )}
          </button>
        ))}
      </div>

      {!all && matches.length >= FIRST && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className={`btn mt-8 bg-pine text-chalk hover:bg-pine-light ${
            matches.length === FIRST ? "md:hidden" : ""
          }`}
        >
          Show all {matches.length} photos
        </button>
      )}

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        className="photo-viewer on-dark m-auto h-dvh max-h-none w-screen max-w-none overflow-hidden text-chalk md:h-[92dvh] md:w-[min(92vw,64rem)]"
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
            onClick={(e) => {
              if (!isOnPicture(e)) dialog.current?.close();
            }}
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
          <div className="flex flex-wrap items-center justify-between gap-3 bg-pine-deep p-4 md:rounded-md">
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

/** Stand-ins until the first photo is uploaded, shared out so the barber switch can be tried. */
function EmptyWall({ barbers, barber }: { barbers: Props["barbers"]; barber: string }) {
  return (
    <div className="courses">
      {IDEAS.map((idea, i) => {
        const owner = barbers[i % barbers.length];
        if (barber && owner?.id !== barber) return null;
        return (
          <div key={idea} className={`flex flex-col justify-end p-4 text-ink ${SHADES[(i * 3) % 4]}`}>
            <p className="text-sm">Photo to come</p>
            <p className="font-semibold">{idea}</p>
          </div>
        );
      })}
    </div>
  );
}
