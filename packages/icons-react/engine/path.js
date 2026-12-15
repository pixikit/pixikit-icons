// Master path format: absolute M L H V C Q A Z, plus a corner radius after a vertex (r scaled, R fixed).
const TOKEN = /([MLHVCQAZ])|([rR])\s*(-?\d*\.?\d+)|(-?\d*\.?\d+(?:e-?\d+)?)/g;
const ARITY = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 };
export function parsePath(d) {
    const subpaths = [];
    let current = null;
    let command = null;
    const args = [];
    let x = 0;
    let y = 0;
    const flush = () => {
        if (!command || args.length < ARITY[command])
            return;
        const a = args.splice(0, ARITY[command]);
        if (command !== 'M' && !current)
            throw new Error(`${command} before M in "${d}"`);
        if (command === 'M') {
            current = { nodes: [{ x: a[0], y: a[1], type: 'M' }], closed: false };
            subpaths.push(current);
            command = 'L';
        }
        else if (command === 'L')
            current.nodes.push({ x: a[0], y: a[1], type: 'L' });
        else if (command === 'H')
            current.nodes.push({ x: a[0], y, type: 'L' });
        else if (command === 'V')
            current.nodes.push({ x, y: a[0], type: 'L' });
        else if (command === 'C')
            current.nodes.push({ x: a[4], y: a[5], type: 'C', args: a });
        else if (command === 'Q')
            current.nodes.push({ x: a[2], y: a[3], type: 'Q', args: a });
        else if (command === 'A')
            current.nodes.push({ x: a[5], y: a[6], type: 'A', args: a });
        const last = current.nodes[current.nodes.length - 1];
        x = last.x;
        y = last.y;
    };
    for (const match of d.matchAll(TOKEN)) {
        if (match[1]) {
            if (args.length)
                throw new Error(`Too few numbers before ${match[1]} in "${d}"`);
            command = match[1];
            if (command === 'Z') {
                if (!current)
                    throw new Error(`Z before M in "${d}"`);
                current.closed = true;
                x = current.nodes[0].x;
                y = current.nodes[0].y;
            }
        }
        else if (match[2]) {
            if (!current || args.length)
                throw new Error(`Misplaced radius in "${d}"`);
            const node = current.nodes[current.nodes.length - 1];
            node.r = Number(match[3]);
            node.fixed = match[2] === 'R';
        }
        else {
            if (!command || command === 'Z')
                throw new Error(`Number without a command in "${d}"`);
            args.push(Number(match[4]));
            flush();
        }
    }
    if (args.length)
        throw new Error(`Too few numbers at the end of "${d}"`);
    return subpaths;
}
export function rectPath([x, y, w, h, r = 0]) {
    const c = r ? ` r${r}` : '';
    return `M${x + w / 2} ${y} H${x + w}${c} V${y + h}${c} H${x}${c} V${y}${c} Z`;
}
const n = (value) => String(Math.round(value * 1000) / 1000);
function radiusOf(node, roundness) {
    if (!node.r)
        return 0;
    return node.fixed ? node.r : node.r * roundness;
}
function corner(prev, p, next, r, limitPrev, limitNext) {
    const ax = prev.x - p.x;
    const ay = prev.y - p.y;
    const bx = next.x - p.x;
    const by = next.y - p.y;
    const la = Math.hypot(ax, ay);
    const lb = Math.hypot(bx, by);
    if (!la || !lb)
        return null;
    const angle = Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb))));
    if (angle < 0.02 || angle > Math.PI - 0.02)
        return null;
    const t = Math.tan(angle / 2);
    const dist = Math.min(r / t, la * limitPrev, lb * limitNext);
    const radius = dist * t;
    if (radius < 0.02)
        return null;
    return {
        sx: p.x + (ax / la) * dist,
        sy: p.y + (ay / la) * dist,
        ex: p.x + (bx / lb) * dist,
        ey: p.y + (by / lb) * dist,
        radius,
        sweep: ax * by - ay * bx < 0 ? 1 : 0,
    };
}
function subpathToD({ nodes, closed }, roundness) {
    const count = nodes.length;
    const first = nodes[0];
    const last = nodes[count - 1];
    // A closed path gets a closing line unless its last point is already the start.
    const closingLine = closed && (Math.abs(last.x - first.x) > 1e-6 || Math.abs(last.y - first.y) > 1e-6);
    const at = (i) => nodes[((i % count) + count) % count];
    const incomingIsLine = (i) => (i === 0 ? closingLine : nodes[i].type === 'L');
    const outgoingIsLine = (i) => (i === count - 1 ? closingLine : nodes[i + 1].type === 'L');
    const rounded = (i) => {
        const index = ((i % count) + count) % count;
        if (!closed && (index === 0 || index === count - 1))
            return false;
        return radiusOf(nodes[index], roundness) > 0 && incomingIsLine(index) && outgoingIsLine(index);
    };
    const corners = nodes.map((node, i) => {
        if (!rounded(i))
            return null;
        return corner(at(i - 1), node, at(i + 1), radiusOf(node, roundness), rounded(i - 1) ? 0.5 : 1, rounded(i + 1) ? 0.5 : 1);
    });
    const arc = (c) => `A${n(c.radius)} ${n(c.radius)} 0 0 ${c.sweep} ${n(c.ex)} ${n(c.ey)}`;
    const out = [];
    const start = corners[0];
    out.push(start ? `M${n(start.ex)} ${n(start.ey)}` : `M${n(first.x)} ${n(first.y)}`);
    for (let i = 1; i < count; i++) {
        const node = nodes[i];
        const c = corners[i];
        if (node.type === 'L') {
            if (c)
                out.push(`L${n(c.sx)} ${n(c.sy)}`, arc(c));
            else
                out.push(`L${n(node.x)} ${n(node.y)}`);
        }
        else {
            out.push(node.type + (node.args ?? []).map(n).join(' '));
        }
    }
    if (closed) {
        if (start)
            out.push(`L${n(start.sx)} ${n(start.sy)}`, arc(start));
        out.push('Z');
    }
    return out.join('');
}
export function toSvgPath(d, roundness = 1) {
    return parsePath(d)
        .map((subpath) => subpathToD(subpath, roundness))
        .join('');
}
// Every point a path names, for bounds checks.
export function pathPoints(d) {
    const points = [];
    for (const { nodes } of parsePath(d)) {
        for (const node of nodes) {
            points.push([node.x, node.y]);
            const a = node.args ?? [];
            if (node.type === 'C')
                points.push([a[0], a[1]], [a[2], a[3]]);
            if (node.type === 'Q')
                points.push([a[0], a[1]]);
        }
    }
    return points;
}
