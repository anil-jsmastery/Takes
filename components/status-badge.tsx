import { Badge } from "@/components/ui/badge";
import { STATUS_STYLES } from "@/lib/status";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STATUS_STYLES[status] ?? { label: status, className: "" };
  return <Badge className={cn("border-0", style.className, className)}>{style.label}</Badge>;
}
