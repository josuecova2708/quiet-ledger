import type { Variant } from "@/content";

/**
 * Inline script (no React/JS bundle) that runs during HTML parsing, before GTM loads:
 * pushes { variant } so every GTM tag, including page views, can read it.
 * - With `variant` (landing page): that variant is stored for the session.
 * - Without (thank-you, legal pages): the variant stored earlier in the session is reused.
 */
export function DataLayerInit({ variant }: { variant?: Variant }) {
  const pick = variant
    ? `var v=${JSON.stringify(variant)};try{sessionStorage.setItem("ql_variant",v)}catch(e){}`
    : `var v="a";try{v=sessionStorage.getItem("ql_variant")==="b"?"b":"a"}catch(e){}`;
  const js = `(function(){${pick}window.qlVariant=v;window.dataLayer=window.dataLayer||[];window.dataLayer.push({variant:v});})();`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
