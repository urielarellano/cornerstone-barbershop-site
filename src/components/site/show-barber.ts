import { useEffect, useEffectEvent } from "react";

type Section = "cuts" | "services";

/** Switches the gallery or the price list to one barber, from anywhere on the page. */
export function showBarber(section: Section, barberId: string) {
  window.dispatchEvent(new CustomEvent(`show-barber-${section}`, { detail: barberId }));
}

export function useShowBarber(section: Section, show: (barberId: string) => void) {
  const onShow = useEffectEvent((e: Event) => show((e as CustomEvent<string>).detail));
  useEffect(() => {
    const listener = (e: Event) => onShow(e);
    window.addEventListener(`show-barber-${section}`, listener);
    return () => window.removeEventListener(`show-barber-${section}`, listener);
  }, [section]);
}
