const paths = {
  sound:
    '<path d="M11 4 5 9H2v6h3l6 5zM15 8a5.5 5.5 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  help: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m5 5 4 4m6 6 4 4M5 19l4-4m6-6 4-4"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  bubble:
    '<path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.4-5A9 9 0 1 1 21 11.5Z"/><path d="M8.5 11.5h.1m3.4 0h.1m3.4 0h.1" stroke-width="2.2"/>',
  exit: '<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m0-8h12m-5-5 5 5-5 5"/>',
  history: '<path d="M3 4v5h5M3.4 9A9 9 0 1 1 3 15M12 7v5l3 2"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  mic: '<rect x="8.5" y="2" width="7" height="13" rx="3.5"/><path d="M5 11a7 7 0 1 0 14 0M12 18v4M9 22h6"/>',
  play: '<path d="M6 4a1 1 0 0 1 1.5-1l13 8a1 1 0 0 1 0 2l-13 8A1 1 0 0 1 6 20Z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor" stroke="none"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7" stroke-width="2.2"/>',
  right: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  undo: '<path d="M3 4v7h7m-7 0 6-6a8 8 0 1 1-1 13"/>',
  pencil: '<path d="m16 4 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/>',
  heart: '<path d="M12 21 4 13C-3 6 6-1 12 6 18-1 27 6 20 13Z"/>',
  shield:
    '<path d="M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3ZM8 12l3 3 5-6"/>',
};
export function icon(s) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths[s] + "</svg>";
}
