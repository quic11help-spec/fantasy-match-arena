import { expect, it } from "vitest";
import { portraitBounds, portraitPlacement } from "./portrait-fit";
it("retains every visible head, shoulder and detached shirt pixel", () => {
  const px = new Uint8ClampedArray(10 * 10 * 4);
  for (const [x,y] of [[5,1],[0,6],[9,7],[3,9]] as const) px[(y * 10 + x) * 4 + 3] = 1;
  expect(portraitBounds(px,10,10)).toEqual({x:0,y:1,width:10,height:9});
});
it("removes only empty padding around an off-centre portrait", () => {
  const px = new Uint8ClampedArray(120 * 118 * 4);
  for (let y=14;y<118;y++) for(let x=0;x<68;x++) px[(y*120+x)*4+3]=255;
  expect(portraitBounds(px,120,118)).toEqual({x:0,y:14,width:68,height:104});
});
it("fits tall and wide subjects without cutting or stretching them", () => {
  for(const [w,h] of [[68,104],[200,80],[80,200]] as const) {
    const p=portraitPlacement(w,h);
    expect(p.x).toBeGreaterThanOrEqual(6-1e-9);
    expect(p.y).toBeGreaterThanOrEqual(6-1e-9);
    expect(p.x+p.width).toBeLessThanOrEqual(234+1e-9);
    expect(p.y+p.height).toBeCloseTo(240);
    expect(p.width/p.height).toBeCloseTo(w/h);
  }
});
it('centers every portrait horizontally inside its unchanged frame', () => {
  for (const [width,height] of [[80,120],[140,90],[40,200]]) {
    const p=portraitPlacement(width ?? 1,height ?? 1);
    expect(p.x+p.width/2).toBeCloseTo(120);
  }
});
it('keeps the shirt flush with the name chip so no gap line shows', () => {
  for (const [width,height] of [[86,101],[101,122],[200,80]]) {
    const p=portraitPlacement(width ?? 1,height ?? 1);
    expect(p.y+p.height).toBeCloseTo(240);
  }
});
