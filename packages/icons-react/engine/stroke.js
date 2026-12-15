import { squareEnds } from './ends.js';
import { rectPath, toSvgPath } from './path.js';
export const CORNERS = {
    sharp: { roundness: 0, caps: 'butt', joins: 'miter' },
    soft: { roundness: 0.5, caps: 'round', joins: 'round' },
    round: { roundness: 1, caps: 'round', joins: 'round' },
};
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function renderIcon(icon, options = {}) {
    const size = options.size ?? 24;
    const color = options.color ?? 'currentColor';
    const width = options.strokeWidth ?? 1.5;
    const corners = options.corners ?? 'round';
    const { roundness, caps, joins } = CORNERS[corners];
    const plain = icon.parts.map((part) => (part.circle ? '' : toSvgPath(part.rect ? rectPath(part.rect) : (part.d ?? ''), roundness)));
    // Sharp ends are butt caps on lines grown to fit, so an end never pokes through the line it meets.
    const squared = corners === 'sharp' ? squareEnds(icon.parts.map((part, i) => (part.circle ? { circle: part.circle } : { d: plain[i] })), width / 2) : [];
    const body = icon.parts
        .map((part, i) => (part.circle ? `<circle cx="${part.circle[0]}" cy="${part.circle[1]}" r="${part.circle[2]}"/>` : `<path d="${esc(squared[i] ?? plain[i])}"/>`))
        .join('');
    const title = options.title ? `<title>${esc(options.title)}</title>` : '';
    const a11y = options.title ? ' role="img"' : ' aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none"${a11y}>${title}<g fill="none" stroke-width="${esc(width)}" stroke-linecap="${caps}" stroke-linejoin="${joins}" stroke="${esc(color)}">${body}</g></svg>`;
}
