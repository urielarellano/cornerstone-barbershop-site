"use client";

import { useRef } from "react";

export type Bookable = { name: string; booking_url: string | null };

type Props = { barbers: Bookable[]; shopUrl: string; className: string; children: string };

/**
 * Goes straight to the shop's Booksy page, unless barbers have separate pages.
 * Then it asks which barber first.
 */
export function BookButton({ barbers, shopUrl, className, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const newTab = { target: "_blank", rel: "noopener noreferrer" };
  const withLink = barbers.filter((b) => b.booking_url);

  if (new Set(withLink.map((b) => b.booking_url)).size < 2) {
    return (
      <a href={shopUrl} {...newTab} className={className}>
        {children}
      </a>
    );
  }

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label="Pick your barber"
        className="on-dark m-auto w-[min(26rem,calc(100vw-2.5rem))] rounded-md bg-pine-deep text-chalk backdrop:bg-ink/80"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="grid gap-3 p-6">
          <p className="sign mb-2 text-4xl">Pick your barber</p>
          {withLink.map((b) => (
            <a
              key={b.name}
              href={b.booking_url!}
              {...newTab}
              onClick={() => dialog.current?.close()}
              className="btn bg-brick text-lg hover:bg-brick-dark"
            >
              {b.name}
            </a>
          ))}
          <button type="button" onClick={() => dialog.current?.close()} className="btn hover:bg-pine-light">
            Cancel
          </button>
        </div>
      </dialog>
    </>
  );
}
