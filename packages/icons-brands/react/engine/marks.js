const n = (value) => String(Math.round(value * 1000) / 1000);
const esc = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// The official artwork is kept as it is and centred in a square.
export function renderMark(mark, options = {}) {
    const size = options.size ?? 24;
    const [x, y, w, h] = mark.viewBox;
    const side = Math.max(w, h);
    const box = `${n(x - (side - w) / 2)} ${n(y - (side - h) / 2)} ${n(side)} ${n(side)}`;
    const color = mark.mono ? ` color="${esc(options.color ?? mark.color)}"` : '';
    const title = options.title ? `<title>${esc(options.title)}</title>` : '';
    const a11y = options.title ? ' role="img"' : ' aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${box}"${color}${a11y}>${title}${mark.body}</svg>`;
}
// Splits a rendered icon, flag or mark into its root attributes and inner markup, for component wrappers.
export function svgParts(svg) {
    const end = svg.indexOf('>');
    const attrs = {};
    for (const [, key, value] of svg.slice(4, end).matchAll(/([\w:-]+)="([^"]*)"/g))
        attrs[key] = value;
    return { attrs, inner: svg.slice(end + 1, svg.lastIndexOf('</svg>')) };
}
