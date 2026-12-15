// Square line ends that never poke through a line they meet: an end that touches other artwork stays flush, a free end grows by half the stroke.
const STEPS = 16;
// How close an end must be to other artwork to count as touching it.
export const TOUCH = 0.3;
// The stretch of its own line next to an end that the end may not touch.
const OWN = 1.5;
const n = (value) => String(Math.round(value * 1000) / 1000);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function arcCurve(from, a) {
    const [, , rotation, large, sweep, x, y] = a;
    let rx = Math.abs(a[0]);
    let ry = Math.abs(a[1]);
    if (!rx || !ry)
        return (t) => lerp(from, [x, y], t);
    const phi = (rotation * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const dx = (from[0] - x) / 2;
    const dy = (from[1] - y) / 2;
    const x1 = cos * dx + sin * dy;
    const y1 = -sin * dx + cos * dy;
    const grow = Math.sqrt((x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry));
    if (grow > 1) {
        rx *= grow;
        ry *= grow;
    }
    const top = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
    const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, top) / (rx * rx * y1 * y1 + ry * ry * x1 * x1 || 1));
    const cxp = (k * rx * y1) / ry;
    const cyp = (-k * ry * x1) / rx;
    const cx = cos * cxp - sin * cyp + (from[0] + x) / 2;
    const cy = sin * cxp + cos * cyp + (from[1] + y) / 2;
    const start = Math.atan2((y1 - cyp) / ry, (x1 - cxp) / rx);
    let delta = Math.atan2((-y1 - cyp) / ry, (-x1 - cxp) / rx) - start;
    if (sweep && delta < 0)
        delta += Math.PI * 2;
    if (!sweep && delta > 0)
        delta -= Math.PI * 2;
    return (t) => {
        const angle = start + delta * t;
        const px = rx * Math.cos(angle);
        const py = ry * Math.sin(angle);
        return [cos * px - sin * py + cx, sin * px + cos * py + cy];
    };
}
// Reads a rendered path: absolute M L C Q A Z only.
function runsOf(d) {
    const runs = [];
    let run = null;
    let at = [0, 0];
    for (const [text, command, body] of d.matchAll(/([MLCQAZ])([^MLCQAZ]*)/g)) {
        const a = body.trim() ? body.trim().split(/[\s,]+/).map(Number) : [];
        if (command === 'M') {
            at = [a[0], a[1]];
            run = { head: at, rest: '', curves: [], closed: false };
            runs.push(run);
            continue;
        }
        if (!run)
            continue;
        run.rest += text;
        if (command === 'Z') {
            const from = at;
            const to = run.head;
            if (Math.hypot(to[0] - from[0], to[1] - from[1]) > 1e-6)
                run.curves.push((t) => lerp(from, to, t));
            run.closed = true;
            at = to;
            continue;
        }
        const from = at;
        const to = [a[a.length - 2], a[a.length - 1]];
        if (command === 'L')
            run.curves.push((t) => lerp(from, to, t));
        else if (command === 'Q')
            run.curves.push((t) => lerp(lerp(from, [a[0], a[1]], t), lerp([a[0], a[1]], to, t), t));
        else if (command === 'C') {
            run.curves.push((t) => {
                const p = lerp(from, [a[0], a[1]], t);
                const q = lerp([a[0], a[1]], [a[2], a[3]], t);
                const r = lerp([a[2], a[3]], to, t);
                return lerp(lerp(p, q, t), lerp(q, r, t), t);
            });
        }
        else
            run.curves.push(arcCurve(from, a));
        at = to;
    }
    return runs;
}
const polyline = (run) => {
    const points = [run.head];
    for (const curve of run.curves)
        for (let i = 1; i <= STEPS; i++)
            points.push(curve(i / STEPS));
    return points;
};
function circleLine([cx, cy, r]) {
    const points = [];
    for (let i = 0; i <= 48; i++)
        points.push([cx + r * Math.cos((i / 48) * Math.PI * 2), cy + r * Math.sin((i / 48) * Math.PI * 2)]);
    return points;
}
function distance(p, a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length)) : 0;
    return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
}
function gapTo(p, line, skipFrom = 0, skipTo = 0) {
    let best = Infinity;
    let walked = 0;
    const total = skipTo ? line.reduce((sum, q, i) => (i ? sum + Math.hypot(q[0] - line[i - 1][0], q[1] - line[i - 1][1]) : 0), 0) : 0;
    for (let i = 1; i < line.length; i++) {
        const length = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
        const near = (skipFrom && walked < skipFrom) || (skipTo && total - walked - length < skipTo);
        walked += length;
        if (!near)
            best = Math.min(best, distance(p, line[i - 1], line[i]));
    }
    return best;
}
// How far a ray travels before it crosses a line.
function reachTo(p, out, line) {
    let best = Infinity;
    for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        const ex = b[0] - a[0];
        const ey = b[1] - a[1];
        const cross = out[0] * ey - out[1] * ex;
        if (Math.abs(cross) < 1e-9)
            continue;
        const s = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / cross;
        const u = ((a[0] - p[0]) * out[1] - (a[1] - p[1]) * out[0]) / cross;
        if (s > 0 && u >= 0 && u <= 1)
            best = Math.min(best, s);
    }
    return best;
}
// The direction a line leaves through one of its ends.
function outward(run, last) {
    const list = last ? [...run.curves].reverse() : run.curves;
    for (const curve of list) {
        const tip = curve(last ? 1 : 0);
        for (const step of [1e-3, 0.05, 0.5, 1]) {
            const inner = curve(last ? 1 - step : step);
            const length = Math.hypot(tip[0] - inner[0], tip[1] - inner[1]);
            if (length > 1e-7)
                return [(tip[0] - inner[0]) / length, (tip[1] - inner[1]) / length];
        }
    }
    return null;
}
/** Each shape's open ends, in order (start then end of every open line), with the gap to the nearest other artwork. */
export function endsOf(shapes) {
    const parsed = shapes.map((shape) => (shape.circle ? [] : runsOf(shape.d ?? '')));
    const lines = [];
    shapes.forEach((shape, index) => {
        if (shape.circle)
            lines.push({ shape: index, run: -1, points: circleLine(shape.circle), open: false });
        parsed[index].forEach((run, at) => lines.push({ shape: index, run: at, points: polyline(run), open: !run.closed }));
    });
    const tips = parsed.map((runs) => runs.flatMap((run) => {
        if (run.closed)
            return [];
        const tail = run.curves.length ? run.curves[run.curves.length - 1](1) : run.head;
        return [false, true].map((last) => ({ point: last ? tail : run.head, out: outward(run, last) ?? [last ? 1 : -1, 0] }));
    }));
    return parsed.map((runs, index) => {
        let seen = 0;
        return runs.flatMap((run, at) => {
            if (run.closed)
                return [];
            return [false, true].map((last) => {
                const mine = seen++;
                const { point, out } = tips[index][mine];
                let gap = Infinity;
                let reach = Infinity;
                for (const line of lines) {
                    const own = line.shape === index && line.run === at;
                    gap = Math.min(gap, own ? gapTo(point, line.points, last ? 0 : OWN, last ? OWN : 0) : gapTo(point, line.points));
                    if (!own)
                        reach = Math.min(reach, reachTo(point, out, line.points));
                }
                // Another line's end at the same spot: the two make a corner, turning by this angle.
                let turn = null;
                tips.forEach((list, shape) => list.forEach((other, i) => {
                    if ((shape === index && i === mine) || Math.hypot(other.point[0] - point[0], other.point[1] - point[1]) > TOUCH)
                        return;
                    const angle = Math.acos(Math.max(-1, Math.min(1, -(out[0] * other.out[0] + out[1] * other.out[1]))));
                    turn = Math.max(turn ?? 0, angle);
                }));
                return { point, out, gap, reach, turn };
            });
        });
    });
}
/** The shapes' paths for square ends drawn with butt caps: a free end is `half` longer, a touching end is left flush. */
export function squareEnds(shapes, half) {
    const ends = endsOf(shapes);
    return shapes.map((shape, index) => {
        if (shape.circle)
            return null;
        let seen = 0;
        return runsOf(shape.d ?? '')
            .map((run) => {
            const plain = `M${n(run.head[0])} ${n(run.head[1])}${run.rest}`;
            if (run.closed)
                return plain;
            const [start, end] = [ends[index][seen++], ends[index][seen++]];
            const grow = (e) => {
                // Two ends at one spot grow just enough to close their corner; an end on a line stays flush; one about to reach a line stops on it.
                const by = e.turn !== null ? Math.min(half, half * Math.tan(e.turn / 2)) : e.gap <= TOUCH ? 0 : Math.min(half, e.reach);
                return by > 1e-3 ? [e.point[0] + e.out[0] * by, e.point[1] + e.out[1] * by] : null;
            };
            const before = grow(start);
            const after = grow(end);
            return `${before ? `M${n(before[0])} ${n(before[1])}L${n(run.head[0])} ${n(run.head[1])}` : `M${n(run.head[0])} ${n(run.head[1])}`}${run.rest}${after ? `L${n(after[0])} ${n(after[1])}` : ''}`;
        })
            .join('');
    });
}
