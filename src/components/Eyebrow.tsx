import type { ReactNode } from "react";

const eyebrow = "m-0 font-mono text-xs leading-[normal] font-normal tracking-[2px] text-muted";

/** Section label such as "01 / THE PROBLEM". Pass `as="h2"` where it is the section's only heading. */
export function Eyebrow({ children, as: Tag = "p" }: { children: ReactNode; as?: "p" | "h2" }) {
  return <Tag className={eyebrow}>{children}</Tag>;
}
