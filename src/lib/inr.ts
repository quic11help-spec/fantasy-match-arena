/** Indian-format rupees: 5000000 -> ₹50,00,000 */
export function formatINR(n: number) {
  return "₹" + (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
