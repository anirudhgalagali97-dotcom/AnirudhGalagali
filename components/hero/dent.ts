/**
 * The mark the card leaves on the scene behind it: where it lies, how firmly, and the wave of its landing. The
 * card's stage (card-stage.ts) writes it every frame; the scene (opening.tsx) reads it. Plain numbers, no React.
 */
export const dent = {
  x: 0, // centre of the card's resting place, CSS pixels in the viewport
  y: 0,
  w: 1, // the card's width, CSS pixels
  tilt: 0, // radians, counter-clockwise
  press: 0, // the card-shaped hole itself: 0 flat, 1 pressed in
  sag: 0, // how far the wall around it is dragged in
  wave: 0, // the shock running outward through the wall, 0 → 1
  /** Set by the scene when it isn't animating (reduced motion), so it can repaint on change. */
  changed: null as (() => void) | null,
};

export function liftDent() {
  if (!dent.press && !dent.sag) return;
  dent.press = dent.sag = dent.wave = 0;
  dent.changed?.();
}
