import { z } from "zod";

export const emptyBank = { name: "", account: "", ifsc: "" };
export const bankFieldsSchema = z.object({
  name: z.string().trim().max(60),
  account: z.string().trim().regex(/^\d{0,30}$/),
  ifsc: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{0,11}$/),
});
export const completeBankSchema = bankFieldsSchema.refine(b => Boolean(b.name && b.account && b.ifsc), "Enter all bank details");
export function bankForm(value: unknown) {
  const result = bankFieldsSchema.safeParse(value);
  return result.success ? result.data : { ...emptyBank };
}
/** A loaded server record, even empty or partial, always supersedes old device/history details. */
export function authoritativeBank(value: unknown, loaded: boolean, local: unknown) {
  return bankForm(loaded ? value : local);
}