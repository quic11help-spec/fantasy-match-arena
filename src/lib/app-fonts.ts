/** Load both original page families before first paint; navigation then reuses them. */
export async function loadAppFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.allSettled([
    ...[400, 500, 600, 700].map(weight => document.fonts.load(`${weight} 16px Montserrat`)),
    ...[500, 600, 700].map(weight => document.fonts.load(`${weight} 16px "Come Native Montserrat"`)),
    ...[400, 700].map(weight => document.fonts.load(`${weight} 16px "Come Aviator Inter"`)),
    ...[400, 500, 600, 700, 900].map(weight => document.fonts.load(`${weight} 16px Heebo`)),
    document.fonts.load('500 16px "Match Cadillac Medium"'),
    document.fonts.load('600 16px "Match Cadillac SemiBold"'),
    document.fonts.load('400 16px "Prediction Cadillac Regular"'),
    document.fonts.load('italic 400 16px Montserrat'),
  ]);
}