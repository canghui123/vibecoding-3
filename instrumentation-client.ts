import * as Sentry from "@sentry/nextjs";

import { getPublicSentryDsn, sanitizeSentryEvent } from "@/lib/monitoring/sentry";

const dsn = getPublicSentryDsn();

Sentry.init({
  dsn: dsn ?? undefined,
  enabled: Boolean(dsn),
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeSend(event, hint) {
    return sanitizeSentryEvent(event, hint);
  }
});
