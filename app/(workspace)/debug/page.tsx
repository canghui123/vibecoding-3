import { DebugWorkspace } from "@/features/debug-station/debug-workspace";
import { isOpsPageEnabled } from "@/lib/runtime/deployment-readiness";

export const dynamic = "force-dynamic";

export default function DebugPage() {
  return <DebugWorkspace showDiagnostics={isOpsPageEnabled()} />;
}
