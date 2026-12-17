const PATHS = {
  down: "M8 2.5v11M3.5 9 8 13.500 12.500 9",
  out: "M4.500 11.500 11.500 4.500M5.500 4.500h6v6",
};

/** Down for "further on this page", out for "opens somewhere else". */
export function Arrow({ to, size = 16 }: { to: keyof typeof PATHS; size?: number }) {
  return (
    <svg className="arrow" width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d={PATHS[to]} />
    </svg>
  );
}
