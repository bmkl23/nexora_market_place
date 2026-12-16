// Glossy 3D-style icons for the flat parts of the screen (HUD, messages, buttons).
const ICONS = {
  heart: { colors: ['#ff8a8a', '#e8173a', '#8d0620'], path: 'M32 56C14 43 6 33 6 22a13 13 0 0 1 26-4 13 13 0 0 1 26 4c0 11-8 21-26 34Z' },
  scroll: { colors: ['#fff3c4', '#e8bd6a', '#9a6a24'], path: 'M14 8h34a8 8 0 0 1 8 8v6H46v26a8 8 0 0 1-8 8H12a7 7 0 0 1-7-7v-5h11V16a8 8 0 0 1-2-8Z', extra: 'M23 20h16M23 29h16M23 38h11' },
  hot: { colors: ['#ffe14a', '#ff7a00', '#c81d00'], path: 'M33 4c3 14 19 19 19 36a20 20 0 0 1-40 0c0-9 4-15 10-19 0 6 2 10 5 11C25 20 27 11 33 4Z' },
  warm: { colors: ['#fff3a0', '#ffc21a', '#c76a00'], path: 'M32 2l6 12 13-5-2 14 13 4-10 9 8 11-14 2 1 14-12-7-8 12-6-13-13 6 3-14L2 43l10-9L3 23l14-2-1-14 12 7Z' },
  cold: { colors: ['#ffffff', '#7fd4ff', '#1766b8'], path: 'M28 3h8v14l9-8 5 6-12 10 2 3 16-5 3 8-13 4 13 5-4 8-15-6-2 3 12 10-5 6-9-8v14h-8V43l-9 8-5-6 12-10-2-3-15 6-4-8 13-5-13-4 3-8 16 5 2-3-12-10 5-6 9 8Z' },
  sound: { colors: ['#b9f08a', '#4bb82a', '#1c6408'], path: 'M8 23h11L34 9v46L19 41H8Z', extra: 'M42 22q9 10 0 20M49 15q16 17 0 34' },
};

export default function Icon({ name }) {
  const { colors, path, extra } = ICONS[name];
  const id = `icon-${name}`;
  return (
    <svg className="tg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="25%" r="85%">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="0.5" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </radialGradient>
      </defs>
      <path d={path} fill={colors[2]} stroke={colors[2]} strokeWidth="3" strokeLinejoin="round" transform="translate(0 4)" />
      <path d={path} fill={`url(#${id})`} stroke={colors[2]} strokeWidth="2" strokeLinejoin="round" />
      {extra && <path d={extra} fill="none" stroke={colors[2]} strokeWidth="4" strokeLinecap="round" />}
      <ellipse cx="23" cy="20" rx="7" ry="4" fill="#fff" opacity="0.6" transform="rotate(-35 23 20)" />
    </svg>
  );
}
