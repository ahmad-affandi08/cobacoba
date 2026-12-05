// Inline SVG illustrations drawn with the app's own tokens (ink, stabilo, card),
// so they follow light and dark mode. All are decorative: aria-hidden.

interface IllustrationProps {
  className?: string;
}

/** Login: an exercise book listing this week's tasks, a highlighter and a date sticky note. */
export function DeskIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 480 380"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g transform="rotate(-3 200 190)">
        <rect x="34" y="46" width="340" height="300" rx="14" className="fill-ink-200 dark:fill-ink-950" />
        <rect x="24" y="34" width="340" height="300" rx="14" strokeWidth="1.5" className="fill-card stroke-ink-200 dark:stroke-ink-800" />
        <line x1="70" y1="34" x2="70" y2="334" strokeWidth="1.5" className="stroke-stabilo-pink" />
        {[104, 168, 232, 296].map((y) => (
          <line key={y} x1="24" y1={y} x2="364" y2={y} strokeWidth="1.5" className="stroke-ink-100 dark:stroke-ink-800" />
        ))}

        <text x="88" y="78" fontSize="21" fontWeight="800" letterSpacing="-0.5" className="fill-ink-900 dark:fill-ink-50">
          Minggu ini
        </text>

        {/* Row 1: due tomorrow, yellow mark */}
        <circle cx="47" cy="136" r="8.5" strokeWidth="2" className="fill-none stroke-ink-400" />
        <text x="88" y="133" fontSize="15" fontWeight="650" className="fill-ink-900 dark:fill-ink-50">Laporan Praktikum</text>
        <text x="88" y="152" fontSize="12" className="fill-ink-500 dark:fill-ink-400">Basis Data</text>
        <rect x="256" y="120" width="94" height="17" rx="3" transform="rotate(-2 303 128)" className="fill-stabilo" />
        <text x="346" y="133" fontSize="13" fontWeight="700" textAnchor="end" fill="#1b2559">Besok, 23.59</text>

        {/* Row 2: overdue, pink mark */}
        <circle cx="47" cy="200" r="8.5" strokeWidth="2" className="fill-none stroke-ink-400" />
        <text x="88" y="197" fontSize="15" fontWeight="650" className="fill-ink-900 dark:fill-ink-50">Kuis Statistika</text>
        <text x="88" y="216" fontSize="12" className="fill-ink-500 dark:fill-ink-400">Statistika</text>
        <rect x="280" y="184" width="70" height="17" rx="3" transform="rotate(1.5 315 192)" className="fill-stabilo-pink" />
        <text x="346" y="197" fontSize="13" fontWeight="700" textAnchor="end" fill="#1b2559">Kemarin</text>

        {/* Row 3: done, ticked and struck through in pen */}
        <circle cx="47" cy="264" r="8.5" className="fill-ink-900 dark:fill-ink-50" />
        <path d="M42.5 264.5l3.2 3.2 6-6.6" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-card" />
        <text x="88" y="261" fontSize="15" fontWeight="650" className="fill-ink-500 dark:fill-ink-400">Makalah Etika</text>
        <text x="88" y="280" fontSize="12" className="fill-ink-400 dark:fill-ink-500">Etika Profesi</text>
        <path d="M84 256c22-3 44 2 66-1s40 1 50-1" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-ink-900 dark:stroke-ink-50" />
        <text x="346" y="261" fontSize="13" fontWeight="600" textAnchor="end" className="fill-ink-500 dark:fill-ink-400">Sen, 15 Des</text>
      </g>

      {/* Sticky note with the next date */}
      <g transform="translate(322 10) rotate(7)">
        <rect x="4" y="6" width="104" height="96" rx="5" className="fill-ink-200 dark:fill-ink-950" />
        <rect width="104" height="96" rx="5" className="fill-stabilo-pink" />
        <path d="M104 74v17a5 5 0 0 1-5 5H82z" fill="#1b2559" opacity="0.12" />
        <rect x="30" y="-9" width="44" height="17" rx="2" transform="rotate(-4 52 0)" fill="#ffffff" opacity="0.55" />
        <text x="14" y="34" fontSize="14" fontWeight="600" fill="#1b2559">Senin</text>
        <text x="11" y="80" fontSize="44" fontWeight="800" letterSpacing="-2" fill="#1b2559">15</text>
      </g>

      {/* Highlighter lying across the page */}
      <g transform="translate(286 318) rotate(-28)">
        <rect x="6" y="8" width="160" height="34" rx="9" className="fill-ink-200 dark:fill-ink-950" />
        <path d="M-22 11l22-8v28l-22-8z" fill="#d8bb1f" />
        <path d="M-30 14l8-3v12l-8-3z" fill="#f6e05e" />
        <rect width="112" height="34" rx="8" className="fill-stabilo" />
        <rect x="18" y="9" width="58" height="16" rx="4" fill="#1b2559" opacity="0.9" />
        <rect x="104" y="-2" width="56" height="38" rx="9" fill="#e5c93a" />
        <rect x="114" y="-7" width="38" height="7" rx="3.5" fill="#1b2559" />
      </g>
    </svg>
  );
}

/** Empty list: a blank page with one highlighter swipe and a pen ready to write. */
export function EmptyNotebookIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" focusable="false" className={className}>
      <rect x="42" y="22" width="120" height="116" rx="10" className="fill-ink-200 dark:fill-ink-950" />
      <rect x="34" y="14" width="120" height="116" rx="10" strokeWidth="1.5" className="fill-card stroke-ink-200 dark:stroke-ink-800" />
      <line x1="54" y1="14" x2="54" y2="130" strokeWidth="1.5" className="stroke-stabilo-pink" />
      {[46, 68, 90, 112].map((y) => (
        <line key={y} x1="34" y1={y} x2="154" y2={y} strokeWidth="1.5" className="stroke-ink-100 dark:stroke-ink-800" />
      ))}
      <rect x="62" y="33" width="64" height="11" rx="3" transform="rotate(-2 94 38)" className="fill-stabilo" />
      <g transform="translate(112 122) rotate(-38)">
        <path d="M-10 4l10-4v8z" className="fill-ink-500" />
        <rect width="80" height="8" rx="4" className="fill-ink-900 dark:fill-ink-200" />
        <rect x="56" y="-4" width="20" height="4" rx="2" className="fill-ink-600 dark:fill-ink-400" />
      </g>
    </svg>
  );
}

/** No matches: a magnifier over a page of written lines. */
export function NoResultsIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" focusable="false" className={className}>
      <rect x="38" y="20" width="110" height="114" rx="10" className="fill-ink-200 dark:fill-ink-950" />
      <rect x="30" y="12" width="110" height="114" rx="10" strokeWidth="1.5" className="fill-card stroke-ink-200 dark:stroke-ink-800" />
      {[
        [44, 34, 70],
        [44, 52, 82],
        [44, 70, 58],
        [44, 88, 76],
        [44, 106, 50],
      ].map(([x, y, w]) => (
        <rect key={y} x={x} y={y} width={w} height="6" rx="3" className="fill-ink-100 dark:fill-ink-800" />
      ))}
      <line x1="146" y1="98" x2="170" y2="122" strokeWidth="11" strokeLinecap="round" className="stroke-ink-900 dark:stroke-ink-200" />
      <circle cx="126" cy="76" r="30" strokeWidth="7" className="fill-stabilo/35 stroke-ink-900 dark:stroke-ink-200" />
      <path d="M112 66a16 16 0 0 1 14-8" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-card" opacity="0.9" />
    </svg>
  );
}
