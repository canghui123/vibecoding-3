import { PrdWorkspace } from "@/features/prd-translator/prd-workspace";
import { isOpsPageEnabled } from "@/lib/runtime/deployment-readiness";

export const dynamic = "force-dynamic";

export default function PrdPage() {
  return <PrdWorkspace showDiagnostics={isOpsPageEnabled()} />;
}
