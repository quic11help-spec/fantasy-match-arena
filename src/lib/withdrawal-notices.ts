export type WithdrawalNotice = {
  id: string;
  transaction_id: string;
  title: string;
  body: string;
  amount: number;
  review_by: string | null;
  created_at: string;
  status: string;
};
export type WithdrawalTarget = {
  id: string;
  amount: number;
  status: string;
  created_at: string;
  username: string;
};

export function reviewRemaining(deadline: string | null, now: number, status = "pending") {
  if (!deadline || status !== "pending") return null;
  const end = Date.parse(deadline);
  if (!Number.isFinite(end)) return null;
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  if (!seconds) return "Review time reached";
  const hours = Math.floor(seconds / 3600);
  return `${String(hours).padStart(2, "0")}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function validateNotice(
  input: { transactionId: string; title: string; body: string; reviewBy: string | null },
  now = Date.now(),
) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.transactionId))
    throw new Error("Select a withdrawal");
  if (
    !input.title.trim() ||
    input.title.trim().length > 80 ||
    !input.body.trim() ||
    input.body.trim().length > 500
  )
    throw new Error("Enter a title and message");
  if (
    input.reviewBy &&
    (!Number.isFinite(Date.parse(input.reviewBy)) || Date.parse(input.reviewBy) <= now)
  )
    throw new Error("Review deadline must be in the future");
  return input;
}
