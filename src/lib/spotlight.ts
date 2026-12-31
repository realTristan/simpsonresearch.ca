import type { PointerEvent } from "react";

/** Tells every card in the list where the mouse is, so the light crosses the gaps. */
export function followPointer({
  currentTarget,
  clientX,
  clientY,
}: PointerEvent) {
  for (const card of currentTarget.querySelectorAll<HTMLElement>(
    ".spotlight",
  )) {
    const { left, top } = card.getBoundingClientRect();

    card.style.setProperty("--light-x", `${clientX - left}px`);
    card.style.setProperty("--light-y", `${clientY - top}px`);
  }
}
