import type { MouseEvent } from "react";

/** Original-app behaviour: tapping anywhere on an input box focuses its field, except on its own buttons. */
export function focusBoxInput(e: MouseEvent<HTMLElement>) {
  const t = e.target as HTMLElement;
  if (t.closest("button, input, a")) return;
  const input = e.currentTarget.querySelector<HTMLInputElement>("input:not([type=range]):not([disabled])");
  if (!input) return;
  input.focus();
  input.select();
}
