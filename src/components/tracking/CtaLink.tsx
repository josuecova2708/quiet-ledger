"use client";

import type { AnchorHTMLAttributes } from "react";
import { track, type CtaLocation } from "@/lib/tracking";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { location: CtaLocation };

/** Plain anchor that reports cta_click {location}. */
export function CtaLink({ location, onClick, ...rest }: Props) {
  return (
    <a
      {...rest}
      onClick={(event) => {
        track("cta_click", { location });
        onClick?.(event);
      }}
    />
  );
}
