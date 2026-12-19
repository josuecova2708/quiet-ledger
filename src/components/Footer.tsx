import Link from "next/link";
import { footer } from "@/content";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1344px] flex-wrap justify-between gap-4 p-8 font-mono text-xs leading-[1.7] text-faint">
        <p className="m-0">{footer.disclaimer}</p>
        <p className="m-0">
          {footer.credit}
          {footer.links.map((link) => (
            <span key={link.href}>
              {" · "}
              {/* Negative margin keeps the line box while giving a 44px-tall tap target. */}
              <Link href={link.href} className="-my-3.5 inline-block py-3.5 text-faint no-underline hover:text-accent">
                {link.label}
              </Link>
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
