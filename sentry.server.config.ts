import * as Sentry from "@sentry/nextjs";

import { getSentryDsn, sanitizeSentryEvent } from "@/lib/monitoring/sentry";

const dsn = getSentryDsn();

Sentry.init({
  dsn: dsn ?? undefined,
  enabled: Boolean(dsn),
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeSend(event, hint) {
    return sanitizeSentryEvent(event, hint);
  }
});
