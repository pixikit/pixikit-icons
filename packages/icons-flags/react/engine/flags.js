export const FRAMES = {
    '4:3': { width: 32, height: 24 },
    '1:1': { width: 24, height: 24 },
    circle: { width: 24, height: 24 },
};
export const FLAG_DEFAULTS = { frame: '4:3', size: 24, radius: 3, border: true, id: null, title: null };
let counter = 0;
const n = (value) => String(Math.round(value * 1000) / 1000);
// Layers are fractions of the frame, so one master fits every frame.
function layer(l, w, h) {
    if (l.type === 'stripes') {
        const count = l.colors.length;
        return l.colors
            .map((color, i) => l.direction === 'vertical'
            ? `<rect x="${n((w / count) * i)}" width="${n(w / count)}" height="${h}" fill="${color}"/>`
            : `<rect y="${n((h / count) * i)}" width="${w}" height="${n(h / count)}" fill="${color}"/>`)
            .join('');
    }
    if (l.type === 'disc')
        return `<circle cx="${n(w * l.x)}" cy="${n(h * l.y)}" r="${n(h * l.r)}" fill="${l.color}"/>`;
    if (l.type === 'cross') {
        const t = h * l.thickness;
        return `<path d="M${n(w * l.x - t / 2)} 0h${n(t)}v${h}h${n(-t)}zM0 ${n(h * l.y - t / 2)}h${w}v${n(t)}h${-w}z" fill="${l.color}"/>`;
    }
    if (l.type === 'plus') {
        const t = h * l.thickness;
        const a = h * l.length;
        return `<path d="M${n(w / 2 - t / 2)} ${n(h / 2 - a / 2)}h${n(t)}v${n(a)}h${n(-t)}zM${n(w / 2 - a / 2)} ${n(h / 2 - t / 2)}h${n(a)}v${n(t)}h${n(-a)}z" fill="${l.color}"/>`;
    }
    if (l.type === 'art') {
        // Drawn artwork covers the frame from its centre; a square drawing serves the square frames.
        const art = w === h && l.square ? l.square : l;
        const [x, y, aw, ah] = art.viewBox;
        const scale = Math.max(w / aw, h / ah);
        return `<g transform="translate(${n((w - aw * scale) / 2 - x * scale)} ${n((h - ah * scale) / 2 - y * scale)}) scale(${Number(scale.toFixed(6))})">${art.body}</g>`;
    }
    throw new Error(`Unknown flag layer "${l.type}"`);
}
export function renderFlag(flag, options = {}) {
    const o = { ...FLAG_DEFAULTS, ...Object.fromEntries(Object.entries(options).filter(([, value]) => value !== null && value !== undefined)) };
    const frame = FRAMES[o.frame];
    if (!frame)
        throw new Error(`Unknown frame "${o.frame}"`);
    const { width: w, height: h } = frame;
    const radius = o.frame === 'circle' ? h / 2 : Math.min(o.radius, h / 2);
    const id = `${o.id ?? `pk-flag-${flag.name}-${++counter}`}-clip`;
    const outline = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${n(Math.max(radius - 0.5, 0))}" fill="none" stroke="#000" stroke-opacity=".12"/>`;
    const title = o.title ? `<title>${o.title}</title>` : '';
    const a11y = o.title ? ' role="img"' : ' aria-hidden="true"';
    return (`<svg xmlns="http://www.w3.org/2000/svg" width="${n((o.size * w) / h)}" height="${o.size}" viewBox="0 0 ${w} ${h}"${a11y}>${title}` +
        `<defs><clipPath id="${id}"><rect width="${w}" height="${h}" rx="${n(radius)}"/></clipPath></defs>` +
        `<g clip-path="url(#${id})">${flag.layers.map((l) => layer(l, w, h)).join('')}</g>${o.border ? outline : ''}</svg>`);
}
