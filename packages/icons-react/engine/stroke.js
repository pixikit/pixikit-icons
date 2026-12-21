import { squareEnds } from './ends.js';
import { rectPath, toSvgPath } from './path.js';
export const CORNERS = {
    sharp: { roundness: 0, caps: 'butt', joins: 'miter' },
    soft: { roundness: 0.5, caps: 'round', joins: 'round' },
    round: { roundness: 1, caps: 'round', joins: 'round' },
};
const HALO_GAP = 1;
let counter = 0;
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
    const shape = (i, d, extra = '') => {
        const part = icon.parts[i];
        return part.circle ? `<circle cx="${part.circle[0]}" cy="${part.circle[1]}" r="${part.circle[2]}"${extra}/>` : `<path d="${esc(d)}"${extra}/>`;
    };
    const lines = (indexes) => (indexes.length ? `<g fill="none" stroke-width="${esc(width)}" stroke-linecap="${caps}" stroke-linejoin="${joins}" stroke="${esc(color)}">${indexes.map((i) => shape(i, squared[i] ?? plain[i])).join('')}</g>` : '');
    const all = icon.parts.map((_, i) => i);
    const sparks = all.filter((i) => icon.parts[i].role === 'spark');
    const badges = all.filter((i) => icon.parts[i].halo && icon.parts[i].role !== 'spark');
    const rest = all.filter((i) => icon.parts[i].role !== 'spark' && !icon.parts[i].halo);
    const cutters = all.filter((i) => icon.parts[i].halo);
    let defs = '';
    let body = lines(rest);
    if (cutters.length && rest.length) {
        const id = `${options.id ?? `pk-${icon.name}-${++counter}`}-gap`;
        const holes = cutters.map((i) => shape(i, plain[i], ` fill="#000" stroke="#000" stroke-width="${esc(width + 2 * HALO_GAP)}" stroke-linejoin="round"`)).join('');
        defs = `<defs><mask id="${esc(id)}" maskUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><rect x="-12" y="-12" width="48" height="48" fill="#fff"/>${holes}</mask></defs>`;
        body = `<g mask="url(#${esc(id)})">${body}</g>`;
    }
    body += lines(badges);
    if (sparks.length) {
        const spark = esc(options.sparkColor ?? color);
        body += `<g fill="${spark}" stroke="${spark}" stroke-width="${esc(width)}" stroke-linejoin="${joins}">${sparks.map((i) => shape(i, plain[i])).join('')}</g>`;
    }
    const title = options.title ? `<title>${esc(options.title)}</title>` : '';
    const a11y = options.title ? ' role="img"' : ' aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none"${a11y}>${title}${defs}${body}</svg>`;
}
