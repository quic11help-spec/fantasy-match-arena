import { Button } from "@/components/ui/button";

export function ProfileNotice({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-night-sub"
    >
      <span>Could not refresh your account.</span>
      <Button variant="ghost" onClick={retry}>
        Retry
      </Button>
    </div>
  );
}
