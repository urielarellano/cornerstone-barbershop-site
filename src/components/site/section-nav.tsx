"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Header links: a row on wide screens, a Menu button on phones.
 * `children` (the booking button) sits between them, so Menu is in the corner.
 * The link for the section being read stays underlined.
 */
type Props = { links: { id: string; label: string }[]; children: ReactNode };

export function SectionNav({ links, children }: Props) {
  const [current, setCurrent] = useState("");
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Watches a thin line 30% down the screen: whichever section crosses it is current.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) setCurrent(target.id);
          else setCurrent((id) => (id === target.id ? "" : id));
        }
      },
      { rootMargin: "-30% 0px -70% 0px" },
    );
    for (const { id } of links) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [links]);

  const items = (className: string) =>
    links.map(({ id, label }) => (
      <a
        key={id}
        href={`#${id}`}
        aria-current={current === id ? "location" : undefined}
        onClick={() => menu.current?.hidePopover()}
        className={`decoration-2 underline-offset-8 hover:underline aria-[current]:underline ${className}`}
      >
        {label}
      </a>
    ));

  return (
    <>
      <div className="flex gap-7 max-md:hidden">{items("py-2 font-medium")}</div>
      {children}
      <button
        type="button"
        popoverTarget="menu"
        className="-mr-2 min-h-11 cursor-pointer px-2 font-medium md:hidden"
      >
        Menu
      </button>
      {/* The browser handles Escape and tapping outside to close. */}
      <div
        ref={menu}
        id="menu"
        popover="auto"
        className="on-dark inset-x-0 top-16 bottom-auto m-0 w-full max-w-none border-t border-pine-light bg-pine px-5 py-3 text-chalk shadow-xl md:hidden"
      >
        {items("block py-3 text-xl font-semibold")}
      </div>
    </>
  );
}
