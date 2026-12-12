"use client";

import Image from "next/image";
import { useRef } from "react";
import { photoUrl } from "@/lib/env";
import { CornerMark } from "./corner-mark";
import { showBarber } from "./show-barber";

export type Bookable = {
  id: string;
  name: string;
  booking_url: string | null;
  photo_path?: string | null;
  /** Whether there is anything of theirs to see in those sections. */
  hasPrices?: boolean;
  hasCuts?: boolean;
};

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

  const seeLink = (b: Bookable, section: "services" | "cuts", label: string) => (
    <a
      href={`#${section}`}
      aria-label={`${label}, ${b.name}`}
      onClick={() => {
        showBarber(section, b.id);
        dialog.current?.close();
      }}
      className="py-2.5 underline underline-offset-4"
    >
      {label}
    </a>
  );
  // One portrait is enough to make room for them. Small and beside the name on a
  // phone, so everyone fits on screen. Large and side by side on a computer.
  const portraits = withLink.some((b) => b.photo_path);

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label="Pick your barber"
        className={`on-dark m-auto w-[min(26rem,calc(100vw-2.5rem))] rounded-md bg-pine-mid text-chalk backdrop:bg-ink/80 ${
          portraits ? "md:w-[41.5rem]" : ""
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="p-6">
          <div className="mb-8 flex items-center justify-between gap-4 md:mb-6">
            <p className="sign text-4xl">Pick your barber</p>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="-my-2 -mr-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-stone/55 hover:text-chalk"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className={`grid gap-7 ${portraits ? "md:grid-cols-2 md:gap-x-12" : ""}`}>
            {withLink.map((b) => (
              <div key={b.id} className={portraits ? "flex items-start gap-4 md:flex-col md:items-stretch" : ""}>
                {portraits && (
                  <div className="relative flex size-22 shrink-0 items-center justify-center md:aspect-square md:size-auto overflow-hidden rounded-[3px] bg-pine">
                    {b.photo_path ? (
                      <Image src={photoUrl(b.photo_path)} alt="" fill sizes="(min-width: 48rem) 18rem, 88px" className="object-cover" />
                    ) : (
                      <CornerMark className="w-10 text-stone md:w-24" />
                    )}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <a
                    href={b.booking_url!}
                    {...newTab}
                    onClick={() => dialog.current?.close()}
                    className="btn w-full bg-brick text-lg hover:bg-brick-dark"
                  >
                    {b.name}
                  </a>
                  <div className={`mt-1 flex gap-6 ${portraits ? "md:justify-center" : "justify-center"}`}>
                    {b.hasPrices && seeLink(b, "services", "See prices")}
                    {b.hasCuts && seeLink(b, "cuts", "See cuts")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
