import { expect, it } from "vitest";
import { removePhotoBackground } from "./photo-background";
it("removes studio background without erasing a matching pale face", () => {
  const px = new Uint8ClampedArray(100 * 100 * 4).fill(255);
  removePhotoBackground(px, 100, 100);
  expect(px[3]).toBe(0);
  expect(px[(30 * 100 + 50) * 4 + 3]).toBe(255);
});
it("preserves skin touching the side instead of treating it as a backdrop seed", () => {
  const px = new Uint8ClampedArray(100 * 100 * 4).fill(255);
  for (let y = 20; y < 60; y++) for (let x = 0; x < 70; x++) px.set([185, 130, 95, 255], (y * 100 + x) * 4);
  removePhotoBackground(px, 100, 100);
  expect(px[(30 * 100) * 4 + 3]).toBe(255);
  expect(px[(30 * 100 + 50) * 4 + 3]).toBe(255);
  expect(px[3]).toBe(0);
});
it("preserves pale shoulders and shirt matching the backdrop", () => {
  const px = new Uint8ClampedArray(100 * 100 * 4).fill(255);
  removePhotoBackground(px,100,100);
  expect(px[(70*100+10)*4+3]).toBe(255);
  expect(px[(99*100+90)*4+3]).toBe(255);
  expect(px[(2*100+50)*4+3]).toBe(255);
});
it("keeps a small detached shirt component instead of deleting it as a fleck", () => {
  const px = new Uint8ClampedArray(100 * 100 * 4).fill(255);
  px.set([180,0,0,255],(65*100+5)*4);
  removePhotoBackground(px,100,100);
  expect(px[(65*100+5)*4+3]).toBe(255);
});