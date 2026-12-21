import { NextResponse, type NextRequest } from "next/server";
import { AB_COOKIE, AB_COOKIE_MAX_AGE, isVariant, pickVariant } from "@/lib/ab";

/**
 * A/B test on the hero headline (Next 16 "proxy", formerly middleware).
 *
 * `/` is rewritten to the prerendered /a or /b, so both variants stay fully static and
 * there is no client-side swap or flicker; the address bar keeps showing `/`.
 * - `?v=a` / `?v=b` forces a variant (QA) and stores it like an assignment.
 * - Otherwise the `ql_variant` cookie wins; new visitors get a 50/50 random pick.
 * - Direct hits on /a or /b go to `/?v=…`, so there is one public URL.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();

  if (url.pathname !== "/") {
    url.searchParams.set("v", url.pathname.slice(1));
    url.pathname = "/";
    return NextResponse.redirect(url, 307);
  }

  const forced = url.searchParams.get("v");
  const stored = request.cookies.get(AB_COOKIE)?.value;
  const variant = isVariant(forced) ? forced : isVariant(stored) ? stored : pickVariant();

  url.pathname = `/${variant}`;
  const response = NextResponse.rewrite(url);
  // The HTML under `/` depends on the cookie, so no shared cache may store it.
  response.headers.set("Cache-Control", "private, no-cache");
  if (stored !== variant) {
    response.cookies.set(AB_COOKIE, variant, {
      maxAge: AB_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
      httpOnly: true, // the page gets its variant from the HTML; no script needs the cookie
      secure: request.nextUrl.protocol === "https:",
    });
  }
  return response;
}

export const config = {
  matcher: ["/", "/a", "/b"],
};
