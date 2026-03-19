import { Badge } from "@/components/ui/badge";
import type { DebugSeverity } from "@/types/debug";

const labelMap: Record<DebugSeverity, string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险",
  critical: "紧急"
};

const variantMap: Record<DebugSeverity, "default" | "info" | "warning" | "danger"> = {
  low: "default",
  medium: "info",
  high: "warning",
  critical: "danger"
};

export function SeverityBadge({ severity }: { severity: DebugSeverity }) {
  return <Badge variant={variantMap[severity]}>{labelMap[severity]}</Badge>;
}
