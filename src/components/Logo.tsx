export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="28" height="28" fill="none" stroke="#EDEBE6" strokeWidth="2" />
      <rect x="7" y="7" width="6" height="6" fill="#EDEBE6" />
      <rect x="17" y="7" width="6" height="6" fill="#EDEBE6" />
      <rect x="7" y="17" width="6" height="6" fill="#EDEBE6" />
      <rect x="17" y="17" width="6" height="6" fill="#F2B544" />
    </svg>
  );
}
