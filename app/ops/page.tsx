import { notFound } from "next/navigation";

import { OpsPage } from "@/features/ops/ops-page";
import { getDeploymentReadinessReport, isOpsPageEnabled } from "@/lib/runtime/deployment-readiness";

export const dynamic = "force-dynamic";

export default function InternalOpsPage() {
  if (!isOpsPageEnabled()) {
    notFound();
  }

  return <OpsPage report={getDeploymentReadinessReport()} />;
}
