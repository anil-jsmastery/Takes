"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cancelTake } from "@/app/actions";
import { Button } from "@/components/ui/button";

/** Cancels a queued take. Higgsfield refuses once it has started. */
export function CancelButton({ takeId }: { takeId: string }) {
  const [canceling, setCanceling] = useState(false);

  async function cancel() {
    setCanceling(true);
    const result = await cancelTake(takeId);
    setCanceling(false);
    if ("error" in result) toast.error(result.error);
    else toast.success("Cancel requested. The status will update in a moment.");
  }

  return (
    <Button variant="outline" size="xs" onClick={cancel} disabled={canceling}>
      Cancel
    </Button>
  );
}
