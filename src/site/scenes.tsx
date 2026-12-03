import { useId } from "react";

/** Original demo scenes. The horizon sits at 72%, where the divider's flare is. */
export function CityScene() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`city-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c3488" />
          <stop offset=".45" stopColor="#4f86e8" />
          <stop offset=".62" stopColor="#a9d1ff" />
          <stop offset=".72" stopColor="#ffe2b0" />
        </linearGradient>
        <filter id={`city-soft-${id}`}><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="400" height="300" fill={`url(#city-sky-${id})`} />
      <g fill="#fff" opacity=".85" filter={`url(#city-soft-${id})`}>
        <ellipse cx="70" cy="150" rx="70" ry="22" />
        <ellipse cx="120" cy="135" rx="45" ry="26" />
        <ellipse cx="330" cy="165" rx="80" ry="18" />
      </g>
      {[[0, 40, 50], [42, 28, 78], [72, 36, 40], [110, 22, 96], [134, 44, 58], [180, 30, 70], [212, 26, 110], [240, 48, 52], [290, 30, 84], [322, 40, 46], [364, 36, 72]].map(([x, w, h], building) => {
        const columns = Math.floor((w - 10) / 7);
        const rows = Math.floor((h - 12) / 9);
        const inset = (w - ((columns - 1) * 7 + 3)) / 2;
        return (
          <g key={x}>
            <rect x={x} y={216 - h} width={w} height={h} fill="#1d2747" />
            {/* Facade-local grid keeps every light inside its building, with even margins. */}
            <g fill="#ffd98a">
              {Array.from({ length: rows * columns }, (_, i) => {
                const col = i % columns;
                const row = Math.floor(i / columns);
                const lit = (building * 13 + row * 7 + col * 11) % 5 < 2;
                return <rect key={i} x={x + inset + col * 7} y={216 - h + 7 + row * 9} width="3" height="4" rx=".3" opacity={lit ? .8 : .08} />;
              })}
            </g>
          </g>
        );
      })}
      <rect y="216" width="400" height="84" fill="#2a3352" />
      <path d="M0 260 L400 240" stroke="#ffffff" strokeOpacity=".25" strokeWidth="2" strokeDasharray="14 10" />
    </svg>
  );
}

export function CountryScene() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`country-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24124a" />
          <stop offset=".4" stopColor="#7a3a8c" />
          <stop offset=".6" stopColor="#e0709a" />
          <stop offset=".72" stopColor="#ffbe8a" />
        </linearGradient>
        <linearGradient id={`country-hill-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f9a4c" />
          <stop offset="1" stopColor="#24502c" />
        </linearGradient>
        <filter id={`country-soft-${id}`}><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="400" height="300" fill={`url(#country-sky-${id})`} />
      <g fill="#ffd0e0" opacity=".55" filter={`url(#country-soft-${id})`}>
        <ellipse cx="300" cy="140" rx="80" ry="24" />
        <ellipse cx="90" cy="170" rx="60" ry="14" />
      </g>
      <path d="M0 216 L60 170 L110 200 L170 150 L240 205 L300 175 L360 200 L400 185 L400 216 Z" fill="#3b2456" />
      <rect y="210" width="400" height="20" fill="#f6b3a0" opacity=".35" />
      <path d="M0 240 Q120 205 220 228 T400 220 L400 300 L0 300 Z" fill={`url(#country-hill-${id})`} />
    </svg>
  );
}
