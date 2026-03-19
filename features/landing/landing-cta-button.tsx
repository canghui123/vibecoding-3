"use client";

import type { ComponentProps, ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { analyticsEvents } from "@/lib/analytics/events";
import { captureBrowserEvent } from "@/lib/analytics/posthog";

type LandingCtaButtonProps = {
  href: Route;
  placement: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  children: ReactNode;
};

export function LandingCtaButton({
  href,
  placement,
  variant = "default",
  size = "lg",
  className,
  children
}: LandingCtaButtonProps) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link
        href={href}
        onClick={() => {
          captureBrowserEvent(analyticsEvents.clickPrimaryCta, {
            placement,
            destination: href
          });
        }}
      >
        {children}
      </Link>
    </Button>
  );
}
