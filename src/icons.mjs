const drawings = {
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  receipt: '<path d="M5 21V3h14v18l-3.5-2-3.5 2-3.5-2zM9 8h6M9 12h4"/>',
  keys: '<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="2"/><path d="M6 16a3 3 0 0 1 6 0m2-6h4m-4 4h2"/>',
  proof: '<path d="m3 7 9-4 9 4-9 5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
  user: '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.1M8 17h.1"/>',
  chat: '<path d="M4 18V6q0-3 3-3h10q3 0 3 3v9q0 3-3 3H9l-5 3zM8 9h8m-8 4h5"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  out: '<path d="M6 18 18 6M7 6h11v11"/>',
  note: '<path d="M4 4h16v12l-5 5H4zM8 9h8m-8 4h6m0 8v-6h6"/>',
  image:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 5-5 5 5 3-3 5 5"/><circle cx="16" cy="9" r="1.7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  eye: '<path d="M2 12q10-15 20 0-10 15-20 0z"/><circle cx="12" cy="12" r="3.5"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  alert: '<path d="M12 3 2 20h20zM12 9v5m0 3v.1"/>',
}
export const icon = (key, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${drawings[key]}</svg>`
