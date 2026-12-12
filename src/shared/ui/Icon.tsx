const glyphs = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  school: 'M3 21h18 M5 21V10l7-6 7 6v11 M9 21v-7h6v7 M12 4V2 M2 12l3-2m14 0 3 2',
  panel: 'M3 4h18v16H3z M9 4v16',
  student: 'm2 9 10-5 10 5-10 5-10-5z M6 11v5q6 5 12 0v-5 M22 9v6',
  users: 'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M19 15a4 4 0 0 1 3 4v2 M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z M17 4a3.5 3.5 0 0 1 0 7',
  clipboard: 'M8 5H5v16h14V5h-3 M8 3h8v5H8z M8 12h8 M8 16h6',
  attendance: 'M3 5h18v16H3z M7 3v4m10-4v4 M3 9h18 M8 15l3 3 5-5',
  wallet: 'M20 8V5H4v14h16v-3 M20 8h-7v8h8V8z M16 12h1',
  book: 'M12 6v15 M12 6C8 3 4 4 2 5v14c4-1 7 0 10 2 3-2 6-3 10-2V5c-3-1-7-2-10 1z',
  megaphone: 'M3 10v5h5l10 4V5L8 10H3z M8 15l2 6H6l-2-6 M21 10v4',
  settings: 'M10 2h4l1 3 3 1 3 2-1 3v2l1 3-3 2-3 1-1 3h-4l-1-3-3-1-3-2 1-3v-2L3 8l3-2 3-1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z m-2 4 5 5',
  chevron: 'm6 9 6 6 6-6',
  arrow: 'M19 12H5m6-6-6 6 6 6',
  bell: 'M6 9a6 6 0 0 1 12 0v4l2 4H4l2-4z M10 20h4',
  calendar: 'M3 5h18v16H3z M7 3v4m10-4v4 M3 9h18 M8 13h2m4 0h2m-8 4h2',
  close: 'm6 6 12 12M18 6 6 18',
  trend: 'm3 17 6-6 4 4 7-8 M15 7h5v5',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M12 6v6l4 2',
  minus: 'M6 12h12',
  leave: 'M3 9h18v11H3z M8 9V5h8v4 M3 13h18',
  filter: 'M4 6h16M7 12h10m-7 6h4',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  check: 'm5 12 4 4L19 6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M12 11v6m0-10v1',
} as const

export type IconName = keyof typeof glyphs

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[name]} /></svg>
}
