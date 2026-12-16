export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
            p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
            break;
        case "small":
            p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
            break;
        case "lid":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "slit":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([
        [
            mx - rx,
            y
        ],
        [
            mx + rx,
            y
        ],
        [
            mx + rx,
            y + 3 * u
        ],
        [
            mx - rx,
            y + 3 * u
        ]
    ], ()=>p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
            break;
        case "smirk":
            p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
            break;
        case "smile":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            break;
        case "smileWide":
            p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth":
            p.poly([
                [
                    mx - 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 11 * u * k,
                    my + 4 * u
                ],
                [
                    mx - 11 * u * k,
                    my + 4 * u
                ]
            ], WHITE, 3 * u);
            for (const j of [
                -1,
                0,
                1
            ])p.stroke([
                [
                    mx + j * 6 * u * k,
                    my - 4 * u
                ],
                [
                    mx + j * 6 * u * k,
                    my + 4 * u
                ]
            ], 1.5 * u);
            break;
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
    }
};
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false, squeeze = 1)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, fs = Math.sign(facing);
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u * squeeze, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(fs ? side === fs : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    mouth(p, F.mouth, mx, my, u);
    if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 118,
        torso: 1.1,
        legs: 1.4,
        tw: 0.8
    },
    stout: {
        a: 118,
        torso: 1.15,
        legs: 1.32,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
// face.js : live faces. No fixed set of expressions: a face is a tree of continuous numbers (brows, eyes, mouth, fx)
// that is BLENDED from reference faces, then optionally nudged by hand, and ANIMATED by a track that moves the brows first,
// then the eyes, then the mouth. Build order: cat toonbase.js face.js cloth.js roman.js > toon.js  (shares Pen, INK, WHITE, MOUTH, TONGUE,
// clamp, curve, taper with them). Units: u = head width / 100, y points DOWN, L / R = screen-left / screen-right.
//
//   brow  { i inner y, o outer y, m arch (neg = up), x inner pull toward centre, t thickness }       (y: + = down)
//   eye   { rx, ry radii, cv upper-lid cover 0..1, sl lid slant deg (+ = inner end lower = angry, - = sad/worried),
//           lw lower-lid push 0..1 (cheek), sc sclera 0..1 (white eye), pu pupil scale, gy gaze down, gi gaze inward,
//           ah arc height (happy ^ eyes), sq squeeze size, st style 'round'|'arc'|'squeeze'|'spiral' }
//   mouth { w half width, cl / cr corner y, up / lo upper / lower lip y at the centre, rd roundness 0..1, bx boxiness 0..1,
//           th teeth 0..1, tg tongue 0..1, gr teeth grid 0..1, sk x skew, wb wobble, to tongue out 0..1, t line thickness }
//   fx    { bl blush, sw sweat drop, tr welling tear, tn running tear }

const _cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const _lerp = (a, b, t) => a + (b - a) * t;
const _sm = (t) => { t = _cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const _clone = (o) => { if (!o || typeof o !== "object") return o; const r = {}; for (const k of Object.keys(o)) r[k] = _clone(o[k]); return r; };

const EYE0 = { rx: 7, ry: 6, cv: 0.5, sl: 0, lw: 0, sc: 0, pu: 1, gy: 0, gi: 0, ah: 4, sq: 1, st: "round" };
const BROW0 = { i: 0, o: -1, m: 0, x: 0, t: 1 };
const MOUTH0 = { w: 5.5, cl: 0, cr: -0.8, up: 0, lo: 0, rd: 0, bx: 0, th: 0, tg: 0, gr: 0, sk: 0, wb: 0, to: 0, t: 1 };
const FX0 = { bl: 0, sw: 0, tr: 0, tn: 0 };
const FACE0 = { brow: { L: BROW0, R: BROW0 }, eye: { L: EYE0, R: EYE0 }, mouth: MOUTH0, fx: FX0 };

const _put = (d, o) => { if (o) for (const k in o) d[k] = o[k]; };
/** build a full face from a partial spec. brow/eye apply to both sides; browL/browR/eyeL/eyeR override one side */
const mkFace = (s = {}) => {
  const r = _clone(FACE0);
  _put(r.brow.L, s.brow); _put(r.brow.R, s.brow); _put(r.brow.L, s.browL); _put(r.brow.R, s.browR);
  _put(r.eye.L, s.eye); _put(r.eye.R, s.eye); _put(r.eye.L, s.eyeL); _put(r.eye.R, s.eyeR);
  _put(r.mouth, s.mouth); _put(r.fx, s.fx);
  return r;
};

// ---------------------------------------------------------------- reference faces (starting points, never a limit)
export const REFS = {
  neutral: mkFace(),
  joy: mkFace({ brow: { i: -3, o: -3, m: -1 }, eye: { st: "arc", ah: 4.5, lw: 0.4, cv: 0.3, rx: 5, ry: 5 }, mouth: { w: 12, cl: -3, cr: -3, up: -1, lo: 8, rd: 0.4, th: 0.5 }, fx: { bl: 0.25 } }),
  laugh: mkFace({ brow: { i: -4, o: -4, m: -1 }, eye: { st: "squeeze", lw: 0.5 }, mouth: { w: 16, cl: -3, cr: -3, up: -1, lo: 10, rd: 0.5, th: 0.45, tg: 0.8 }, fx: { bl: 0.3 } }),
  smile: mkFace({ brow: { i: 0, o: -1.5 }, eye: { rx: 4.4, ry: 5.2, cv: 0.12, lw: 0.1 }, mouth: { w: 7.5, cl: -2.5, cr: -3.5, up: 1.2, lo: 1.2 } }),
  tender: mkFace({ brow: { i: -1.5, o: 1, m: -0.5 }, eye: { st: "arc", ah: 3, lw: 0.2, cv: 0.4 }, mouth: { w: 8, cl: -3, cr: -3, up: 1, lo: 1 }, fx: { bl: 0.2 } }),
  relief: mkFace({ brow: { i: -2, o: 1, m: -0.5 }, eye: { st: "arc", ah: 3.5, lw: 0.3 }, mouth: { w: 11, cl: -4, cr: -4, up: 1.5, lo: 1.5 } }),
  sadness: mkFace({ brow: { i: -5, o: 3, m: -1.5, x: 1 }, eye: { rx: 5, ry: 6.5, cv: 0.35, sl: -14, gy: 0.7, pu: 1 }, mouth: { w: 6, cl: 3.5, cr: 3.5, up: 0, lo: 1, rd: 0.3 }, fx: { tr: 0.5 } }),
  longing: mkFace({ brow: { i: -3.5, o: 1.5, m: -1 }, eye: { rx: 5, ry: 6.5, cv: 0.3, sl: -8, gy: -0.5, sc: 0.2, pu: 1 }, mouth: { w: 6, cl: 1, cr: -0.5, up: 0.5, lo: 0.5 }, fx: { tr: 0.4 } }),
  anger: mkFace({ brow: { i: 4, o: -3, m: 0.5, x: 2.5, t: 1.3 }, eye: { rx: 6.5, ry: 5, cv: 0.45, sl: 18, lw: 0.1 }, mouth: { w: 7.5, cl: 2.5, cr: 2.5, up: 0, lo: 0 } }),
  rage: mkFace({ brow: { i: 6, o: -4, m: 1, x: 3.5, t: 1.4 }, eye: { rx: 6.5, ry: 5, cv: 0.5, sl: 22, lw: 0.15 }, mouth: { w: 11, cl: 2, cr: 2, up: -2, lo: 5, bx: 0.8, th: 1, gr: 1 } }),
  determined: mkFace({ brow: { i: 3, o: 0, m: 1, x: 1.5, t: 1.2 }, eye: { rx: 6, ry: 5.5, cv: 0.4, sl: 8 }, mouth: { w: 6.5, cl: 0, cr: -1, up: 0.6, lo: 0.6 } }),
  surprise: mkFace({ brow: { i: -7, o: -6, m: -2.5 }, eye: { rx: 3, ry: 3, cv: 0, sc: 1, pu: 1, gy: 0.6 }, mouth: { w: 4.5, cl: 0, cr: 0, up: -4, lo: 6, rd: 1 } }),
  fear: mkFace({ brow: { i: -7, o: -1, m: -2, x: 1.5 }, eye: { rx: 3.2, ry: 3.6, cv: 0, sc: 0.95, pu: 0.8, gi: 1.5 }, mouth: { w: 9, cl: 1.5, cr: 1.5, up: -1, lo: 5, bx: 0.5, th: 0.4, wb: 0.4 }, fx: { sw: 0.7 } }),
  worry: mkFace({ brow: { i: -4, o: 2, m: -1, x: 0.5 }, eye: { rx: 5, ry: 6, cv: 0.3, sl: -10, sc: 0.35, pu: 0.85, gy: 0.3 }, mouth: { w: 6.5, cl: 1.5, cr: 1.5, up: 0, lo: 0.5, wb: 0.9 }, fx: { sw: 0.4 } }),
  disgust: mkFace({ brow: { i: 3, o: -1, m: 0, x: 2 }, eye: { rx: 6, ry: 5, cv: 0.6, sl: 8, lw: 0.2 }, mouth: { w: 7, cl: 3, cr: 1, up: -1, lo: 1.5, th: 0.3 } }),
  shy: mkFace({ brow: { i: -2, o: 1 }, eye: { rx: 4.5, ry: 5.5, cv: 0.2, gy: 0.9, gi: -1 }, mouth: { w: 4.5, cl: -1.5, cr: -2, up: 0.8, lo: 0.8, sk: 1.5 }, fx: { bl: 1, sw: 0.2 } }),
  kilig: mkFace({ brow: { i: -4, o: -3, m: -1 }, eye: { st: "arc", ah: 5.5, lw: 0.3 }, mouth: { w: 9, cl: -3.5, cr: -3.5, up: 0, lo: 3, rd: 0.4, th: 0.3 }, fx: { bl: 1 } }),
  tired: mkFace({ brow: { i: -1, o: 2, m: 0.5 }, eye: { rx: 6.5, ry: 5.5, cv: 0.75, sl: -4 }, mouth: { w: 5, cl: 0.5, cr: 0, up: 0, lo: 1.5 } }),
  skeptic: mkFace({ browL: { i: 3, o: 1 }, browR: { i: -6, o: -6, m: -2 }, eye: { cv: 0.55, sl: 3 }, mouth: { w: 5.5, cl: 1, cr: -1.5, sk: 1 } }),
  smug: mkFace({ browL: { i: 1, o: -2 }, browR: { i: -3, o: -4, m: -1 }, eye: { rx: 5.5, ry: 5, cv: 0.5, sl: 4 }, mouth: { w: 7, cl: -0.5, cr: -4, up: 1, lo: 1, sk: 1.5 } }),
  pain: mkFace({ brow: { i: -4, o: 2, m: -1, x: 1 }, eye: { st: "squeeze", lw: 0.5 }, mouth: { w: 12, cl: 1, cr: 1, up: -3, lo: 4, bx: 0.8, th: 1, gr: 1 } }),
  dazed: mkFace({ brow: { i: -3, o: 2 }, eye: { st: "spiral" }, mouth: { w: 9, cl: 0, cr: 0, wb: 1 } }),
  // legacy helpers (the old fixed names keep working)
  whistle: mkFace({ brow: { i: -2, o: -4 }, eye: { cv: 1 }, mouth: { w: 3.5, cl: 0, cr: 0, up: -4, lo: 4, rd: 1, sk: 4 } }),
  snore: mkFace({ brow: { i: 0, o: -1 }, eye: { cv: 1 }, mouth: { w: 3.5, cl: 0, cr: 0, up: -3, lo: 4, rd: 1 } }),
  lick: mkFace({ brow: { i: 0, o: -1 }, eye: { rx: 3.8, ry: 5.5, cv: 0 }, mouth: { w: 8, cl: -1.5, cr: -1.5, up: 1.5, lo: 1.5, to: 1 } }),
  squint: mkFace({ brow: { i: 3, o: -2 }, eye: { rx: 7, ry: 2.6, cv: 0.5 }, mouth: { w: 5.5, cl: 0, cr: -0.8 } }),
};
/** old fixed names -> blends of the references above */
export const ALIAS = {
  stern: { anger: 0.5, determined: 0.5 }, stubborn: { anger: 0.35, determined: 0.65 }, grin: { joy: 1 }, shock: { surprise: 1 },
  nervous: { worry: 1 }, relief_open: { relief: 0.6, joy: 0.4 }, pained: { pain: 1 }, smile_closed: { tender: 1 },
};
export const EMOTIONS = Object.keys(REFS);

const _leaves = (o, pre = "", out = {}) => { for (const k in o) { const v = o[k], p = pre + k; if (typeof v === "number") out[p] = v; else if (v && typeof v === "object") _leaves(v, p + ".", out); } return out; };
const _setPath = (o, path, v) => { const ks = path.split("."); let c = o; for (let i = 0; i < ks.length - 1; i++) c = c[ks[i]]; c[ks[ks.length - 1]] = v; };
const _CLAMP = { cv: [0, 1], lw: [0, 1], sc: [0, 1.15], th: [0, 1], tg: [0, 1], gr: [0, 1], bl: [0, 1], sw: [0, 1], tr: [0, 1], tn: [0, 1], rd: [0, 1], bx: [0, 1], to: [0, 1], pu: [0.3, 1.4], rx: [1.5, 11], ry: [0.8, 11], w: [2, 18], t: [0.4, 2] };
const _merge = (dst, src) => { for (const k in src) { if (src[k] && typeof src[k] === "object") { dst[k] = dst[k] && typeof dst[k] === "object" ? dst[k] : {}; _merge(dst[k], src[k]); } else dst[k] = src[k]; } return dst; };

const _named = (n) => {
  if (ALIAS[n]) return faceMix(ALIAS[n]);
  if (!REFS[n]) throw new Error(`unknown emotion "${n}". References: ${EMOTIONS.join(", ")}; aliases: ${Object.keys(ALIAS).join(", ")}`);
  return _clone(REFS[n]);
};

/** blend reference faces. Weights are intensities: { worry: 0.3, surprise: 0.4 } = a bit worried AND a bit surprised; whatever is left
 *  up to 1 is neutral. Over 1 total is normalised. Style (round / arc / ...) follows the heaviest reference. */
export const faceMix = (w) => {
  const items = []; let sum = 0;
  for (const k in w) { if (!(w[k] > 0)) continue; items.push([_named(k), w[k]]); sum += w[k]; }
  const neu = Math.max(0, 1 - sum), norm = Math.max(1, sum);
  items.push([_clone(REFS.neutral), neu]);
  const out = _clone(REFS.neutral), acc = {};
  const sty = { L: {}, R: {} };
  for (const [f, wt] of items) {
    const lv = _leaves(f);
    for (const k in lv) acc[k] = (acc[k] || 0) + lv[k] * wt / norm;
    for (const s of ["L", "R"]) { const st = f.eye[s].st; sty[s][st] = (sty[s][st] || 0) + wt; }
  }
  for (const k in acc) _setPath(out, k, acc[k]);
  for (const s of ["L", "R"]) { let best = "round", bw = (sty[s].round || 0) - 1e-6; for (const k in sty[s]) if (sty[s][k] > bw) { best = k; bw = sty[s][k]; } out.eye[s].st = best; }
  return out;
};

/** anything -> a full face tree. Accepts a name, a mix object { worry: .3, joy: .2 }, or a spec { mix | expr | face, set }.
 *  `set` is a partial tree applied last: { mouth: { sk: 2 }, brow: { R: { o: -6 } } } (use it to leave the references). */
export const resolveFace = (s) => {
  if (s == null) return _clone(REFS.neutral);
  if (typeof s === "string") return _named(s);
  if (s.brow && s.eye && s.mouth) return s;
  let f;
  if (s.mix || s.expr || s.face || s.set) { f = s.face ? _clone(s.face) : s.mix ? faceMix(s.mix) : _named(s.expr || "neutral"); if (s.set) _merge(f, s.set); }
  else f = faceMix(s);
  return f;
};

// ---------------------------------------------------------------- drawing
const _EYE_CLOSED_HALF = 8.6, _LW = 3.8;
/** one eye. returns [outerX, outerY] (the outer end of the upper lid, where lashes grow) */
const _eye = (p, E, x, ey, u, s, look, lookY, closure, lashes) => {
  const c = _cl(closure), st = E.st, lw = _LW * u;
  if (c >= 0.9) { p.stroke([[x - _EYE_CLOSED_HALF * u, ey], [x + _EYE_CLOSED_HALF * u, ey]], lw); return [x + s * _EYE_CLOSED_HALF * u, ey]; }
  let outer = [x + s * 8.6 * u, ey];
  if (st === "arc") {
    const half = _lerp(7.5, _EYE_CLOSED_HALF, c) * u, h = E.ah * (1 - c) * u, base = ey + (1 - c) * u, pts = [];
    for (let i = 0; i <= 16; i++) { const t = -1 + i / 8; pts.push([x + t * half, base - h * (1 - t * t)]); }
    p.stroke(pts, lw); outer = [x + s * half, base];
  } else if (st === "squeeze") {
    const k = E.sq * (1 - c), hw = _lerp(6 * E.sq, _EYE_CLOSED_HALF, c) * u;
    p.stroke([[x + s * hw, ey - 5 * k * u], [x - s * hw, ey], [x + s * hw, ey + 5 * k * u]], lw); outer = [x + s * hw, ey - 5 * k * u];
  } else if (st === "spiral") {
    const pts = []; for (let t = 1; t < 15; t++) pts.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u * (1 - c)]);
    p.stroke(pts, 2.4 * u);
  } else {
    // round: a (possibly white) eyeball cut by a tilted upper lid and a pushed-up lower lid
    const ryE = Math.max(0.2 * u, E.ry * u * (1 - c)), rx = E.rx * u, cv = _cl(E.cv), tn = Math.tan(E.sl * Math.PI / 180);
    const lidHalf = _lerp(Math.max(rx * 1.25, 5.5 * u), _EYE_CLOSED_HALF * u, c);
    const yl = ey - ryE + 2 * ryE * cv, yLid = (xx) => yl + tn * (-s) * (xx - x);
    const gx = x + look * (3 + 3 * E.sc) * u - s * E.gi * u, gyy = ey + (E.gy * (2.5 + 2 * E.sc) + lookY * 3) * u * (1 - c);
    const R = 30 * u, lidPoly = [[x - R, yLid(x - R)], [x + R, yLid(x + R)], [x + R, ey + R], [x - R, ey + R]];
    const lowY = ey + ryE - 2 * ryE * _cl(E.lw) * 0.9, lowPoly = [[x - R, lowY], [x + R, lowY], [x + R, ey - R], [x - R, ey - R]];
    const body = () => {
      if (E.sc > 0.02) {
        const sx = _lerp(rx, 11 * u, E.sc), sy = _lerp(E.ry * u, 11 * u, E.sc) * (1 - c);
        p.ell(x, ey, sx, Math.max(0.2 * u, sy), WHITE, E.sc * 2.6 * u);
      }
      p.ell(gx, gyy, rx * E.pu, ryE * E.pu, INK, 0);
    };
    p.clip(lidPoly, () => (E.lw > 0.02 ? p.clip(lowPoly, body) : body()));
    const la = Math.max(_sm(cv / 0.18), c);
    if (la > 0.02) p.stroke([[x - lidHalf, yLid(x - lidHalf)], [x + lidHalf, yLid(x + lidHalf)]], lw * la);
    outer = [x + s * lidHalf, yLid(x + s * lidHalf)];
  }
  if (lashes) {
    p.stroke([[outer[0] - s * 4 * u, outer[1] - 2 * u], [outer[0] + s * 1 * u, outer[1] - 6 * u]], 1.8 * u);
    p.stroke([[outer[0] - s * 3 * u, outer[1] + 1 * u], [outer[0] + s * 2.5 * u, outer[1] - 0.5 * u]], 1.6 * u);
  }
  return outer;
};

const _taperLine = (p, pts, w0, w1, col) => {
  for (let i = 0; i < pts.length - 1; i++) { const a = i / (pts.length - 1), b = (i + 1) / (pts.length - 1); taper(p, pts[i], pts[i + 1], _lerp(w0, w1, a), _lerp(w0, w1, b), col); }
};
const _brow = (p, B, x, by, u, s, col) => {
  const a = [x - s * 8.5 * u - s * B.x * u, by + B.i * u], b = [x + s * 8.5 * u, by + B.o * u];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + B.m * u], pts = curve(a, mid, b, 10), w0 = 5 * u * B.t, w1 = 2.5 * u * B.t;
  if (col && col !== INK) { _taperLine(p, pts, w0 + 3.2 * u, w1 + 3.2 * u, INK); _taperLine(p, pts, w0 + 0.6 * u, w1 + 0.6 * u, col); }
  else _taperLine(p, pts, w0, w1, INK);
};

const _mouth = (p, M, mx, my, u, k = 1, ph = 0) => {
  const w = M.w * u * k, n = 18, pw = _lerp(2, 6, M.bx), ex = _lerp(1, 0.5, M.rd);
  const prof = (t) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), pw)), ex);
  const cy = (t) => (M.cl * (1 - t) + M.cr * (1 + t)) * u / 2;
  const wob = (t) => (M.wb ? M.wb * 1.5 * u * Math.sin(t * 7.8 + ph) : 0);
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const t = -1 + (2 * i) / n, pr = prof(t), x = mx + M.sk * u + t * w, c = cy(t) + wob(t);
    up.push([x, my + c * (1 - pr) + M.up * u * pr]); lo.push([x, my + c * (1 - pr) + M.lo * u * pr]);
  }
  const open = (M.lo - M.up) * u, poly = [...up, ...lo.slice().reverse()], lwid = _lerp(4, 3, _sm(open / (4 * u))) * u * M.t;
  if (open > 0.8 * u) {
    p.poly(poly, MOUTH, 0);
    p.clip(poly, () => {
      if (M.th > 0.02) {
        const hh = Math.min(open, M.th * 6 * u), band = [...up, ...up.slice().reverse().map(([x, y]) => [x, y + hh])];
        p.poly(band, WHITE, 0);
        if (M.gr > 0.02) for (const j of [-1, 0, 1]) { const xx = mx + M.sk * u + j * 6 * u * (M.w / 12) * k; p.stroke([[xx, my + M.up * u - 2 * u], [xx, my + M.up * u + hh]], 1.5 * u * M.gr); }
      }
      if (M.tg > 0.02) p.ell(mx + M.sk * u + 2 * u, my + _lerp(M.up, M.lo, 0.78) * u, 0.4 * w * M.tg ** 0.5, Math.max(0.5 * u, 0.3 * open * M.tg), TONGUE, 0);
    });
  }
  p.stroke(up, lwid); if (open > 0.8 * u) { p.stroke(lo, lwid); p.stroke([up[0], lo[0]], lwid); p.stroke([up[n], lo[n]], lwid); }
  if (M.to > 0.02) p.ell(mx + M.sk * u + 6 * u * k, my + (M.lo + 2.5) * u, 3.6 * u * M.to, 4.6 * u * M.to, TONGUE, 2.4 * u);
};

/** the whole front face. ctx: { facing, look, lookY, blink, blinkL, blinkR, brim, moustache, stout, squeeze, browCol, lashes, ph } */
export const faceLive = (p, cx, cy, W, F, ctx = {}) => {
  const u = W / 100, facing = ctx.facing || 0, fx = cx + 7 * u * facing, eyeY = cy;
  const sc = Math.max(F.eye.L.sc, F.eye.R.sc), ex = _lerp(13, 12, _cl(sc)) * u * (ctx.squeeze ?? 1), by = eyeY - (ctx.brim ? 17 : 20) * u;
  const bl = ctx.blink || 0;
  for (const [s, side] of [[-1, "L"], [1, "R"]]) {
    const x = fx + s * ex, cl = Math.max(bl, side === "L" ? ctx.blinkL || 0 : ctx.blinkR || 0);
    _eye(p, F.eye[side], x, eyeY, u, s, ctx.look || 0, ctx.lookY || 0, cl, ctx.lashes);
    _brow(p, F.brow[side], x, by, u, s, ctx.browCol);
    const X = F.fx;
    if (X.tr > 0.03) p.ell(x, eyeY + 6.5 * u, 8 * u * X.tr, 2.4 * u * X.tr, "#c9ebff", 1 * u);
    if (X.tn > 0.02) { const ty = eyeY + (8 + 24 * X.tn) * u; p.stroke([[x + s * 4 * u, eyeY + 7 * u], [x + s * 4.5 * u, ty - 3 * u]], 1.4 * u, "#9fd4ff"); p.ell(x + s * 4.5 * u, ty, 2.6 * u, 3.8 * u, "#9fd4ff", 1.6 * u); }
    if (X.bl > 0.02) p.ell(fx + s * 29 * u, cy + 11 * u, (6 + 2 * X.bl) * u, (3.6 + 1.4 * X.bl) * u, `rgba(255,96,110,${(0.12 + 0.4 * X.bl).toFixed(2)})`, 0);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u, M = F.mouth;
  if (ctx.moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (ctx.stout ? 19 : 15) * u, cy + (ctx.stout ? 10.5 : 15) * u], ctx.stout ? 5.5 * u : 4.5 * u, 1.6 * u, ctx.moustache);
  _mouth(p, M, mx, my, u, 1, ctx.ph || 0);
  if (F.fx.sw > 0.04) { const k = _sm(F.fx.sw / 0.4); p.ell(cx + 40 * u * (facing || 1), cy - 26 * u + 5 * u * F.fx.sw, 3 * u * k, 5 * u * k, "#9fd4ff", 2 * u * k); }
};

// ---------------------------------------------------------------- animation: brows first, then eyes, then mouth
const _q = (v) => Math.round(v * 20) / 20;
/** quantised copy + a short cache key (JSON.stringify(face) gives the key, so card keys stay small and the card only redraws when the face visibly changes) */
const _finish = (f) => {
  const lv = _leaves(f), parts = [];
  for (const k in lv) { const nm = k.split(".").pop(); let v = lv[k]; const c = _CLAMP[nm]; if (c) v = _cl(v, c[0], c[1]); v = _q(v); _setPath(f, k, v); parts.push(v); }
  for (const s of ["L", "R"]) parts.push(f.eye[s].st[0]);
  const key = parts.join(","); Object.defineProperty(f, "toJSON", { value: () => key, enumerable: false }); return f;
};
const _easeBack = (t, s = 1.3) => { t = _cl(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const _CH = { brow: { s: 0, d: 0.7, e: (t) => _easeBack(t, 1.2) }, eye: { s: 1, d: 0.75, e: _sm }, mouth: { s: 2, d: 1, e: _sm }, fx: { s: 2, d: 1.8, e: _sm } };
const _dist = (a, b) => {
  const la = _leaves(a), lb = _leaves(b), sc = { i: 6, o: 6, m: 6, x: 6, cv: 1, sc: 1, lw: 1, rx: 4, ry: 4, sl: 15, up: 6, lo: 6, cl: 6, cr: 6, w: 6, th: 1, bl: 1, sw: 1, tr: 1 };
  let s = 0, n = 0; for (const k in la) { const nm = k.split(".").pop(); if (sc[nm]) { s += Math.abs(la[k] - lb[k]) / sc[nm]; n++; } } return s / Math.max(1, n) * 6;
};
const _blinkNat = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };

/** Animated face for one character.
 *    const lola = T.faceTrack([
 *      { f: 0,   mix: { neutral: 1 } },
 *      { f: 120, mix: { surprise: 0.3, worry: 0.3 } },                       // a bit surprised AND a bit worried
 *      { f: 150, mix: { tender: 0.6, sadness: 0.25 }, set: { mouth: { sk: 1 } } },
 *    ], { seed: 3 });
 *    const fl = lola(f);   // per frame -> { face, blink, blinkL, blinkR, headTilt, headDy }   (use T.withFace(base, fl))
 *  A key moves the face starting AT its frame f: brows first, eyes 1-2 frames later, mouth 2-4 frames later, fx last.
 *  If an eye changes style (round <-> arc <-> squeeze <-> spiral) the swap happens at the middle of a forced blink, and the head hops a little.
 *  Key options: dur (frames, default 10), snap: true (startle: 4 frames, 1-frame stagger, overshoot), lag (frames between stages).
 *  Track options: seed, dur, lag, life (idle drift of brows/mouth, default 0.35 u), natural: false (no random blinks). */
export const faceTrack = (keys, opt = {}) => {
  const seed = opt.seed ?? 3, life = opt.life ?? 0.35;
  const K = keys.slice().sort((a, b) => a.f - b.f).map((k) => {
    const snap = !!k.snap, D = k.dur ?? (snap ? 4 : opt.dur ?? 10), lag = k.lag ?? (snap ? 1 : opt.lag ?? 2);
    const face = resolveFace(k.face ? { face: k.face, set: k.set } : k.mix ? { mix: k.mix, set: k.set } : { expr: k.expr || "neutral", set: k.set });
    return { f: k.f, D, lag, snap, face, lv: _leaves(face) };
  });
  const names = Object.keys(K[0].lv), chOf = (nm) => (nm.startsWith("brow") ? "brow" : nm.startsWith("eye") ? "eye" : nm.startsWith("mouth") ? "mouth" : "fx");
  // eye-style swap frames + head hops
  const swaps = [];
  for (let j = 1; j < K.length; j++) {
    const a = K[j - 1].face, b = K[j].face, ch = _CH.eye, k = K[j];
    const swF = Math.round(k.f + ch.s * k.lag + 0.4 * ch.d * k.D);
    const sideChange = { L: a.eye.L.st !== b.eye.L.st, R: a.eye.R.st !== b.eye.R.st };
    const amp = _cl(_dist(a, b) * 1.1 + (sideChange.L || sideChange.R ? 0.45 : 0), 0, 1.2);
    swaps.push({ j, swF, sideChange, amp: amp < 0.18 ? 0 : amp, sg: (j + seed) % 2 ? 1 : -1 });
  }
  return (f) => {
    const out = _clone(K[0].face);
    for (const nm of names) {
      const ch = _CH[chOf(nm)]; let v = K[0].lv[nm];
      for (let j = 1; j < K.length; j++) {
        const k = K[j], s = k.f + ch.s * k.lag, d = Math.max(1, ch.d * k.D);
        const t = (f - s) / d; if (t <= 0) break;
        const e = k.snap && chOf(nm) !== "brow" && chOf(nm) !== "fx" ? _easeBack(t, 1.8) : ch.e(t);
        v = _lerp(v, k.lv[nm], t >= 1 ? (k.snap ? e : 1) : e);
      }
      _setPath(out, nm, v);
    }
    // eye style: switch at the swap frame; forced blink per side centred on it
    let blinkL = 0, blinkR = 0, stL = K[0].face.eye.L.st, stR = K[0].face.eye.R.st, dy = 0, tilt = 0;
    for (const sw of swaps) {
      if (f >= sw.swF) { stL = K[sw.j].face.eye.L.st; stR = K[sw.j].face.eye.R.st; }
      const c = _cl(1 - Math.abs(f - sw.swF) / 2.5);
      if (sw.sideChange.L) blinkL = Math.max(blinkL, c); if (sw.sideChange.R) blinkR = Math.max(blinkR, c);
      const tau = f - sw.swF;
      if (sw.amp && tau >= 0 && tau < 20) { dy += -sw.amp * 20 * Math.sin(0.8 * tau) * Math.exp(-0.3 * tau); tilt += sw.sg * sw.amp * 2.2 * Math.sin(0.55 * tau) * Math.exp(-0.25 * tau); }
    }
    out.eye.L.st = stL; out.eye.R.st = stR;
    if (life) { const a = f * 0.043 + seed * 1.7, b = f * 0.031 + seed * 0.9; for (const s of ["L", "R"]) { out.brow[s].i += life * Math.sin(a + (s === "L" ? 0 : 0.8)); out.brow[s].o += life * 0.7 * Math.sin(b + (s === "L" ? 0.4 : 1.2)); } out.mouth.cl += life * 0.6 * Math.sin(b); out.mouth.cr += life * 0.6 * Math.sin(b + 1); }
    const nat = opt.natural === false ? 0 : _blinkNat(f, seed);
    return { face: _finish(out), blink: Math.round(nat * 4) / 4, blinkL: Math.round(blinkL * 4) / 4, blinkR: Math.round(blinkR * 4) / 4, headTilt: _q(tilt), headDy: Math.round(dy) };
  };
};

/** merge a faceTrack frame into romanFront opts:  T.romanFront(p, 'lola', T.withFace({ seed: 3, L: 'hang', ...idle(f, 3) }, fl)) */
export const withFace = (base, fl) => ({
  ...base, face: fl.face, blink: Math.max(base.blink || 0, fl.blink), blinkL: fl.blinkL, blinkR: fl.blinkR,
  headTilt: (base.headTilt || 0) + fl.headTilt, headDy: (base.headDy || 0) + fl.headDy,
});
// ================= wrapped clothing, lit cloth, hair/hats, gripping hands =================
// Concatenated into toon.js BEFORE roman.js (uses Pen, mul, mix, INK, curve, rotAbout from toon.ts and SCENE from roman.js at draw time).
//
// Idea: the silhouette stays flat and faces the camera, but everything painted on it lives on an invisible round body underneath,
// addressed by (th, y): th = angle around the body (0 = centre front, +PI/2 = the character's side on screen right when facing us,
// PI = centre back), y = design-canvas height. Body yaw is simply added to th, so details slide sideways, squash near the edge and
// disappear round the back. Nothing is mirrored and nothing pops.

const CL_HP = Math.PI / 2;
const clWrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clBounds = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1 }; };
const clNorm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/** round surface under a silhouette polygon. yaw in degrees (any value). */
const clSurface = (pts, yaw) => {
  const B = clBounds(pts), psi = rad(yaw), H = B.y1 - B.y0, sag = 0.045 * H;
  const span = (y) => {
    const yy = Math.max(B.y0 + 0.03 * H, Math.min(B.y1 - 0.03 * H, y)); let l = 1e9, r = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) { const x = ax + (bx - ax) * (yy - ay) / (by - ay); l = Math.min(l, x); r = Math.max(r, x); }
    }
    return l > r ? [B.x0, B.x1] : [l, r];
  };
  // phi = angle as seen by the camera (already includes yaw). Horizontal things droop toward the viewer, which reads as round.
  const proj = (phi, y) => { const [l, r] = span(y); return [(l + r) / 2 + (r - l) / 2 * Math.sin(phi), y + sag * (Math.cos(phi) - 0.5)]; };
  return { B, psi, proj, at: (th, y) => proj(clWrap(th + psi), y) };
};

const clDense = (pts, close, n = 10) => {
  const out = [], m = close ? pts.length : pts.length - 1;
  for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
  if (!close) out.push(pts[pts.length - 1]);
  return out;
};
/** filled cloth piece (pocket, tie, apron, collar) given as [[th, y], ...]; narrower than PI. Squashes against the edge, hides behind the back. */
const clPatch = (p, S, pts, fill, ol = 0) => {
  const tc = pts.reduce((s, q) => s + q[0], 0) / pts.length, pc = clWrap(tc + S.psi);
  const d = clDense(pts, true).map(([t, y]) => [pc + (t - tc), y]);
  if (d.every(([f]) => f >= CL_HP) || d.every(([f]) => f <= -CL_HP)) return;
  const out = d.map(([f, y]) => S.proj(Math.max(-CL_HP, Math.min(CL_HP, f)), y));
  p.poly(out, fill, ol); return out;
};
/** seam / stripe / belt edge: only the part on the near side is drawn */
const clLine = (p, S, pts, w, col = INK) => {
  let run = [];
  const flush = () => { if (run.length > 1) p.stroke(run, w, col); run = []; };
  for (const [t, y] of clDense(pts, false, 24)) { const f = clWrap(t + S.psi); if (Math.abs(f) <= CL_HP) run.push(S.proj(f, y)); else flush(); }
  flush();
};
/** button / badge: an ellipse that narrows as it nears the edge */
const clButton = (p, S, th, y, r, fill, u) => {
  const f = clWrap(th + S.psi), k = Math.cos(f); if (k < 0.08) return;
  const [x, yy] = S.proj(f, y);
  p.poly(ellPts(x, yy, r * k, r, 0, 360, 0, 14), fill, 1.3 * u);
  p.dot(x - 0.3 * r * k, yy - 0.3 * r, 0.25 * r, "#ffffffaa");
};
/** a fold: a soft dark crease with a thin light lip just beside it */
const clFold = (p, S, a, b, u, k = 1) => {
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5 * u];
  const g = p.g; g.save(); g.globalAlpha = 0.34 * k; clLine(p, S, [a, mid, b], 2.2 * u, "#2a1430");
  g.globalAlpha = 0.4 * k; clLine(p, S, [[a[0], a[1] - 2.6 * u], [mid[0], mid[1] - 2.6 * u], [b[0], b[1] - 2.6 * u]], 1.2 * u, "#fffaf0"); g.restore();
};

const clHexRgb = (hex) => {
  const h = (hex || '#fff7e6').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** shade a whole garment as a round form with the SCENE sun light: lit side tinted by SCENE.sunCol, rich shadow side, soft sheen, thin edge highlight. */
const clLightCloth = (p, pts, u, o = {}) => {
  const g = p.g, B = clBounds(pts), k = o.k ?? 1, night = SCENE.night || 0;
  const [sr, sg, sb] = clHexRgb(SCENE.sunCol);
  let [Lx, Ly, Lz] = SCENE.dir;
  if (o.ang) { const a = rad(o.ang), ca = Math.cos(a), sa = Math.sin(a); [Lx, Ly] = [Lx * ca - Ly * sa, Lx * sa + Ly * ca]; }
  const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, hw = (B.x1 - B.x0) / 2;
  p.clip(pts, () => {
    const [ax, ay] = p.P(B.x0, cy), [bx, by] = p.P(B.x1, cy), gr = g.createLinearGradient(ax, ay, bx, by);
    for (let i = 0; i <= 12; i++) {
      const s = -1 + i / 6, c = Math.sqrt(Math.max(0, 1 - s * s)), lit = s * Lx + c * Lz * 0.75;
      const a = lit > 0.36 ? Math.min(0.26, (lit - 0.36) * 0.48) : Math.min(0.56, (0.36 - lit) * 0.56);
      gr.addColorStop(i / 12, lit > 0.36 ? `rgba(${sr},${sg},${sb},${a * k * (1 - night * 0.35)})` : `rgba(26,14,50,${a * k})`);
    }
    p.path(pts, true); g.fillStyle = gr; g.fill();
    // hem side falls slightly into shade
    const [tx, ty] = p.P(cx, B.y0), [ux, uy] = p.P(cx, B.y1), v = g.createLinearGradient(tx, ty, ux, uy);
    v.addColorStop(0, `rgba(${sr},${sg},${sb},${0.09 * Math.max(0, Ly) * k})`); v.addColorStop(0.55, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(26,14,50,${0.20 * k})`);
    p.path(pts, true); g.fillStyle = v; g.fill();
    // soft sheen where the half vector meets the round body
    const h = clNorm([Lx, Ly, Lz + 1]);
    if (h[2] > 0.05) {
      const [sx, sy] = p.P(cx + h[0] * hw * 0.9, cy - (B.y1 - B.y0) * 0.16), r = hw * 0.62, sh = g.createRadialGradient(sx, sy, 0, sx, sy, r);
      sh.addColorStop(0, `rgba(${sr},${sg},${sb},${0.24 * k * SCENE.amt * (1 - night * 0.45)})`); sh.addColorStop(1, `rgba(${sr},${sg},${sb},0)`); g.fillStyle = sh; g.fillRect(sx - r, sy - r, 2 * r, 2 * r);
    }
  });
};
/** thin highlight just inside the edge that faces the light. Draw after the ink ring. */
const clEdge = (p, pts, u, inset = 4.2, col = null) => {
  const [sr, sg, sb] = clHexRgb(SCENE.sunCol);
  const edgeCol = col || `rgba(${sr},${sg},${sb},${0.88 - (SCENE.night || 0) * 0.35})`;
  const [Lx, Ly] = SCENE.dir, l = Math.hypot(Lx, Ly); if (l < 0.05) return;
  const dx = Lx / l, dy = -Ly / l, n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], q = pts[i], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = a[0] - b[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    const w = (nx * dx + ny * dy - 0.52) / 0.48; if (w <= 0) continue;
    const q2 = pts[(i + 1) % n];
    p.stroke([[q[0] - nx * inset * u, q[1] - ny * inset * u], [q2[0] - nx * inset * u, q2[1] - ny * inset * u]], 2.1 * u * w, edgeCol);
  }
};
/** a sleeve / leg: tube lit on the side that faces the light (optional plum ink rim for crisp 2D cartoon separation) */
const clTube = (p, path, w, col, u, ink = false) => {
  if (ink) p.stroke(path, w + 2.8 * u, INK);
  p.stroke(path, w, col);
  const [Lx, Ly] = SCENE.dir, l = Math.hypot(Lx, Ly) || 1, ox = (Lx / l) * w * 0.26, oy = (-Ly / l) * w * 0.26;
  const g = p.g; g.save(); g.globalAlpha = 0.62;
  p.stroke(path.map(([x, y]) => [x - ox, y - oy]), w * 0.44, mul(col, [0.58, 0.56, 0.70]));
  g.globalAlpha = 0.72 * (1 - (SCENE.night || 0) * 0.35); p.stroke(path.map(([x, y]) => [x + ox, y + oy]), w * 0.22, mix(col, SCENE.sunCol || "#fff6e6", 0.58)); g.restore();
};

// ---------------- head-mounted things: redrawn from the head's own tilt (ang) and turn (yaw) on every draw ----------------
/** scene light expressed in the tilted head's local canvas coords (x right, y DOWN), so highlights stay where the light is while hats lean */
const clHeadLight = (ang) => { const L = SCENE.dir, A = -rad(ang), c = Math.cos(A), s = Math.sin(A); return [L[0] * c + L[1] * s, L[0] * s - L[1] * c, L[2]]; };
const clShadeHead = (p, shape, cx, cy, R, ang, u, gloss) => {
  const [lx, ly] = clHeadLight(ang), l = Math.hypot(lx, ly) || 1, dx = lx / l, dy = ly / l, g = p.g;
  const [sr, sg, sb] = clHexRgb(SCENE.sunCol);
  const night = SCENE.night || 0;
  p.clip(shape, () => {
    const [ax, ay] = p.P(cx + dx * R, cy + dy * R), [bx, by] = p.P(cx - dx * R, cy - dy * R), gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, `rgba(${sr},${sg},${sb},${0.24 * (1 - night * 0.35)})`); gr.addColorStop(0.42, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(24,14,48,0.52)");
    p.path(shape, true); g.fillStyle = gr; g.fill();
    const a = Math.atan2(dy, dx), arc = [];
    for (let i = -9; i <= 9; i++) { const t = a + i * 0.07; arc.push([cx + Math.cos(t) * R * gloss, cy + Math.sin(t) * R * gloss]); }
    g.save(); g.globalAlpha = 0.48 * (1 - night * 0.25); p.stroke(arc.slice(2, 17), 6 * u, SCENE.sunCol || "#fffaf0"); g.globalAlpha = 0.85 * (1 - night * 0.2); p.stroke(arc.slice(5, 14), 2.5 * u, "#ffffff"); g.restore();
  });
};
/** meridian over the crown at angle th from the face: used for cap seams and the hair parting */
const clMeridian = (p, H, cx, hc, th, psi, y0, y1, w, col) => {
  const f = clWrap(th + psi); if (Math.abs(f) > CL_HP) return;
  const top = hc - H.b * 1.05, pts = [];
  for (let i = 0; i <= 12; i++) { const y = y0 + (y1 - y0) * i / 12, t = Math.max(0, Math.min(1, (hc - y) / (hc - top))); pts.push([cx + H.a * 1.04 * Math.sin(f) * Math.sqrt(1 - t * t), y]); }
  p.stroke(pts, w, col);
};
/** contiguous run of head-outline points above a (possibly uneven) hairline, pushed slightly outward */
const clCrown = (hp, cx, hc, keep, k) => {
  const n = hp.length, ok = hp.map(([x, y]) => keep(x, y));
  const s = Math.max(0, ok.findIndex((v, i) => v && !ok[(i + n - 1) % n])), out = [];
  const add = ([x, y]) => out.push([cx + (x - cx) * k, hc + (y - hc) * k]);
  // exact point where the hairline crosses the outline, so the ends glide instead of snapping from vertex to vertex
  const cross = (a, b) => { let lo = 0, hi = 1; const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], inA = keep(a[0], a[1]); for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, q = at(m); if (keep(q[0], q[1]) === inA) lo = m; else hi = m; } return at((lo + hi) / 2); };
  for (let i = 0; i < n; i++) {
    const j = (s + i) % n, prev = (j + n - 1) % n, next = (j + 1) % n;
    if (!ok[j]) continue;
    if (!ok[prev]) add(cross(hp[prev], hp[j]));
    add(hp[j]);
    if (!ok[next]) add(cross(hp[j], hp[next]));
  }
  return out;
};
const clHair = (p, col, H, hp, cx, hc, ang, yaw, ow, thick) => {
  const psi = rad(yaw), u = H.a / 50, cut = hc - H.b + 0.3 * 2 * H.b;
  if (Math.abs(clWrap(psi)) > rad(100)) { // seen from behind: hair covers the head
    const back = hp.map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * (y > hc ? 0.82 : 1.05)]);
    p.poly(back, col, 0); clShadeHead(p, back, cx, hc, H.a * 1.05, ang, u, 0.68); p.inkRing(back, ow, thick);
    clMeridian(p, H, cx, hc, Math.PI, psi, hc - H.b, hc, 1.4 * u, mul(col, [0.68, 0.66, 0.72])); return;
  }
  // the side turned away from the face shows more hair: the hairline drops there, continuously with yaw
  const arc = clCrown(hp, cx, hc, (x, y) => y < cut + Math.max(0, -((x - cx) / H.a) * Math.sin(psi)) * 0.75 * H.b, 1.045);
  if (arc.length < 3) return;
  const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
  for (let i = 1; i < 8; i++) { const t = i / 8; arc.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4.5 * u * Math.sin(t * 7 * Math.PI + psi * 4) - 5 * u * Math.sin(t * Math.PI)]); }
  p.poly(arc, col, 0);
  clShadeHead(p, arc, cx, hc, H.a * 1.05, ang, u, 0.8);
  p.inkRing(arc, ow, thick);
  const dk = mul(col, [0.68, 0.66, 0.72]);
  clMeridian(p, H, cx, hc, 0.38, psi, hc - H.b * 0.98, cut - 3 * u, 1.6 * u, dk);          // parting
  for (const th of [-1.2, -0.45, 1.0, 1.9, -2.2]) clMeridian(p, H, cx, hc, th, psi, hc - H.b * 0.9, cut - 8 * u, 1.1 * u, dk);
};
const clCap = (p, col, H, hp, cx, hc, ang, yaw, ow, thick) => {
  const psi = rad(yaw), u = H.a / 50, cut = hc - H.b + 0.21 * 2 * H.b, s = Math.sin(psi), c = Math.cos(psi);
  const dome = clCrown(hp, cx, hc, (x, y) => y < cut, 1.07);
  if (dome.length < 3) return;
  const [x0, y0] = dome[dome.length - 1], [x1, y1] = dome[0];
  for (let i = 1; i < 10; i++) { const t = i / 10; dome.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 5 * u * Math.sin(t * Math.PI)]); }
  const dk = mul(col, [0.72, 0.68, 0.78]);
  const brim = () => { // swings round the head with the turn; foreshortens side-on, hidden behind the head from the back
    const bx = cx + s * H.a * 0.78, w = H.a * (0.5 + 0.34 * Math.abs(c)) * (c < 0 ? Math.max(0, 1 + c * 1.4) : 1);
    if (w < 2) return;
    const top = [], bot = [], by = cut + 2.5 * u;
    for (let i = 0; i <= 16; i++) { const t = i / 16 * 2 - 1, x = bx + t * w; top.push([x, by + 3 * u * (1 - t * t)]); bot.push([x, by + 3 * u * (1 - t * t) + (2 + 3.5 * Math.max(0, c)) * u * Math.sqrt(1 - t * t)]); }
    const shape = [...top, ...bot.reverse()];
    p.poly(shape, mul(col, [0.82, 0.8, 0.86]), 0); clShadeHead(p, shape, bx, by, w, ang, u, 0.7); p.inkRing(shape, ow * 0.85, thick);
  };
  p.poly(dome, col, 0);
  clShadeHead(p, dome, cx, hc - H.b * 0.45, H.a * 1.05, ang, u, 0.72);
  for (const th of [-0.75, 0, 0.75, -2.3, 2.3]) clMeridian(p, H, cx, hc, th, psi, hc - H.b * 1.02, cut + 2 * u, 1.4 * u, dk);
  p.inkRing(dome, ow, thick);
  p.poly(ellPts(cx + s * H.a * 0.1, hc - H.b * 1.075, 5 * u, 3.5 * u, 0, 360, 0, 14), dk, 1.6 * u);
  brim();
};

// ---------------- hands that grip a real object ----------------
/** two-bone IK: shoulder s -> target t with upper/lower length L each. Returns [s, elbow, hand, missPx]. */
const clReach = (s, t, L, side) => {
  let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy) || 1, l = L;
  if (d > 2 * l) l = Math.min(L * 1.3, d / 2);
  const miss = Math.max(0, d - 2 * l);
  if (miss > 0) { t = [s[0] + dx / d * 2 * l, s[1] + dy / d * 2 * l]; dx = t[0] - s[0]; dy = t[1] - s[1]; d = 2 * l; }
  const h = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2)), mx = s[0] + dx / 2, my = s[1] + dy / 2, nx = -dy / d, ny = dx / d;
  const a = [mx + nx * h, my + ny * h], b = [mx - nx * h, my - ny * h], score = (e) => side * (e[0] - mx) + 0.6 * (e[1] - my); // elbow out and down
  return [s, score(a) > score(b) ? a : b, t, miss];
};
/** fingers wrapped round a bar at (x, y); axis = screen angle of the bar in degrees. part 'palm' goes on the body card (behind the prop), 'fingers' on the front card. */
const clGrip = (p, x, y, axis, u, part) => {
  const A = rad(axis), ax = Math.cos(A), ay = Math.sin(A), nx = -ay, ny = ax, [Lx, Ly] = SCENE.dir;
  if (part === "palm") { p.dot(x, y, 6.2 * u); return; }
  for (let i = -1.5; i <= 1.5; i++) {
    const cx = x + ax * i * 3.3 * u, cy = y + ay * i * 3.3 * u, f = [[cx - nx * 4.6 * u, cy - ny * 4.6 * u], [cx + nx * 4.6 * u, cy + ny * 4.6 * u]];
    p.stroke(f, 4.4 * u, "#e8e4f0"); p.stroke(f, 3 * u, INK);
    p.dot(cx + Math.sign(Lx || 1) * u, cy - Math.sign(Ly || 1) * u, 0.55 * u, "#ffffffcc");
  }
};
// ================= 3D articulated skeleton + 2-bone IK + planted-foot locomotion =================
// Concatenated into toon.js AFTER cloth.js and BEFORE roman.js.
// Every character moves through 3D space (metres, +x right, +y up, +z toward camera) with real hips, waist, chest,
// neck, head, shoulders, elbows, hands, knees, ankles, and feet. On every frame the solved 3D skeleton is projected
// into the character's 2D drawing plane and redrawn fresh as clean 2D cartoon art (no character sheets, no sliding feet).

// ---- 3D vector helpers (sk-prefixed to avoid collisions in concatenated toon.js) ----
const skV = (x = 0, y = 0, z = 0) => [x, y, z];
const skAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const skSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const skSc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const skDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const skCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const skLen = (a) => Math.hypot(a[0], a[1], a[2]);
const skNorm = (a, fb = [0, 1, 0]) => { const l = skLen(a); return l > 1e-6 ? [a[0] / l, a[1] / l, a[2] / l] : fb; };
const skLerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const skClamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const skSmooth = (t) => { t = skClamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const skWrapDeg = (d) => ((d + 180) % 360 + 360) % 360 - 180;
const skLerpDeg = (a, b, t) => a + skWrapDeg(b - a) * t;

/** Orthonormal character frame from Euler angles (degrees):
 *  yaw: 0 = facing +z (toward camera), +90 = facing +x (screen right), -90 = -x, 180 = away (-z).
 *  pitch: + = lean forward toward fwd, - = lean backward.
 *  roll: + = tilt toward +side (clockwise on screen when facing camera). */
const skBasis = (yawDeg = 0, pitchDeg = 0, rollDeg = 0) => {
  const y = rad(yawDeg), p = rad(pitchDeg), r = rad(rollDeg);
  const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
  // Start with yaw around world Y: side = [cy, 0, -sy], up = [0, 1, 0], fwd = [sy, 0, cy]
  const s0 = [cy, 0, -sy], u0 = [0, 1, 0], f0 = [sy, 0, cy];
  // Pitch forward around side axis: up leans toward fwd, fwd dips down
  const u1 = skAdd(skSc(u0, cp), skSc(f0, sp));
  const f1 = skSub(skSc(f0, cp), skSc(u0, sp));
  // Roll around fwd axis: up tilts toward side, side dips down
  const up = skAdd(skSc(u1, cr), skSc(s0, sr));
  const side = skSub(skSc(s0, cr), skSc(u1, sr));
  return { side: skNorm(side), up: skNorm(up), fwd: skNorm(f1) };
};

/** Default character anatomical proportions in metres (at s = 1, matching 2.25 m card with 600x1000 design units). */
export const SKEL_DIM = {
  scaleM: 2.25 / 1000, // 1 design unit in metres
  thigh: 0.39,         // hip -> knee
  shin: 0.39,          // knee -> ankle
  ankleH: 0.03,        // sole -> ankle
  footFwd: 0.085,      // ankle -> toe tip
  footBack: 0.032,     // ankle -> heel back
  hipHalfW: 0.088,     // pelvis center -> hip socket
  spine: 0.45,         // pelvis center -> chest center
  neck: 0.075,         // chest -> chin pivot
  headR: 0.27,         // chin pivot -> head center
  shHalfW: 0.175,      // chest center -> shoulder socket
  upperArm: 0.255,     // shoulder -> elbow
  forearm: 0.255,      // elbow -> wrist/hand
};

/** Compute proportions scaled by character scale `s` and stoutness. */
const skDim = (s = 1, stout = false) => {
  const k = s || 1, w = stout ? 1.12 : 1;
  return {
    thigh: SKEL_DIM.thigh * k,
    shin: SKEL_DIM.shin * k,
    ankleH: SKEL_DIM.ankleH * k,
    footFwd: SKEL_DIM.footFwd * k,
    footBack: SKEL_DIM.footBack * k,
    hipHalfW: SKEL_DIM.hipHalfW * k * w,
    spine: SKEL_DIM.spine * k * (stout ? 1.03 : 1),
    neck: SKEL_DIM.neck * k,
    headR: SKEL_DIM.headR * k,
    shHalfW: SKEL_DIM.shHalfW * k * w,
    upperArm: SKEL_DIM.upperArm * k,
    forearm: SKEL_DIM.forearm * k,
    standHipY: (SKEL_DIM.thigh + SKEL_DIM.shin) * 0.968 * k + SKEL_DIM.ankleH * k,
  };
};

/** Analytical 3D 2-bone IK solver.
 *  Solves root -> mid -> end so `mid` bends cleanly toward `poleDir` with zero flipping.
 *  Returns { mid, end, miss, stretched }. */
export const solveIK3D = (root, target, L1, L2, poleDir, maxStretch = 1.0) => {
  const v = skSub(target, root);
  let d = skLen(v);
  let l1 = L1, l2 = L2;
  const maxReach = (L1 + L2) * 0.996;
  let miss = 0;
  if (d > maxReach) {
    const stretchMax = maxReach * Math.max(1, maxStretch);
    if (d <= stretchMax && maxStretch > 1) {
      const k = d / maxReach;
      l1 *= k; l2 *= k;
    } else {
      miss = d - stretchMax;
      const k = stretchMax / maxReach;
      l1 *= k; l2 *= k;
      d = stretchMax;
    }
  }
  const minD = Math.max(0.015, Math.abs(l1 - l2) + 0.008);
  const dir = skNorm(v, [0, -1, 0]);
  const dc = Math.max(minD, d);
  const cosA = skClamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const along = l1 * cosA;
  const perp = l1 * Math.sqrt(Math.max(0, 1 - cosA * cosA));
  // Orthogonalize pole vector against root->target axis
  let p = skSub(poleDir, skSc(dir, skDot(poleDir, dir)));
  if (skLen(p) < 1e-4) {
    // Stable fallback perpendicular to dir
    const alt = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    p = skCross(dir, alt);
  }
  const bend = skNorm(p);
  const mid = skAdd(skAdd(root, skSc(dir, along)), skSc(bend, perp));
  const end = skAdd(root, skSc(dir, d));
  return { mid, end, miss };
};

/** Named arm gestures expressed in chest-local 3D space (normalized to arm reach L = upperArm + forearm).
 *  Returns { rel: [sideMul, upMul, fwdMul], elbowOut, elbowBack, finger, thumb, swirl } */
const skArmGesture = (name, side, opts = {}) => {
  const wv = opts.wv || 0;
  switch (name) {
    case "point":  return { rel: [0.58 * side, 0.05, 0.72], elbowBack: 0.4, elbowOut: 0.5, finger: true };
    case "up":     return { rel: [0.35 * side, 0.92, 0.14], elbowBack: 0.25, elbowOut: 0.65 };
    case "wave":   return { rel: [(0.56 + 0.16 * Math.sin(wv)) * side, 0.76, 0.28], elbowBack: 0.3, elbowOut: 0.85 };
    case "hip":    return { rel: [0.32 * side, -0.52, 0.08], elbowBack: 0.15, elbowOut: 1.0 };
    case "belly":  return { rel: [0.06 * side, -0.58, 0.34], elbowBack: 0.55, elbowOut: 0.55 };
    case "temple": return { rel: [0.22 * side, 0.48, 0.2], elbowBack: 0.2, elbowOut: 0.95, swirl: true };
    case "lift":   return { rel: [0.24 * side, 0.88, 0.25], elbowBack: 0.35, elbowOut: 0.6 };
    case "shield": return { rel: [0.16 * side, -0.32, 0.44], elbowBack: 0.65, elbowOut: 0.45 };
    case "cross":  return { rel: [-0.26 * side, -0.34, 0.36], elbowBack: 0.6, elbowOut: 0.5 };
    case "reach":  {
      const lf = opts.lift || 0;
      return { rel: [0.22 * side, 0.05 + 0.52 * lf, 0.88 - 0.18 * lf], elbowBack: 0.45, elbowOut: 0.4 };
    }
    case "cheek":  return { rel: [0.22 * side, 0.28, 0.24], elbowBack: 0.3, elbowOut: 0.85 };
    case "thumb":  return { rel: [0.46 * side, 0.08, 0.52], elbowBack: 0.45, elbowOut: 0.55, thumb: true };
    case "spear":  return { rel: [0.34 * side, -0.18, 0.32], elbowBack: 0.6, elbowOut: 0.45 };
    case "lap":    return { rel: [0.14 * side, -0.52, 0.46], elbowBack: 0.65, elbowOut: 0.35 };
    case "carry":  return { rel: [0.22 * side, -0.26, 0.56], elbowBack: 0.7, elbowOut: 0.4 };
    case "prop":   return { rel: [0.42 * side, -0.22, 0.22], elbowBack: 0.3, elbowOut: 0.9 };
    case "pillow": return { rel: [0.28 * side, 0.42, 0.18], elbowBack: 0.3, elbowOut: 0.85 };
    case "hang":
    default:       return { rel: [0.16 * side, -0.88, 0.08], elbowBack: 0.75, elbowOut: 0.35 };
  }
};

/** Built-in full-body action templates in character-local 3D space (metres at s=1).
 *  Every template returns hip offset/rotations, chest lean/twist, head angles, and L/R foot + arm targets.
 *  All values scale automatically with character scale `s`. */
export const ACTIONS = {
  /** Natural relaxed standing with subtle organic life (never a stiff statue). */
  stand(p = {}) {
    const f = p.f ?? 0, seed = p.seed ?? 1, sway = Math.sin((f + seed * 11) * 0.055);
    const breath = Math.sin((f + seed * 7) * 0.11);
    const weight = p.weight ?? 0.15 * sway; // subtle hip weight shift
    return {
      action: "stand",
      hipPos: [weight * 0.03, -0.008 + 0.006 * breath, 0],
      pelvisPitch: p.pelvisPitch ?? 0,
      pelvisRoll: (p.pelvisRoll ?? 0) + weight * 2.5,
      chestPitch: (p.lean ?? 0) + 1.5 * breath,
      chestRoll: (p.tilt ?? 0) - weight * 2.0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? 0) - 1.0 * breath,
      headTilt: (p.headTilt ?? 0) + 1.4 * Math.sin((f + seed * 5) * 0.04 + 1),
      footL: { pos: [-0.095, 0, 0.01], pitch: 0, planted: true },
      footR: { pos: [0.095, 0, -0.01], pitch: 0, planted: true },
      armL: p.L ?? "hang",
      armR: p.R ?? "hang",
    };
  },

  /** Sitting naturally on a chair, stool, bench, or jeepney seat.
   *  seatY: height of seat surface in metres (default 0.44). slouch: forward/back lean (deg). */
  sit(p = {}) {
    const f = p.f ?? 0, seed = p.seed ?? 1, seatY = p.seatY ?? 0.44;
    const breath = Math.sin((f + seed * 9) * 0.09);
    const cross = p.cross ?? 0; // optional crossed ankle
    return {
      action: "sit",
      hipYAbs: seatY + 0.04,
      hipPos: [0, 0, -0.05],
      pelvisPitch: p.pelvisPitch ?? -6,
      pelvisRoll: p.pelvisRoll ?? 0,
      chestPitch: (p.lean ?? 4) + 1.5 * breath,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? -2) - 1.2 * breath,
      headTilt: (p.headTilt ?? 0) + 1.2 * Math.sin((f + seed * 3) * 0.045),
      footL: { pos: [-0.11 + cross * 0.06, 0, 0.34], pitch: 0, planted: true },
      footR: { pos: [0.11 - cross * 0.04, cross ? 0.04 : 0, 0.34 + cross * 0.05], pitch: cross ? -12 : 0, planted: !cross },
      armL: p.L ?? "lap",
      armR: p.R ?? "lap",
    };
  },

  /** Animated sit-down (u: 0 = standing -> 1 = seated) or stand-up (pass u = 1 - t). */
  sitDown(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0, 0, 1), seatY = p.seatY ?? 0.44;
    const e = skSmooth(u);
    const leanPeak = Math.sin(u * Math.PI); // lean forward during weight transfer!
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const targetHipY = seatY + 0.04;
    return {
      action: "sitDown",
      hipYAbs: standHipY + (targetHipY - standHipY) * e,
      hipPos: [0, 0, -0.05 * e - 0.04 * leanPeak],
      pelvisPitch: 12 * leanPeak - 6 * e,
      pelvisRoll: 0,
      chestPitch: (p.lean ?? 0) + 22 * leanPeak + 4 * e,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? 0) - 12 * leanPeak,
      headTilt: p.headTilt ?? 0,
      // Feet stay 100% planted at z = 0.34 in front of the stool while hips move back onto the seat (z = -0.05)!
      hipPos: [0, 0, 0.30 * (1 - e) - 0.05 * e + 0.04 * leanPeak],
      footL: { pos: [-0.11, 0, 0.34], pitch: 0, planted: true },
      footR: { pos: [0.11, 0, 0.34], pitch: 0, planted: true },
      armL: p.L ?? (leanPeak > 0.3 ? { sh: 26 * leanPeak, el: 35, fwd: 0.45 * leanPeak } : (e > 0.5 ? "lap" : "hang")),
      armR: p.R ?? (leanPeak > 0.3 ? { sh: 26 * leanPeak, el: 35, fwd: 0.45 * leanPeak } : (e > 0.5 ? "lap" : "hang")),
    };
  },

  /** Deep crouch / squat (inspecting the floor, hiding, getting ready to lift). */
  crouch(p = {}) {
    const depth = skClamp(p.depth ?? 1, 0, 1), f = p.f ?? 0, breath = Math.sin(f * 0.12);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const lowHipY = 0.30;
    return {
      action: "crouch",
      hipYAbs: standHipY + (lowHipY - standHipY) * depth + 0.008 * breath,
      hipPos: [0, 0, -0.09 * depth],
      pelvisPitch: 22 * depth,
      pelvisRoll: p.pelvisRoll ?? 0,
      chestPitch: (p.lean ?? 26 * depth) + 2 * breath,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? -18 * depth),
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.13, 0, 0.04], pitch: 8 * depth, planted: true },
      footR: { pos: [0.13, 0, -0.03], pitch: 8 * depth, planted: true },
      armL: p.L ?? { rel: [-0.24, -0.45, 0.52], elbowBack: 0.45, elbowOut: 0.65 },
      armR: p.R ?? { rel: [0.24, -0.45, 0.52], elbowBack: 0.45, elbowOut: 0.65 },
    };
  },

  /** Kneeling on one knee (side: 'L' or 'R' back knee on ground) or both knees (both: true). */
  kneel(p = {}) {
    const both = !!p.both, f = p.f ?? 0, breath = Math.sin(f * 0.09);
    if (both) {
      return {
        action: "kneel",
        hipYAbs: 0.43 + 0.006 * breath,
        hipPos: [0, 0, 0],
        pelvisPitch: 6,
        pelvisRoll: 0,
        chestPitch: (p.lean ?? 8) + 1.5 * breath,
        chestRoll: p.tilt ?? 0,
        chestYaw: p.chestYaw ?? 0,
        headPitch: p.headPitch ?? -4,
        headTilt: p.headTilt ?? 0,
        footL: { pos: [-0.11, 0.04, -0.35], pitch: 65, planted: true },
        footR: { pos: [0.11, 0.04, -0.35], pitch: 65, planted: true },
        armL: p.L ?? "belly",
        armR: p.R ?? "belly",
      };
    }
    return {
      action: "kneel",
      hipYAbs: 0.43 + 0.006 * breath,
      hipPos: [0, 0, 0],
      pelvisPitch: 8,
      pelvisRoll: -3,
      chestPitch: (p.lean ?? 10) + 1.5 * breath,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: p.headPitch ?? -8,
      headTilt: p.headTilt ?? 0,
      // Front foot (R) planted ahead with 90° knee; back foot (L) tucked behind so back knee touches ground
      footL: { pos: [-0.10, 0.04, -0.36], pitch: 62, planted: true },
      footR: { pos: [0.11, 0, 0.32], pitch: 0, planted: true },
      armL: p.L ?? "hang",
      armR: p.R ?? { rel: [0.18, -0.52, 0.48], elbowBack: 0.5, elbowOut: 0.4 },
    };
  },

  /** Bending over to pick up an object from the floor or low surface. u: 0 (stand) -> 0.5 (touch object) -> 1 (stand up holding). */
  pickup(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.5, 0, 1);
    const down = Math.sin(u * Math.PI); // 0 -> 1 at u=0.5 -> 0
    const d = skSmooth(down);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const bendHipY = 0.45;
    const handSide = p.hand === "L" ? -1 : 1;
    return {
      action: "pickup",
      hipYAbs: standHipY + (bendHipY - standHipY) * d,
      hipPos: [0, 0, -0.14 * d],
      pelvisPitch: 42 * d,
      pelvisRoll: 0,
      chestPitch: (p.lean ?? 0) + 54 * d,
      chestRoll: (p.tilt ?? 0) + handSide * 4 * d,
      chestYaw: (p.chestYaw ?? 0) - handSide * 14 * d,
      headPitch: (p.headPitch ?? 0) - 24 * d,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.12, 0, -0.04], pitch: 0, planted: true },
      footR: { pos: [0.12, 0, 0.08], pitch: 0, planted: true },
      armL: p.L ?? (handSide < 0 ? { rel: [-0.1, -0.92, 0.35], elbowBack: 0.6, elbowOut: 0.3 } : { rel: [-0.28, -0.68, -0.18], elbowBack: 0.8, elbowOut: 0.4 }),
      armR: p.R ?? (handSide > 0 ? { rel: [0.1, -0.92, 0.35], elbowBack: 0.6, elbowOut: 0.3 } : { rel: [0.28, -0.68, -0.18], elbowBack: 0.8, elbowOut: 0.4 }),
    };
  },

  /** Bending forward at the waist (e.g., bowing, looking closely at a table, coughing, laughing hard). */
  bend(p = {}) {
    const amt = skClamp(p.amount ?? p.amt ?? 0.8, 0, 1);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "bend",
      hipYAbs: standHipY - 0.14 * amt,
      hipPos: [0, 0, -0.10 * amt],
      pelvisPitch: 24 * amt,
      pelvisRoll: 0,
      chestPitch: (p.lean ?? 42 * amt),
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: p.headPitch ?? (-18 * amt),
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, 0, 0], pitch: 0, planted: true },
      footR: { pos: [0.11, 0, 0.02], pitch: 0, planted: true },
      armL: p.L ?? { rel: [-0.18, -0.82, 0.25], elbowBack: 0.65, elbowOut: 0.35 },
      armR: p.R ?? { rel: [0.18, -0.82, 0.25], elbowBack: 0.65, elbowOut: 0.35 },
    };
  },

  /** Full cartoon jump with planted anticipation squash -> airborne knee tuck -> landing cushion -> recover!
   *  u: 0..1 over the whole jump cycle. height: peak jump height in metres (default 0.45). */
  jump(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.5, 0, 1), H = p.height ?? 0.45;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    let hipY = standHipY, pitch = 0, footY = 0, footZ = 0, footPitch = 0, planted = true;
    let armUp = 0, tuck = 0;
    if (u < 0.22) { // Anticipation crouch (feet stay 100% planted!)
      const k = Math.sin((u / 0.22) * Math.PI * 0.5);
      hipY = standHipY - 0.28 * k;
      pitch = 24 * k;
      armUp = -0.35 * k;
    } else if (u < 0.78) { // Airborne arc
      const a = (u - 0.22) / 0.56; // 0..1
      const arc = 4 * a * (1 - a); // 0 -> 1 -> 0
      planted = false;
      tuck = Math.pow(arc, 0.75);
      hipY = standHipY + H * arc - 0.04 * (1 - arc);
      footY = H * arc + 0.16 * tuck; // knees tuck up at apex!
      footZ = -0.10 * tuck;
      footPitch = 28 * tuck;
      pitch = -8 * Math.sin(a * Math.PI) + 12 * (a - 0.5);
      armUp = 0.95 * tuck;
    } else { // Landing squash & recovery (feet planted!)
      const l = (u - 0.78) / 0.22;
      const squash = Math.sin(l * Math.PI);
      hipY = standHipY - 0.24 * squash;
      pitch = 18 * squash;
      armUp = -0.2 * squash;
    }
    return {
      action: "jump",
      hipYAbs: hipY,
      hipPos: [0, 0, 0],
      pelvisPitch: pitch * 0.5,
      pelvisRoll: 0,
      chestPitch: pitch,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: -pitch * 0.4,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, footY, footZ - 0.04 * tuck], pitch: footPitch, planted },
      footR: { pos: [0.11, footY + 0.04 * tuck, footZ + 0.06 * tuck], pitch: footPitch * 0.8, planted },
      armL: p.L ?? { rel: [(-0.28 - 0.14 * Math.max(0, armUp)), -0.65 + 1.55 * Math.max(0, armUp) + 0.2 * Math.min(0, armUp), 0.22 + 0.4 * Math.min(0, armUp)], elbowBack: 0.45, elbowOut: 0.65 },
      armR: p.R ?? { rel: [(0.28 + 0.14 * Math.max(0, armUp)), -0.65 + 1.55 * Math.max(0, armUp) + 0.2 * Math.min(0, armUp), 0.22 + 0.4 * Math.min(0, armUp)], elbowBack: 0.45, elbowOut: 0.65 },
    };
  },

  /** Dynamic kick on planted support leg (foot = 'R' or 'L'). u: 0 (stand) -> 0.3 (chamber) -> 0.55 (snap) -> 1 (land). */
  kick(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.55, 0, 1), kickR = (p.foot ?? "R") === "R";
    const sgn = kickR ? 1 : -1;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    let ky = 0, kz = 0, kpitch = 0, leanBack = 0, plantedK = true;
    if (u < 0.3) {
      const k = skSmooth(u / 0.3);
      ky = 0.24 * k; kz = -0.18 * k; kpitch = 35 * k; leanBack = 6 * k; plantedK = u < 0.05;
    } else if (u < 0.6) {
      const k = skSmooth((u - 0.3) / 0.3);
      ky = 0.24 + 0.38 * k; kz = -0.18 + 0.78 * k; kpitch = 35 - 55 * k; leanBack = 6 - 24 * k; plantedK = false;
    } else {
      const k = skSmooth((u - 0.6) / 0.4);
      ky = 0.62 * (1 - k); kz = 0.60 * (1 - k); kpitch = -20 * (1 - k); leanBack = -18 * (1 - k); plantedK = u > 0.95;
    }
    const fSupport = { pos: [-sgn * 0.10, 0, 0], pitch: 0, planted: true };
    const fKick = { pos: [sgn * 0.10, ky, kz], pitch: kpitch, planted: plantedK };
    return {
      action: "kick",
      hipYAbs: standHipY - 0.03 * (1 - (plantedK ? 1 : 0)),
      hipPos: [-sgn * 0.04 * (plantedK ? 0 : 1), 0, -0.05 * (plantedK ? 0 : 1)],
      pelvisPitch: leanBack * 0.6,
      pelvisRoll: -sgn * 8 * (plantedK ? 0 : 1),
      chestPitch: leanBack,
      chestRoll: -sgn * 6 * (plantedK ? 0 : 1),
      chestYaw: -sgn * 18 * (plantedK ? 0 : 1),
      headPitch: -leanBack * 0.4,
      headTilt: p.headTilt ?? 0,
      footL: kickR ? fSupport : fKick,
      footR: kickR ? fKick : fSupport,
      armL: p.L ?? { rel: [-0.42, -0.25 + (kickR ? 0.35 : -0.1) * (plantedK ? 0 : 1), kickR ? 0.35 : -0.2], elbowBack: 0.55, elbowOut: 0.65 },
      armR: p.R ?? { rel: [0.42, -0.25 + (kickR ? -0.1 : 0.35) * (plantedK ? 0 : 1), kickR ? -0.2 : 0.35], elbowBack: 0.55, elbowOut: 0.65 },
    };
  },

  /** Leaning casually against a wall, counter, or railing (dir: -1 left, +1 right). */
  lean(p = {}) {
    const dir = p.dir ?? 1, f = p.f ?? 0, breath = Math.sin(f * 0.08);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "lean",
      hipYAbs: standHipY - 0.03,
      hipPos: [dir * 0.09, 0, -0.04],
      pelvisPitch: -5,
      pelvisRoll: -dir * 7,
      chestPitch: -8 + 1.2 * breath,
      chestRoll: dir * 13,
      chestYaw: -dir * 10,
      headPitch: 4,
      headTilt: -dir * 8,
      // Weight on inside leg, outside foot crossed or propped loosely
      footL: { pos: [-0.10 - (dir > 0 ? 0.04 : 0), 0, dir > 0 ? 0.14 : -0.02], pitch: dir > 0 ? -8 : 0, planted: true },
      footR: { pos: [0.10 + (dir < 0 ? 0.04 : 0), 0, dir < 0 ? 0.14 : -0.02], pitch: dir < 0 ? -8 : 0, planted: true },
      armL: p.L ?? (dir < 0 ? "prop" : "hip"),
      armR: p.R ?? (dir > 0 ? "prop" : "hip"),
    };
  },

  /** Reaching strongly toward a high/far target with full-body lean and counterbalance. */
  reach(p = {}) {
    const side = p.hand === "L" ? -1 : 1, high = p.high ?? 0.5;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "reach",
      hipYAbs: standHipY - 0.04 * (1 - high) + 0.02 * high,
      hipPos: [side * 0.05, 0, 0.08],
      pelvisPitch: 10 - 6 * high,
      pelvisRoll: side * 5,
      chestPitch: 16 - 12 * high,
      chestRoll: side * 8,
      chestYaw: -side * 16,
      headPitch: -18 * high,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, 0, side < 0 ? 0.14 : -0.10], pitch: side > 0 ? 12 * high : 0, planted: true },
      footR: { pos: [0.11, 0, side > 0 ? 0.14 : -0.10], pitch: side < 0 ? 12 * high : 0, planted: true },
      armL: p.L ?? (side < 0 ? { rel: [-0.2, 0.2 + 0.65 * high, 0.85 - 0.2 * high], elbowBack: 0.4, elbowOut: 0.35 } : "hang"),
      armR: p.R ?? (side > 0 ? { rel: [0.2, 0.2 + 0.65 * high, 0.85 - 0.2 * high], elbowBack: 0.4, elbowOut: 0.35 } : "hang"),
    };
  },

  /** Carrying a heavy box/bucket/bag in front with slight backward lean and bent knees. */
  carry(p = {}) {
    const f = p.f ?? 0, bob = Math.sin(f * 0.12);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "carry",
      hipYAbs: standHipY - 0.05 + 0.008 * bob,
      hipPos: [0, 0, 0.04],
      pelvisPitch: -6,
      pelvisRoll: 0,
      chestPitch: -10 + 1.5 * bob,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: 8,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.13, 0, 0.02], pitch: 0, planted: true },
      footR: { pos: [0.13, 0, -0.02], pitch: 0, planted: true },
      armL: p.L ?? "carry",
      armR: p.R ?? "carry",
    };
  },

  /** Lying down on a banig, bed, or floor (sleep, resting, or fallen).
   *  surfaceY: mat/bed top height (default 0.06). dir: +1 head to screen-right, -1 head to screen-left. */
  lie(p = {}) {
    const surfaceY = p.surfaceY ?? 0.08, dir = p.dir ?? 1, f = p.f ?? 0;
    const breath = Math.sin(f * 0.08);
    // Horizontal skeleton in character space: roll = dir * 86° lays the body cleanly sideways!
    return {
      action: "lie",
      hipYAbs: surfaceY + 0.08,
      hipPos: [0, 0, 0],
      pelvisPitch: -8,
      pelvisRoll: dir * 86,
      chestPitch: -4 + 2 * breath,
      chestRoll: dir * 82,
      chestYaw: p.chestYaw ?? 0,
      headPitch: 6,
      headTilt: -dir * 10,
      // Feet extend along -dir (opposite the head!), one knee casually bent, heels resting on the mat!
      footL: { pos: [-dir * 0.72, surfaceY - 0.03, 0.08], pitch: 12, planted: true },
      footR: { pos: [-dir * 0.54, surfaceY - 0.03, -0.04], pitch: 8, planted: true },
      // Override knee pole upward (+Y) when lying so bent knee points cleanly up toward the ceiling!
      kneePoleUp: 1.0,
      armL: p.L ?? (dir > 0 ? { rel: [-0.24, -0.45, 0.36], elbowBack: 0.4, elbowOut: 0.7 } : { rel: [0.18, 0.38, 0.25], elbowBack: 0.3, elbowOut: -0.7 }),
      armR: p.R ?? (dir > 0 ? { rel: [-0.18, 0.38, 0.25], elbowBack: 0.3, elbowOut: -0.7 } : { rel: [0.24, -0.45, 0.36], elbowBack: 0.4, elbowOut: 0.7 }),
    };
  },

  /** Climbing up/down a step or platform (u: 0..1 step cycle, stepH: step rise in metres). */
  climb(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.5, 0, 1), stepH = p.stepH ?? 0.28;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const e = skSmooth(u);
    const liftL = u < 0.45 ? skSmooth(u / 0.45) : 1;
    const liftR = u > 0.5 ? skSmooth((u - 0.5) / 0.5) : 0;
    const arcL = u < 0.45 ? Math.sin((u / 0.45) * Math.PI) * 0.14 : 0;
    const arcR = u > 0.5 ? Math.sin(((u - 0.5) / 0.5) * Math.PI) * 0.14 : 0;
    return {
      action: "climb",
      hipYAbs: standHipY + stepH * e - 0.07 * Math.sin(u * Math.PI),
      hipPos: [0, 0, 0.14 * e],
      pelvisPitch: 12 * Math.sin(u * Math.PI),
      pelvisRoll: -4 * Math.sin(u * Math.PI * 2),
      chestPitch: 16 * Math.sin(u * Math.PI),
      chestRoll: p.tilt ?? 0,
      chestYaw: 0,
      headPitch: -8 * Math.sin(u * Math.PI),
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, stepH * liftL + arcL, -0.06 + 0.26 * liftL], pitch: -14 * (arcL > 0.01 ? 1 : 0), planted: u >= 0.45 },
      footR: { pos: [0.11, stepH * liftR + arcR, -0.06 + 0.26 * liftR], pitch: -14 * (arcR > 0.01 ? 1 : 0), planted: u <= 0.5 || u >= 0.98 },
      armL: p.L ?? { rel: [-0.22, -0.65 + 0.35 * liftR, 0.25 * liftR], elbowBack: 0.65, elbowOut: 0.4 },
      armR: p.R ?? { rel: [0.22, -0.65 + 0.35 * liftL, 0.25 * liftL], elbowBack: 0.65, elbowOut: 0.4 },
    };
  },
};

/** Helper to construct a pose from an action name + optional overrides. */
export const pose = (action = "stand", params = {}) => {
  const fn = ACTIONS[action] || ACTIONS.stand;
  return { ...fn(params), ...params, action };
};

/** Planted-foot 3D locomotion generator (walk OR run) with ZERO foot sliding!
 *  Every stance foot is mathematically locked to a fixed world footprint for the entire stance phase.
 *
 *  Usage:
 *    T.walkPath(f, { f0: 0, f1: 90, from: [-1.5, 0, 0], to: [1.5, 0, 0], run: false, s: 1 })
 *  Or continuous along heading:
 *    T.walkPath(f, { f0: 0, from: [-1.5, 0, 0], heading: 90, speed: 1.15, run: false, s: 1 })
 *
 *  Returns { x, y, z, yaw, pose } where `x, y, z` is the character anchor (hips XZ on ground) and `pose`
 *  contains exact world-space foot targets (`footLWorld`, `footRWorld`) plus pelvis/chest/arm motion. */
export const walkPath = (f, cfg = {}) => {
  const fps = cfg.fps ?? 30, run = !!cfg.run, s = cfg.s ?? 1;
  const from = cfg.from ?? [0, 0, 0];
  const f0 = cfg.f0 ?? 0;
  let heading = cfg.heading ?? 90; // default walking +X (screen right)
  let totalDist = cfg.distance ?? Infinity;
  let dir = [Math.sin(rad(heading)), 0, Math.cos(rad(heading))];
  if (cfg.to) {
    const dx = cfg.to[0] - from[0], dz = cfg.to[2] - from[2];
    totalDist = Math.hypot(dx, dz);
    if (totalDist > 1e-4) { dir = [dx / totalDist, 0, dz / totalDist]; heading = Math.atan2(dx, dz) * 180 / Math.PI; }
  }
  const side = [dir[2], 0, -dir[0]]; // wait: verify right-hand side! charSide(yaw) = [cos(yaw), 0, -sin(yaw)] = [dir[2], 0, -dir[0]]!
  const groundAt = cfg.groundY || ((dist) => {
    if (!cfg.to || totalDist < 1e-4) return from[1];
    return from[1] + (cfg.to[1] - from[1]) * skClamp(dist / totalDist, 0, 1);
  });
  const strideBase = (cfg.stride ?? (run ? 0.64 : 0.42)) * s;
  const halfW = (cfg.stanceW ?? 0.095) * s;
  const footPt = (distAlong, sd) => {
    const d = Number.isFinite(totalDist) ? skClamp(distAlong, 0, totalDist) : Math.max(0, distAlong);
    return [from[0] + dir[0] * d + side[0] * sd * halfW, groundAt(d), from[2] + dir[2] * d + side[2] * sd * halfW];
  };

  // Determine step count N and continuous step clock u (0 = standing at start, N+1 = stopped at end)
  let N, stepLen, u;
  if (Number.isFinite(totalDist) && totalDist > 1e-4) {
    N = Math.max(1, Math.round(totalDist / strideBase));
    stepLen = totalDist / N;
    const f1 = cfg.f1 ?? (f0 + Math.round((totalDist / (cfg.speed ?? (run ? 2.4 : 1.15))) * fps));
    const frac = skClamp((f - f0) / Math.max(1, f1 - f0), 0, 1);
    u = frac * (N + 1);
  } else {
    stepLen = strideBase;
    const speed = cfg.speed ?? (run ? 2.4 : 1.15);
    const t = Math.max(0, f - f0) / fps;
    u = (t * speed) / stepLen;
    N = 1e9;
  }

  // Exact planted/swing position for each foot (side: -1 = L takes even steps 2,4,6...; +1 = R takes odd steps 1,3,5...)
  // For k = 1..N, step k moves foot (k%2 ? +1 : -1) from (k-2)*stepLen to k*stepLen.
  // Final closing step k = N+1 brings the trailing foot from (N-1)*stepLen to N*stepLen.
  const liftH = (cfg.lift ?? (run ? 0.21 : 0.115)) * s;
  const swingA0 = run ? -0.10 : 0.08, swingA1 = run ? 1.02 : 0.92;
  const solveFoot = (sd) => {
    // Build the step slots this foot owns around current u
    const isThisFoot = (k) => (k === N + 1 ? ((N + 1) % 2 === (sd > 0 ? 1 : 0)) : (k % 2 === (sd > 0 ? 1 : 0)));
    const distAtStep = (k) => {
      if (k <= 0) return 0;
      if (k >= N) return N * stepLen;
      return k * stepLen;
    };
    // Find current active or latest completed step for this foot
    const kMin = Math.max(1, Math.floor(u) - 1), kMax = Math.min(N + 1, Math.ceil(u) + 2);
    let lastDone = 0;
    for (let k = Math.max(1, Math.floor(u) - 2); k <= kMax; k++) {
      if (!isThisFoot(k)) continue;
      const t0 = k === 1 ? Math.max(0.02, (k - 1) + swingA0) : (k - 1) + swingA0, t1 = (k - 1) + swingA1;
      const dPrev = distAtStep(k - 2), dNext = distAtStep(k);
      if (u >= t0 && u <= t1 && dNext > dPrev + 1e-5) {
        const tau = skClamp((u - t0) / (t1 - t0), 0, 1);
        const horiz = skSmooth(tau);
        const p0 = footPt(dPrev, sd), p1 = footPt(dNext, sd);
        const lift = liftH * Math.pow(Math.sin(Math.PI * tau), 0.85);
        // Natural ankle pitch: push-off toe-down at start (+22°), heel-strike toe-up at land (-16°)
        const pitch = tau < 0.35 ? 24 * Math.sin((tau / 0.35) * Math.PI) : -16 * Math.sin(((tau - 0.35) / 0.65) * Math.PI);
        return { world: [p0[0] + (p1[0] - p0[0]) * horiz, p0[1] + (p1[1] - p0[1]) * horiz + lift, p0[2] + (p1[2] - p0[2]) * horiz], pitch, planted: false, swing: tau };
      }
      if (u > t1) lastDone = Math.max(lastDone, k);
    }
    // Check earlier steps if floor(u) jumped past
    if (lastDone === 0 && u > 1) {
      let k = Math.min(N + 1, Math.floor(u));
      while (k > 0 && !isThisFoot(k)) k--;
      if (k > 0 && u > (k - 1) + swingA1) lastDone = k;
    }
    const dLocked = distAtStep(lastDone);
    return { world: footPt(dLocked, sd), pitch: 0, planted: true, swing: 0 };
  };

  const fL = solveFoot(-1), fR = solveFoot(1);

  // Pelvis travel along path: always centered between the two feet, smoothly easing in at start and out at end
  let hipDist;
  if (u <= 0) hipDist = 0;
  else if (Number.isFinite(totalDist) && u >= N + 1) hipDist = totalDist;
  else if (u < 1) hipDist = 0.5 * stepLen * skSmooth(u);
  else if (Number.isFinite(totalDist) && u > N) hipDist = (N - 0.5 + 0.5 * skSmooth(u - N)) * stepLen;
  else hipDist = (u - 0.5) * stepLen;

  const anchor = [from[0] + dir[0] * hipDist, groundAt(hipDist), from[2] + dir[2] * hipDist];
  // Active motion envelope (0 when standing still before start or after stop, 1 while moving)
  const active = u <= 0 ? 0 : (Number.isFinite(totalDist) && u >= N + 1 ? 0 : Math.min(1, u / 0.4, Number.isFinite(totalDist) ? (N + 1 - u) / 0.4 : 1));
  const phase = u * Math.PI; // advances by PI per step (2*PI per full L+R stride)
  const standHipY = (SKEL_DIM.thigh + SKEL_DIM.shin) * 0.968 * s + SKEL_DIM.ankleH * s;
  // Walk: highest at passing (sin^2 = 1 at u = 0.5, 1.5, 2.5), lowest at double-support contact (u = 1, 2, 3)
  // Run: flight bounce peaks in mid-air, compresses on landing!
  const bob = run
    ? (-0.055 + 0.11 * Math.abs(Math.sin(phase))) * s * active
    : (-0.042 + 0.048 * Math.abs(Math.sin(phase))) * s * active;
  // Weight shift laterally toward whichever foot is currently planted
  const sway = (run ? 0.022 : 0.032) * s * Math.sin(phase) * active;
  const twist = (run ? 16 : 9) * Math.sin(phase) * active;
  const lean = (run ? 18 : 6) * active + (cfg.lean ?? 0);

  // Opposite arm swing (when R foot is forward at u=1, L arm swings forward!)
  const swingAng = Math.sin(phase) * active;
  const armPose = (sd) => {
    const sw = -sd * swingAng; // opposite to same-side leg
    if (run) {
      return { rel: [sd * 0.24, -0.32 + 0.24 * sw, 0.36 + 0.48 * sw], elbowBack: 0.85, elbowOut: 0.35 };
    }
    return { rel: [sd * 0.18, -0.78 + 0.14 * Math.abs(sw), 0.10 + 0.36 * sw], elbowBack: 0.8, elbowOut: 0.3 };
  };

  return {
    x: anchor[0], y: anchor[1], z: anchor[2],
    yaw: heading,
    pose: {
      action: run ? "run" : "walk",
      yaw: heading,
      hipYAbs: (standHipY + bob) / s,
      hipPos: [sway / s, 0, 0],
      pelvisPitch: lean * 0.45,
      pelvisRoll: -sway * 70,
      pelvisYaw: -twist * 0.6,
      chestPitch: lean,
      chestRoll: sway * 45,
      chestYaw: twist,
      headPitch: -lean * 0.5,
      headTilt: (cfg.headTilt ?? 0) + 1.5 * Math.sin(phase) * active,
      footLWorld: fL.world,
      footRWorld: fR.world,
      footLPitch: fL.pitch,
      footRPitch: fR.pitch,
      footLPlanted: fL.planted,
      footRPlanted: fR.planted,
      armL: cfg.L ?? armPose(-1),
      armR: cfg.R ?? armPose(1),
      ...(cfg.handLWorld ? { handLWorld: cfg.handLWorld } : {}),
      ...(cfg.handRWorld ? { handRWorld: cfg.handRWorld } : {}),
    },
  };
};

/** Smoothly blend two pose objects (t in 0..1) so characters can transition between ANY actions seamlessly! */
export const blendPose = (A, B, t) => {
  const e = skSmooth(t);
  const ln = (a, b, fb = 0) => (a ?? fb) + ((b ?? fb) - (a ?? fb)) * e;
  const lv3 = (a, b) => (a && b) ? skLerp(a, b, e) : (e < 0.5 ? a : b);
  const blendFoot = (fa, fb) => {
    if (!fa && !fb) return undefined;
    const a = fa || { pos: [0, 0, 0], pitch: 0, planted: true };
    const b = fb || { pos: [0, 0, 0], pitch: 0, planted: true };
    return { pos: skLerp(a.pos, b.pos, e), pitch: ln(a.pitch, b.pitch), planted: e < 0.5 ? a.planted : b.planted };
  };
  const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
  const hA = A.hipYAbs ?? (standHipY + (A.hipPos?.[1] ?? 0));
  const hB = B.hipYAbs ?? (standHipY + (B.hipPos?.[1] ?? 0));
  return {
    action: e < 0.5 ? A.action : B.action,
    yaw: (A.yaw !== undefined && B.yaw !== undefined) ? skLerpDeg(A.yaw, B.yaw, e) : (B.yaw ?? A.yaw),
    hipYAbs: hA + (hB - hA) * e,
    hipPos: skLerp(A.hipPos || [0, 0, 0], B.hipPos || [0, 0, 0], e),
    pelvisPitch: ln(A.pelvisPitch, B.pelvisPitch),
    pelvisRoll: ln(A.pelvisRoll, B.pelvisRoll),
    pelvisYaw: ln(A.pelvisYaw, B.pelvisYaw),
    chestPitch: ln(A.chestPitch, B.chestPitch),
    chestRoll: ln(A.chestRoll, B.chestRoll),
    chestYaw: ln(A.chestYaw, B.chestYaw),
    headPitch: ln(A.headPitch, B.headPitch),
    headTilt: ln(A.headTilt, B.headTilt),
    kneePoleUp: ln(A.kneePoleUp, B.kneePoleUp),
    footL: blendFoot(A.footL, B.footL),
    footR: blendFoot(A.footR, B.footR),
    footLWorld: lv3(A.footLWorld, B.footLWorld),
    footRWorld: lv3(A.footRWorld, B.footRWorld),
    footLPitch: ln(A.footLPitch, B.footLPitch),
    footRPitch: ln(A.footRPitch, B.footRPitch),
    footLPlanted: e < 0.5 ? A.footLPlanted : B.footLPlanted,
    footRPlanted: e < 0.5 ? A.footRPlanted : B.footRPlanted,
    armL: e < 0.5 ? A.armL : B.armL,
    armR: e < 0.5 ? A.armR : B.armR,
    handLWorld: lv3(A.handLWorld, B.handLWorld),
    handRWorld: lv3(A.handRWorld, B.handRWorld),
  };
};

/** Keyframed pose track: [{ f, pose: T.pose(...) or fn(f) }, ...], smoothly blended over `blend` frames (default 10). */
export const poseTrack = (keys, { blend = 10 } = {}) => (f) => {
  const evalK = (k) => (typeof k.pose === "function" ? k.pose(f) : k.pose);
  if (!keys.length) return ACTIONS.stand({ f });
  if (f <= keys[0].f) return evalK(keys[0]);
  let i = 0;
  for (let j = 0; j < keys.length; j++) if (f >= keys[j].f) i = j;
  const cur = evalK(keys[i]);
  if (i === 0) return cur;
  const dt = f - keys[i].f, b = keys[i].blend ?? blend;
  if (b > 0 && dt < b) return blendPose(evalK(keys[i - 1]), cur, dt / b);
  return cur;
};

/** Solve the complete 3D skeleton in world metres!
 *  pose: object from T.pose / T.walkPath / T.poseTrack (or raw parameters).
 *  anchor: [x, y, z] character ground origin in world metres.
 *  opts: { s = 1, stout = false, yaw = 0, headYaw, bodyYaw, gripsWorld: { L, R } }
 *  Returns full 3D joints in world space, ready to project onto the 2D card frame on every frame. */
export const solveSkeleton = (poseIn = {}, anchor = [0, 0, 0], opts = {}) => {
  const s = opts.s ?? 1, D = skDim(s, !!opts.stout);
  const P = typeof poseIn === "string" ? ACTIONS[poseIn]?.(opts) || ACTIONS.stand(opts) : (poseIn || ACTIONS.stand(opts));
  const baseYaw = opts.yaw ?? P.yaw ?? 0;
  const bodyYaw = (opts.bodyYaw ?? baseYaw) + (P.pelvisYaw ?? 0);
  const chestYaw = (opts.bodyYaw ?? baseYaw) + (P.chestYaw ?? 0);
  const headYaw = opts.headYaw ?? baseYaw;

  // Base horizontal orientation at anchor
  const rootB = skBasis(baseYaw, 0, 0);
  const localToWorld = (v) => skAdd(anchor, skAdd(skAdd(skSc(rootB.side, v[0] * s), skSc(rootB.up, v[1] * s)), skSc(rootB.fwd, v[2] * s)));

  // Foot targets in world metres (sole contact point + ankle above sole)
  const makeFoot = (side, fLocal, fWorld, fPitch, fPlanted) => {
    const sole = fWorld ? fWorld.slice() : localToWorld(fLocal ? fLocal.pos : [side * 0.095, 0, 0]);
    const pitch = fWorld ? (fPitch ?? 0) : (fLocal?.pitch ?? fPitch ?? 0);
    const planted = fWorld ? (fPlanted ?? true) : (fLocal?.planted ?? true);
    const fB = skBasis(bodyYaw, pitch, 0);
    const ankle = skAdd(sole, [0, D.ankleH, 0]);
    const heel = skSub(sole, skSc(fB.fwd, D.footBack));
    const toe = skAdd(sole, skSc(fB.fwd, D.footFwd));
    return { sole, ankle, heel, toe, pitch, planted, fwd: fB.fwd };
  };
  const ftL = makeFoot(-1, P.footL, P.footLWorld, P.footLPitch, P.footLPlanted);
  const ftR = makeFoot(1, P.footR, P.footRWorld, P.footRPitch, P.footRPlanted);

  // Pelvis position in world metres
  const rawHipY = P.hipYAbs !== undefined ? P.hipYAbs * s : (D.standHipY + (P.hipPos?.[1] ?? 0) * s);
  let hips = skAdd(
    anchor,
    skAdd(
      skSc(rootB.side, (P.hipPos?.[0] ?? 0) * s),
      skAdd([0, rawHipY, 0], skSc(rootB.fwd, (P.hipPos?.[2] ?? 0) * s))
    )
  );

  // Pelvis frame & hip sockets
  const pelB = skBasis(bodyYaw, P.pelvisPitch ?? 0, P.pelvisRoll ?? 0);
  const maxLeg = (D.thigh + D.shin) * 0.988;

  // Automatic anti-detach clamp: if feet are planted and hips are slightly too high to reach them, settle hips gently down so feet NEVER lift off the ground!
  if (P.action !== "lie") {
    for (let iter = 0; iter < 2; iter++) {
      let drop = 0;
      for (const [sd, ft] of [[-1, ftL], [1, ftR]]) {
        if (!ft.planted) continue;
        const hSock = skAdd(hips, skSc(pelB.side, sd * D.hipHalfW));
        const d = skLen(skSub(ft.ankle, hSock));
        if (d > maxLeg) {
          const dxz = Math.hypot(ft.ankle[0] - hSock[0], ft.ankle[2] - hSock[2]);
          const maxDy = Math.sqrt(Math.max(0.01, maxLeg * maxLeg - dxz * dxz));
          const neededDrop = (hSock[1] - ft.ankle[1]) - maxDy;
          if (neededDrop > drop) drop = neededDrop;
        }
      }
      if (drop > 0.001) hips = [hips[0], hips[1] - drop, hips[2]];
    }
  }

  const hipL = skAdd(hips, skSc(pelB.side, -D.hipHalfW));
  const hipR = skAdd(hips, skSc(pelB.side, D.hipHalfW));

  // Solve 3D 2-bone IK for both legs with anatomically forward knee pole vectors!
  const kneeUp = P.kneePoleUp ?? 0;
  const poleL = skNorm(skAdd(skAdd(skSc(pelB.fwd, 1.0 - 0.5 * kneeUp), skSc(pelB.side, -0.22)), [0, 0.14 + 0.95 * kneeUp, 0]));
  const poleR = skNorm(skAdd(skAdd(skSc(pelB.fwd, 1.0 - 0.5 * kneeUp), skSc(pelB.side, 0.22)), [0, 0.14 + 0.95 * kneeUp, 0]));
  const ikLegL = solveIK3D(hipL, ftL.ankle, D.thigh, D.shin, poleL, 1.0);
  const ikLegR = solveIK3D(hipR, ftR.ankle, D.thigh, D.shin, poleR, 1.0);

  // Spine: hips -> waist -> chest -> neck -> head
  const chestB = skBasis(chestYaw, P.chestPitch ?? 0, P.chestRoll ?? 0);
  const midB = skBasis(skLerpDeg(bodyYaw, chestYaw, 0.5), ((P.pelvisPitch ?? 0) + (P.chestPitch ?? 0)) * 0.5, ((P.pelvisRoll ?? 0) + (P.chestRoll ?? 0)) * 0.5);
  const waist = skAdd(hips, skSc(midB.up, D.spine * 0.48));
  const chest = skAdd(waist, skSc(chestB.up, D.spine * 0.52));
  const neck = skAdd(chest, skSc(chestB.up, D.neck));

  const headB = skBasis(headYaw, (P.chestPitch ?? 0) * 0.35 + (P.headPitch ?? 0), (P.chestRoll ?? 0) * 0.45 + (P.headTilt ?? 0));
  const head = skAdd(neck, skSc(headB.up, D.headR));

  // Shoulders on the chest
  const shL = skAdd(chest, skSc(chestB.side, -D.shHalfW));
  const shR = skAdd(chest, skSc(chestB.side, D.shHalfW));

  // Solve 3D 2-bone IK for both arms (world grip/target overrides gesture!)
  const reachL = D.upperArm + D.forearm;
  const solveArm = (sd, shPos, armSpec, worldTarget) => {
    let target, pole, finger = false, thumb = false, swirl = false, isGrip = false;
    if (worldTarget) {
      target = worldTarget;
      isGrip = true;
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -0.65), skSc(chestB.up, -0.55)), skSc(chestB.side, sd * 0.55)));
    } else if (armSpec && typeof armSpec === "object" && armSpec.rel) {
      const [rx_, ry_, rz_] = armSpec.rel;
      target = skAdd(shPos, skAdd(skAdd(skSc(chestB.side, rx_ * reachL), skSc(chestB.up, ry_ * reachL)), skSc(chestB.fwd, rz_ * reachL)));
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -(armSpec.elbowBack ?? 0.65)), skSc(chestB.up, -0.45)), skSc(chestB.side, sd * (armSpec.elbowOut ?? 0.45))));
      finger = !!armSpec.finger; thumb = !!armSpec.thumb; swirl = !!armSpec.swirl;
    } else if (armSpec && typeof armSpec === "object" && (armSpec.sh !== undefined || armSpec.el !== undefined)) {
      // Free arm angles compatible with legacy { sh, el, reach, fwd }
      const Lh = D.upperArm * (armSpec.reach ?? 1), a1 = rad(armSpec.sh ?? 8), a2 = a1 + rad(armSpec.el ?? 0);
      const fwdK = armSpec.fwd ?? 0.15;
      const eRel = skAdd(skAdd(skSc(chestB.side, sd * Math.sin(a1) * Lh), skSc(chestB.up, -Math.cos(a1) * Lh)), skSc(chestB.fwd, fwdK * Lh));
      const hRel = skAdd(eRel, skAdd(skAdd(skSc(chestB.side, sd * Math.sin(a2) * Lh), skSc(chestB.up, -Math.cos(a2) * Lh)), skSc(chestB.fwd, fwdK * Lh)));
      target = skAdd(shPos, hRel);
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -0.5), skSc(chestB.up, -0.5)), skSc(chestB.side, sd * 0.6)));
      finger = !!armSpec.finger; thumb = !!armSpec.thumb;
    } else {
      const g = skArmGesture(typeof armSpec === "string" ? armSpec : "hang", sd, opts);
      const [rx_, ry_, rz_] = g.rel;
      target = skAdd(shPos, skAdd(skAdd(skSc(chestB.side, rx_ * reachL), skSc(chestB.up, ry_ * reachL)), skSc(chestB.fwd, rz_ * reachL)));
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -(g.elbowBack ?? 0.65)), skSc(chestB.up, -0.45)), skSc(chestB.side, sd * (g.elbowOut ?? 0.45))));
      finger = !!g.finger; thumb = !!g.thumb; swirl = !!g.swirl;
    }
    const ik = solveIK3D(shPos, target, D.upperArm, D.forearm, pole, isGrip ? 1.18 : 1.04);
    return { elbow: ik.mid, hand: ik.end, miss: ik.miss, finger, thumb, swirl, isGrip };
  };

  const wL = opts.gripsWorld?.L || P.handLWorld || null;
  const wR = opts.gripsWorld?.R || P.handRWorld || null;
  const aL = solveArm(-1, shL, P.armL ?? opts.L, wL);
  const aR = solveArm(1, shR, P.armR ?? opts.R, wR);

  return {
    action: P.action || "custom",
    dim: D,
    anchor,
    yaw: baseYaw,
    bodyYaw,
    chestYaw,
    headYaw,
    pelvisPitch: P.pelvisPitch ?? 0,
    chestPitch: P.chestPitch ?? 0,
    chestRoll: P.chestRoll ?? 0,
    headPitch: P.headPitch ?? 0,
    headTilt: P.headTilt ?? 0,
    world: {
      hips, waist, chest, neck, head,
      hipL, hipR,
      kneeL: ikLegL.mid, kneeR: ikLegR.mid,
      ankleL: ikLegL.end, ankleR: ikLegR.end,
      soleL: ftL.sole, soleR: ftR.sole,
      heelL: ftL.heel, heelR: ftR.heel,
      toeL: ftL.toe, toeR: ftR.toe,
      shL, shR,
      elbowL: aL.elbow, elbowR: aR.elbow,
      handL: aL.hand, handR: aR.hand,
    },
    footContact: { L: ftL.planted, R: ftR.planted },
    armMeta: {
      L: { finger: aL.finger, thumb: aL.thumb, swirl: aL.swirl, isGrip: aL.isGrip, miss: aL.miss },
      R: { finger: aR.finger, thumb: aR.thumb, swirl: aR.swirl, isGrip: aR.isGrip, miss: aR.miss },
    },
    basis: { pelvis: pelB, chest: chestB, head: headB },
  };
};

/** Compact deterministic signature of a solved 3D skeleton so card redraws happen fresh whenever ANY joint moves. */
export const skelSig = (sk) => {
  if (!sk || !sk.world) return "";
  const w = sk.world, q3 = (v) => `${Math.round(v[0] * 200)},${Math.round(v[1] * 200)},${Math.round(v[2] * 200)}`;
  return [sk.action, Math.round(sk.chestYaw), Math.round(sk.headYaw), q3(w.hips), q3(w.chest), q3(w.head), q3(w.kneeL), q3(w.ankleL), q3(w.kneeR), q3(w.ankleR), q3(w.elbowL), q3(w.handL), q3(w.elbowR), q3(w.handR)].join(";");
};
// ================= Custom Recurring Pinoy Cast ("Barkada at Pamilya ng Barangay") =================
// Appended right before roman.js in toon.js. Uses Pen, mul, mix, INK, rad, ellPts, curve, rotAbout,
// clWrap, clBounds, clSurface, clPatch, clLine, clButton, clFold, clCrown, clMeridian, clShadeHead, SCENE.

const CC_PINOY_CAST = {
  // 1. Kuya Miko — Delivery Rider / Breadwinner (with yellow ribbon anchor on helmet strap!)
  kuyaMiko: {
    tunic: "#2b7a56",
    skin: "#c68b5e",
    hair: "#1f1916",
    riderHelmet: { shell: "#236b48", stripe: "#f2c14e", visor: "#1d2733", yellowRibbon: true },
    jacket: { zip: "#1a232b", stripe: "#f2c14e", collar: "#1e593e", badge: "#f2c14e" },
    noBelt: true,
    stubble: true,
  },

  // 1b. Kuya Miko (Bare helmet — flashback before Mika ties the yellow ribbon!)
  kuyaMikoBare: {
    tunic: "#2b7a56",
    skin: "#c68b5e",
    hair: "#1f1916",
    riderHelmet: { shell: "#236b48", stripe: "#f2c14e", visor: "#1d2733", yellowRibbon: false },
    jacket: { zip: "#1a232b", stripe: "#f2c14e", collar: "#1e593e", badge: "#f2c14e" },
    noBelt: true,
    stubble: true,
  },

  // 2. Ate Mika — Gen-Z Working Girl / Flashback
  ateMika: {
    tunic: "#de637c",
    skin: "#d9a77c",
    hair: "#241915",
    hairStyle: "ponytail",
    scrunchie: "#f7d060",
    long: false,
    lashes: true,
    blush: true,
    earring: "#fff4d6",
    hoodie: { hood: "#c44e67", cords: "#fff7ec", pocket: "#c44e67" },
    lanyard: { strap: "#2b3a67", card: "#ffffff", accent: "#de637c" },
    noBelt: true,
  },

  // 2b. Ate Mika (Wedding Bride variant for reception scenes)
  ateMikaBride: {
    tunic: "#fbf8f2",
    dress: "#f5f0e6",
    skin: "#d9a77c",
    hair: "#241915",
    hairStyle: "ponytail",
    scrunchie: "#f4d782",
    long: false,
    lashes: true,
    blush: true,
    earring: "#fff8e8",
    shawl: "#efe5d1",
  },

  // 2c. Groom (Nobyo at the reception)
  binataGroom: {
    tunic: "#f6f8fb",
    tie: "#2b3a67",
    buttons: "#b8c4d4",
    pocket: true,
    hair: "#1e1714",
    skin: "#c68b5e",
  },

  // 3. Lola Pacing — Heart of the Family
  lolaPacing: {
    tunic: "#729982",
    dress: "#5f8772",
    skin: "#d9a77c",
    hair: "#ebe7df",
    brows: "#d9d4cb",
    hairStyle: "bun",
    hairpin: "#9e5a2b",
    lashes: true,
    blush: true,
    wrinkles: true,
    glasses: "#c49635",
    earring: "#fff8eb",
    shawl: "#dfa96e",
    floral: { petal: "#fff5cc", center: "#e8a838" },
  },

  // 4. Mang Berto — Veteran Probinsya Tatay
  mangBerto: {
    tunic: "#d9c5a0",
    skin: "#a8693f",
    hair: "#3c3633",
    brows: "#524b47",
    moustache: "#5c5550",
    wrinkles: true,
    stout: true,
    salakot: { body: "#c99b52", rim: "#6b4423", weave: "#8f6528" },
    plaid: { col: "#9e6d43", n: 10 },
    buttons: "#7a5330",
    pocket: "#ceb78e",
    towel: { main: "#faf6ee", stripe1: "#c93832", stripe2: "#2e5a9e" },
  },

  // 5. Tita Chona — Neighborhood Marites / Sari-Sari Queen
  titaChona: {
    tunic: "#d94a7c",
    dress: "#8f2e59",
    apron: "#fff3c4",
    apronDots: "#e0568a",
    skin: "#c68b5e",
    hair: "#382218",
    hairStyle: "curly",
    headband: "#f2c14e",
    lashes: true,
    blush: true,
    stout: true,
    mole: 1,
    glasses: "#d94a7c",
    glassesStyle: "cat",
    earring: "#f2c14e",
    earringStyle: "hoop",
  },

  // 6. Toto Jepoy — Makulit Elementary Bunso
  totoJepoy: {
    tunic: "#f7f6f2",
    skin: "#d9a77c",
    hair: "#1d1816",
    hairStyle: "spiky",
    blush: true,
    schoolCollar: "#28457a",
    pocket: "#f0eee8",
    backpackStraps: "#d94b38",
    lanyard: { strap: "#28457a", card: "#ffffff", accent: "#f2c14e" },
    noBelt: true,
  },

  // 7. Kuya Jun — Barkada Tambay / Basketball Bestie
  kuyaJun: {
    tunic: "#c93832",
    skin: "#a8693f",
    hair: "#1c1816",
    capBackwards: { dome: "#232a36", brim: "#d94138" },
    jersey: { trim: "#f2c14e", num: "7", side: "#9e2520" },
    goatee: "#1c1816",
    noBelt: true,
  },

  // 8. Ate Grace — Caring Nurse / OFW Dreamer
  ateGrace: {
    tunic: "#3b9699",
    skin: "#e0b38c",
    hair: "#221916",
    hairStyle: "bob",
    nurseCap: { main: "#f7fbfc", stripe: "#2b7a7d" },
    lashes: true,
    blush: true,
    earring: "#d4eef2",
    vneck: "#276e70",
    pocket: "#328588",
    stethoscope: { tube: "#27303b", metal: "#d4dce3" },
    noBelt: true,
  },
};

/** Back layer for custom hairstyles (ponytail, bun, curly, bob) drawn behind torso/head */
const ccHairBack = (p, O, H, cx, hc, chin, HH, u, ow, thick, ang, yaw, hangFn) => {
  if (!O.hair || !O.hairStyle) return;
  const hcol = O.hair, dk = mul(hcol, [0.68, 0.66, 0.72]);
  const s = Math.sin(rad(yaw)), c = Math.cos(rad(yaw));

  if (O.hairStyle === "ponytail") {
    // High ponytail sits behind the crown and swings visibly to the side as head turns
    const sideShift = -s * H.a * 0.92 + (Math.abs(s) < 0.25 ? 0.58 * H.a : 0);
    const bx = cx + sideShift, by = hc - 0.62 * H.b;
    const scCol = O.scrunchie || "#e86a82";
    const tailDir = sideShift >= 0 ? 1 : -1;
    const raw = [
      [bx - tailDir * 10 * u, by - 4 * u],
      [bx + tailDir * 24 * u, by - 14 * u],
      [bx + tailDir * 44 * u, by + 18 * u],
      [bx + tailDir * 46 * u, by + 68 * u],
      [bx + tailDir * 26 * u, by + 98 * u],
      [bx + tailDir * 10 * u, by + 70 * u],
      [bx + tailDir * 14 * u, by + 26 * u],
      [bx - tailDir * 6 * u, by + 8 * u],
    ];
    const pts = hangFn(raw);
    p.poly(pts, hcol, 0);
    clShadeHead(p, pts, bx + tailDir * 22 * u, by + 35 * u, 55 * u, ang, u, 0.62);
    p.inkRing(pts, ow * 0.85, thick);
    p.stroke(hangFn([[bx + tailDir * 16 * u, by + 8 * u], [bx + tailDir * 30 * u, by + 48 * u], [bx + tailDir * 24 * u, by + 80 * u]]), 1.4 * u, dk);
    // Scrunchie puff at the tie point
    const [sx, sy] = hangFn([[bx + tailDir * 5 * u, by + 2 * u]])[0];
    p.ell(sx, sy, 13 * u, 9 * u, scCol, 2.2 * u);
  } else if (O.hairStyle === "bun") {
    // Iconic Pinoy pusod (classic bun perched cleanly at the upper back crown)
    const bx = cx - s * H.a * 0.62, by = hc - H.b * 1.12;
    const bunPts = hangFn(ellPts(bx, by, 0.42 * H.a, 0.34 * H.b, 0, 360, 0, 24));
    // Hairpin stick peeking diagonally through the bun
    if (O.hairpin) {
      const st = hangFn([[bx - 36 * u, by + 10 * u], [bx + 38 * u, by - 16 * u]]);
      p.stroke(st, 4.2 * u, INK);
      p.stroke(st, 2.4 * u, O.hairpin);
      const [kx, ky] = st[1];
      p.dot(kx, ky, 4.5 * u, O.hairpin);
    }
    p.poly(bunPts, hcol, 0);
    clShadeHead(p, bunPts, bx, by, 0.45 * H.a, ang, u, 0.72);
    p.inkRing(bunPts, ow * 0.85, thick);
    p.stroke(hangFn([[bx - 16 * u, by - 4 * u], [bx, by - 10 * u], [bx + 16 * u, by - 2 * u]]), 1.4 * u, dk);
  } else if (O.hairStyle === "curly") {
    // Big voluminous smooth puffy curls framing head and shoulders
    const puffs = [
      [-1.08, -0.35, 0.34], [-1.22, 0.05, 0.38], [-1.18, 0.48, 0.38], [-0.94, 0.84, 0.34],
      [1.08, -0.35, 0.34],  [1.22, 0.05, 0.38],  [1.18, 0.48, 0.38],  [0.94, 0.84, 0.34],
      [-0.52, 0.92, 0.34],  [0.0, 0.96, 0.36],   [0.52, 0.92, 0.34],
    ];
    // Back fill connecting the curls behind neck
    const core = hangFn(ellPts(cx, hc + 0.24 * H.b, H.a * 1.18, H.b * 1.05, 0, 360, 0, 28));
    p.poly(core, hcol, 0);
    // Draw ink outline of outer puffy lobes first, then shaded fill on top so they merge cleanly into a fluffy cloud!
    for (const [kx, ky, kr] of puffs) {
      const puff = hangFn(ellPts(cx + kx * H.a, hc + ky * H.b, kr * H.a, kr * H.b, 0, 360, 0, 20));
      p.inkRing(puff, ow * 0.9, thick);
    }
    for (const [kx, ky, kr] of puffs) {
      const puff = hangFn(ellPts(cx + kx * H.a, hc + ky * H.b, kr * H.a, kr * H.b, 0, 360, 0, 20));
      p.poly(puff, hcol, 0);
      clShadeHead(p, puff, cx, hc + 0.1 * H.b, H.a * 1.35, ang, u, 0.58);
    }
    p.poly(core, hcol, 0);
    clShadeHead(p, core, cx, hc + 0.1 * H.b, H.a * 1.25, ang, u, 0.58);
    // Soft C-shaped curl accent lines on left/right puffs
    for (const sd of [-1, 1]) {
      p.stroke(hangFn(ellPts(cx + sd * 1.16 * H.a, hc + 0.08 * H.b, 0.16 * H.a, 0.18 * H.b, sd > 0 ? -60 : 120, sd > 0 ? 110 : 290, 0, 10)), 1.5 * u, dk);
      p.stroke(hangFn(ellPts(cx + sd * 1.12 * H.a, hc + 0.50 * H.b, 0.16 * H.a, 0.18 * H.b, sd > 0 ? -50 : 130, sd > 0 ? 120 : 300, 0, 10)), 1.5 * u, dk);
    }
  } else if (O.hairStyle === "bob") {
    // Neat curved bob ending right below the chin
    const yc = chin + 0.14 * HH, rx = 1.18 * H.a, ry = 0.24 * HH;
    const raw = [
      [cx + 1.06 * H.a, hc - 0.15 * H.b],
      [cx + rx, chin - 0.02 * HH],
      ...ellPts(cx, yc, rx, ry, 0, 180, 0, 24),
      [cx - rx, chin - 0.02 * HH],
      [cx - 1.06 * H.a, hc - 0.15 * H.b],
    ];
    const bh = hangFn(raw);
    p.poly(bh, hcol, 0);
    clShadeHead(p, bh, cx, chin, rx, ang, u, 0.72);
    p.inkRing(bh, ow * 0.88, thick);
  }
};

/** Front side-locks for bob / curly / ponytail (drawn softly over head edges when needed) */
const ccHairFront = (p, O, H, cx, hc, chin, HH, u, ow, thick, ang, yaw, hangFn) => {
  if (!O.hair || !O.hairStyle) return;
  const hcol = O.hair, dk = mul(hcol, [0.68, 0.66, 0.72]);
  if (O.hairStyle === "bob") {
    for (const sd of [-1, 1]) {
      const away = Math.max(0, sd * Math.sin(rad(yaw))), tuck = (x) => cx + (x - cx) * (1 - 0.25 * away);
      const lk = hangFn([[0.90, -0.35], [1.14, -0.02], [1.08, 0.26], [0.84, 0.28], [0.78, 0.05]].map(([kx, ky]) => [tuck(cx + sd * kx * H.a), chin + ky * HH]));
      p.poly(lk, hcol, 0); clShadeHead(p, lk, cx + sd * H.a, chin, 0.4 * HH, ang, u, 0.55); p.inkRing(lk, ow * 0.78, thick);
      p.stroke(hangFn([[tuck(cx + sd * 0.96 * H.a), chin - 0.02 * HH], [tuck(cx + sd * 0.94 * H.a), chin + 0.2 * HH]]), 1.2 * u, dk);
    }
  }
};

/** Custom headwear & crown hair drawn in head-local coords (inside p.rot head transform). Returns true if it handled crown hair/hat. */
const ccHeadTop = (p, O, H, hp, cx, hc, ang, yaw, ow, thick, u) => {
  const psi = rad(yaw), s = Math.sin(psi), c = Math.cos(psi);

  // 1. Scooter / Delivery Rider Helmet with raised glossy visor (leaves eyes 100% readable!)
  if (O.riderHelmet) {
    const { shell = "#236b48", stripe = "#f2c14e", visor = "#1d2733" } = O.riderHelmet;
    const cut = hc - H.b + 0.27 * 2 * H.b;
    const dome = clCrown(hp, cx, hc, (x, y) => y < cut, 1.13);
    if (dome.length >= 3) {
      const [x0, y0] = dome[dome.length - 1], [x1, y1] = dome[0];
      for (let i = 1; i < 12; i++) {
        const t = i / 12;
        dome.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 4 * u * Math.sin(t * Math.PI)]);
      }
      p.poly(dome, shell, 0);
      // Center racing stripe wrapping across the helmet crown
      p.clip(dome, () => {
        clMeridian(p, H, cx, hc, 0, psi, hc - H.b * 1.14, cut + 4 * u, 13 * u, stripe);
        const rim = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          rim.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 4 * u * Math.sin(t * Math.PI)]);
        }
        p.stroke(rim, 4.5 * u, "#1d2733");
      });
      clShadeHead(p, dome, cx, hc - H.b * 0.42, H.a * 1.13, ang, u, 0.82);
      p.inkRing(dome, ow * 0.95, thick);
      // Side visor hinge buttons
      for (const sd of [-1, 1]) {
        const bx = cx + sd * H.a * 1.07 * Math.cos(psi * 0.35);
        p.ell(bx, cut + 1 * u, 4.5 * u, 5.5 * u, "#2c3845", 1.6 * u);
      }
      // Flipped-up glossy tinted scooter visor sitting cleanly on forehead/brow of helmet (never hides eyes!)
      if (c > -0.15) {
        const vx = cx + s * H.a * 0.52, vw = H.a * (0.76 * Math.max(0.35, c));
        const vyTop = cut - 20 * u, vyBot = cut - 2 * u;
        const vp = [
          [vx - vw * 0.92, vyTop + 2 * u],
          [vx, vyTop - 5 * u],
          [vx + vw * 0.92, vyTop + 2 * u],
          [vx + vw * 0.98, vyBot],
          [vx, vyBot - 3 * u],
          [vx - vw * 0.98, vyBot],
        ];
        const g = p.g;
        g.save();
        g.globalAlpha = 0.78;
        p.poly(vp, visor, 0);
        g.globalAlpha = 0.72;
        p.stroke([[vx - vw * 0.62, vyTop + 4 * u], [vx - vw * 0.14, vyTop + 1 * u]], 3.2 * u, "#d9f4ff");
        g.restore();
        p.inkRing(vp, ow * 0.62, thick);
      }
      // Chin strap lines cleanly hugging jaw edges
      if (Math.abs(clWrap(psi)) <= rad(100)) {
        for (const sd of [-1, 1]) {
          p.stroke([[cx + sd * H.a * 0.94, cut + 12 * u], [cx + sd * H.a * 0.66, hc + H.b * 0.84]], 2.2 * u, "#252c36");
        }
        // Recurring Anchor Object: Faded yellow ribbon tied onto the helmet strap!
        if (O.riderHelmet.yellowRibbon) {
          const rx = cx + H.a * 0.92, ry = cut + 20 * u;
          const ribCol = "#f5cf54", ribDk = "#c99b26";
          // Two trailing ribbon tails
          p.stroke([[rx, ry], [rx + 12 * u, ry + 18 * u]], 4.4 * u, INK);
          p.stroke([[rx, ry], [rx + 12 * u, ry + 18 * u]], 2.6 * u, ribCol);
          p.stroke([[rx, ry], [rx + 4 * u, ry + 22 * u]], 4.4 * u, INK);
          p.stroke([[rx, ry], [rx + 4 * u, ry + 22 * u]], 2.6 * u, ribCol);
          // Bow loops + knot
          p.ell(rx - 5 * u, ry - 2 * u, 6.5 * u, 4.2 * u, ribCol, 1.8 * u);
          p.ell(rx + 6 * u, ry - 1 * u, 6.5 * u, 4.2 * u, ribCol, 1.8 * u);
          p.dot(rx, ry - 1 * u, 3.2 * u, ribDk);
        }
      }
    }
    return true;
  }

  // 2. Traditional Filipino Woven Salakot (conical rattan hat)
  if (O.salakot) {
    const { body = "#c99b52", rim = "#6b4423", weave = "#8f6528" } = O.salakot;
    if (O.hair) clHair(p, O.hair, H, hp, cx, hc, ang, yaw, ow * 0.82, thick);
    const brimY = hc - H.b * 0.60;
    const tipX = cx - s * 10 * u, tipY = hc - H.b * 1.62;
    const brimW = H.a * 1.72;
    const under = ellPts(cx, brimY + 3 * u, brimW, 17 * u, 0, 360, 0, 32);
    p.poly(under, mul(body, [0.58, 0.52, 0.45]), ow * 0.75);
    const cone = [
      [cx - brimW, brimY],
      ...curve([cx - brimW, brimY], [cx - brimW * 0.48, brimY - 26 * u], [tipX, tipY], 8),
      ...curve([tipX, tipY], [cx + brimW * 0.48, brimY - 26 * u], [cx + brimW, brimY], 8),
      ...ellPts(cx, brimY, brimW, 13 * u, 0, 180, 0, 24),
    ];
    p.poly(cone, body, 0);
    p.clip(cone, () => {
      for (let i = -5; i <= 5; i++) {
        p.stroke([[tipX, tipY], [cx + i * (brimW / 5.2), brimY + 13 * u]], 1.4 * u, weave);
      }
      for (let k = 1; k <= 3; k++) {
        const t = k / 4;
        const y = tipY + (brimY - tipY) * t, w = brimW * t * 1.04;
        p.stroke(ellPts(cx + (tipX - cx) * (1 - t), y, w, 7 * u * t, 10, 170, 0, 18), 1.5 * u, weave);
      }
      p.stroke(ellPts(cx, brimY, brimW, 13 * u, 0, 180, 0, 24), 5.5 * u, rim);
    });
    clShadeHead(p, cone, cx, brimY - 24 * u, brimW, ang, u, 0.65);
    p.inkRing(cone, ow * 0.9, thick);
    p.ell(tipX, tipY - 3 * u, 8 * u, 5.5 * u, rim, 1.8 * u);
    return true;
  }

  // 3. Backwards Baseball Cap (with side hair tufts!)
  if (O.capBackwards) {
    const { dome: col = "#232a36", brim: bcol = "#d94138" } = O.capBackwards;
    const cut = hc - H.b + 0.23 * 2 * H.b;
    if (O.hair) {
      const peek = clCrown(hp, cx, hc, (x, y) => y < cut + 10 * u, 1.03);
      if (peek.length >= 3) p.poly(peek, O.hair, 0);
    }
    const dome = clCrown(hp, cx, hc, (x, y) => y < cut, 1.07);
    if (dome.length >= 3) {
      const [x0, y0] = dome[dome.length - 1], [x1, y1] = dome[0];
      for (let i = 1; i < 10; i++) {
        const t = i / 10;
        dome.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * u * Math.sin(t * Math.PI)]);
      }
      const backSign = Math.abs(s) > 0.12 ? -Math.sign(s) : 1;
      const brimLen = H.a * (0.48 + 0.45 * Math.abs(s));
      const bx0 = cx + backSign * H.a * 0.72, bx1 = cx + backSign * (H.a * 0.72 + brimLen * 0.68);
      const brimShape = [
        [bx0, cut - 5 * u],
        [bx1, cut - 1 * u],
        [bx1, cut + 8 * u],
        [bx0, cut + 7 * u],
      ];
      p.poly(brimShape, bcol, 0);
      clShadeHead(p, brimShape, (bx0 + bx1) / 2, cut + 3 * u, brimLen, ang, u, 0.65);
      p.inkRing(brimShape, ow * 0.82, thick);

      const dk = mul(col, [0.7, 0.68, 0.76]);
      p.poly(dome, col, 0);
      clShadeHead(p, dome, cx, hc - H.b * 0.45, H.a * 1.06, ang, u, 0.72);
      for (const th of [-0.75, 0, 0.75, -2.3, 2.3]) clMeridian(p, H, cx, hc, th, psi, hc - H.b * 1.02, cut + 2 * u, 1.3 * u, dk);
      p.inkRing(dome, ow, thick);
      p.poly(ellPts(cx - s * H.a * 0.08, hc - H.b * 1.075, 5 * u, 3.5 * u, 0, 360, 0, 14), bcol, 1.6 * u);
      if (c > 0.1) {
        const kx = cx + s * H.a * 0.62;
        p.poly(ellPts(kx, cut + 1 * u, 11 * u * c, 8 * u, 180, 360, 0, 14), O.hair || "#222", 1.5 * u);
        p.stroke([[kx - 12 * u * c, cut + 1 * u], [kx + 12 * u * c, cut + 1 * u]], 3.2 * u, bcol);
      }
    }
    return true;
  }

  // 4. Playful Swept Cowlick / Messy Pinoy Boy Hair (Toto Jepoy)
  if (O.hairStyle === "spiky" && O.hair) {
    // Draw sculpted swept cowlick tufts seamlessly merged with crown hair
    const tx = cx + s * H.a * 0.22, ty = hc - H.b * 0.94;
    const tuft1 = [
      [tx - 18 * u, ty + 14 * u],
      ...curve([tx - 18 * u, ty + 14 * u], [tx - 12 * u, ty - 16 * u], [tx + 8 * u, ty - 22 * u], 6),
      ...curve([tx + 8 * u, ty - 22 * u], [tx + 2 * u, ty - 6 * u], [tx + 10 * u, ty + 4 * u], 5),
      ...curve([tx + 10 * u, ty + 4 * u], [tx + 18 * u, ty - 12 * u], [tx + 30 * u, ty - 10 * u], 5),
      ...curve([tx + 30 * u, ty - 10 * u], [tx + 20 * u, ty + 4 * u], [tx + 18 * u, ty + 16 * u], 5),
    ];
    p.inkRing(tuft1, ow * 0.85, thick);
    p.poly(tuft1, O.hair, 0);
    clHair(p, O.hair, H, hp, cx, hc, ang, yaw, ow * 0.85, thick);
    // Re-fill inner base of tuft so there's no hard seam line across the crown!
    p.poly(tuft1, O.hair, 0);
    clShadeHead(p, tuft1, tx + 6 * u, ty - 4 * u, 36 * u, ang, u, 0.72);
    // Crisp outer rim only on top silhouette of the cowlick
    p.stroke(tuft1.slice(1, 17), ow * 0.58, INK);
    return true;
  }

  // 5. Standard crown hair + Nurse Cap or Bandana Headband
  if (O.hair) {
    clHair(p, O.hair, H, hp, cx, hc, ang, yaw, ow * 0.85, thick);

    // Knotted Bandana Headband (Tita Chona)
    if (O.headband) {
      const cut = hc - H.b * 0.56;
      const band = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14 * 2 - 1;
        band.push([cx + t * H.a * 0.99, cut - 14 * u * (1 - t * t)]);
      }
      p.stroke(band, 10 * u, INK);
      p.stroke(band, 6.8 * u, O.headband);
      // Cute knotted bow slightly off-center on crown
      const kx = cx + (0.28 + s * 0.45) * H.a, ky = cut - 14 * u;
      p.ell(kx - 8 * u, ky - 4 * u, 8 * u, 5 * u, O.headband, 1.8 * u);
      p.ell(kx + 8 * u, ky - 4 * u, 8 * u, 5 * u, O.headband, 1.8 * u);
      p.dot(kx, ky - 2 * u, 4.2 * u, mul(O.headband, [0.9, 0.85, 0.8]));
    }

    // Crisp Folded Nurse Cap (Ate Grace)
    if (O.nurseCap) {
      const { main = "#f7fbfc", stripe = "#2b7a7d" } = O.nurseCap;
      const nx = cx + s * H.a * 0.16, ny = hc - H.b * 0.96;
      const capPts = [
        [nx - 34 * u, ny + 8 * u],
        [nx - 40 * u, ny - 18 * u],
        [nx - 14 * u, ny - 24 * u],
        [nx, ny - 18 * u],
        [nx + 14 * u, ny - 24 * u],
        [nx + 40 * u, ny - 18 * u],
        [nx + 34 * u, ny + 8 * u],
      ];
      p.poly(capPts, main, 0);
      p.clip(capPts, () => {
        p.stroke([[nx - 42 * u, ny - 14 * u], [nx + 42 * u, ny - 14 * u]], 4.2 * u, stripe);
        // Tiny medical cross in center
        p.stroke([[nx, ny - 8 * u], [nx, ny + 4 * u]], 2.6 * u, stripe);
        p.stroke([[nx - 6 * u, ny - 2 * u], [nx + 6 * u, ny - 2 * u]], 2.6 * u, stripe);
      });
      clShadeHead(p, capPts, nx, ny - 8 * u, 42 * u, ang, u, 0.78);
      p.inkRing(capPts, ow * 0.8, thick);
    }
    return true;
  }
  return false;
};

/** Custom face extras (hoop earrings, cat-eye glasses, stubble, goatee) inside head-local p.rot */
const ccFaceExtras = (p, O, H, cx, hc, fxx, eyeY, squeeze, u) => {
  if (O.earring && O.earringStyle === "hoop") {
    for (const sd of [-1, 1]) {
      const ex = cx + sd * (H.a * 0.99), ey = hc + 0.34 * H.b;
      p.stroke(ellPts(ex, ey, 6.2 * u, 7.2 * u, 0, 360, 0, 22), 2.4 * u, INK);
      p.stroke(ellPts(ex, ey, 6.2 * u, 7.2 * u, 0, 360, 0, 22), 1.5 * u, O.earring);
    }
  }
  if (O.glasses && O.glassesStyle === "cat") {
    for (const sd of [-1, 1]) {
      const x = fxx + sd * 13 * u * squeeze;
      const pts = ellPts(x, eyeY, 10.5 * u * squeeze, 8.2 * u, 0, 360, 0, 24);
      p.stroke(pts, 2.0 * u, O.glasses);
      // Cat-eye outer flare wing
      p.stroke([[x + sd * 8 * u * squeeze, eyeY - 4 * u], [x + sd * 14.5 * u * squeeze, eyeY - 9 * u]], 2.4 * u, O.glasses);
    }
    p.stroke([[fxx - 2.5 * u * squeeze, eyeY - 1 * u], [fxx + 2.5 * u * squeeze, eyeY - 1 * u]], 1.7 * u, O.glasses);
  }
  if (O.stubble) {
    const g = p.g; g.save(); g.globalAlpha = 0.22;
    p.poly(ellPts(fxx, hc + 0.68 * H.b, 26 * u * squeeze, 13 * u, 0, 180, 0, 16), "#3a2e28", 0);
    g.restore();
  }
  if (O.goatee) {
    const gp = [[fxx - 6 * u * squeeze, hc + 0.68 * H.b], [fxx + 6 * u * squeeze, hc + 0.68 * H.b], [fxx, hc + 0.86 * H.b]];
    p.poly(gp, O.goatee, 1.2 * u);
  }
};

/** Custom torso details wrapped onto TS (called inside torso clip in BOTH romanFront & drawSkeletonPose) */
const ccTorsoDetails = (p, O, TS, localTop, localBot, beltY, neckY, HH, u) => {
  const ringY = (y) => { const r = []; for (let i = 0; i <= 8; i++) r.push([-Math.PI + i * Math.PI / 4, y]); return r; };

  // Plaid pattern (Mang Berto)
  if (O.plaid) {
    const n = O.plaid.n ?? 10, c = O.plaid.col || "#9e6d43";
    for (let k = 0; k < n; k++) { const th = k * 2 * Math.PI / n + 0.15; clLine(p, TS, [[th, localTop - 0.14 * HH], [th, localBot]], 2.2 * u, c); }
    for (let i = 1; i < 6; i++) clLine(p, TS, ringY(localTop + i * (localBot - localTop) / 6), 2.0 * u, c);
  }

  // Delivery Rider Jacket (Kuya Miko): reflective stripes, zipper, collar lapels, badge
  if (O.jacket) {
    const { zip = "#1a232b", stripe = "#f2c14e", collar = "#1e593e", badge = "#f2c14e" } = O.jacket;
    // Reflective chest & waist bands
    for (const y of [neckY + 0.28 * HH, beltY + 0.04 * HH]) {
      clLine(p, TS, ringY(y), 6.2 * u, INK);
      clLine(p, TS, ringY(y), 4.0 * u, stripe);
    }
    // Center zipper
    clLine(p, TS, [[0, neckY + 0.10 * HH], [0, localBot]], 2.8 * u, zip);
    // Stand-up collar lapels
    for (const sd of [-1, 1]) {
      clPatch(p, TS, [[0, neckY + 0.11 * HH], [sd * 0.56, neckY - 0.04 * HH], [sd * 0.62, neckY + 0.14 * HH]], collar, 1.8 * u);
    }
    // Chest badge
    clPatch(p, TS, [[0.34, neckY + 0.14 * HH], [0.78, neckY + 0.14 * HH], [0.78, neckY + 0.24 * HH], [0.34, neckY + 0.24 * HH]], badge, 1.4 * u);
  }

  // Cozy Hoodie (Ate Mika): hood collar, drawstrings, kangaroo pocket
  if (O.hoodie) {
    const { hood = "#c44e67", cords = "#fff7ec", pocket = "#c44e67" } = O.hoodie;
    // Hood collar wrap
    clPatch(p, TS, [[-0.95, neckY - 0.04 * HH], [0.95, neckY - 0.04 * HH], [0.72, neckY + 0.17 * HH], [0, neckY + 0.21 * HH], [-0.72, neckY + 0.17 * HH]], hood, 1.8 * u);
    // Drawstrings
    for (const sd of [-1, 1]) {
      clLine(p, TS, [[sd * 0.16, neckY + 0.16 * HH], [sd * 0.19, neckY + 0.44 * HH]], 2.2 * u, cords);
      clButton(p, TS, sd * 0.19, neckY + 0.45 * HH, 2.2 * u, cords, u);
    }
    // Front kangaroo pocket
    const py0 = beltY - 0.16 * HH, py1 = beltY + 0.12 * HH;
    clPatch(p, TS, [[-0.64, py0], [0.64, py0], [0.78, py1], [-0.78, py1]], pocket, 1.8 * u);
  }

  // Knitted Shawl / Cardigan Collar (Lola Pacing)
  if (O.shawl) {
    clPatch(p, TS, [[-1.35, neckY - 0.06 * HH], [1.35, neckY - 0.06 * HH], [1.1, neckY + 0.22 * HH], [0.36, neckY + 0.28 * HH], [0, neckY + 0.16 * HH], [-0.36, neckY + 0.28 * HH], [-1.1, neckY + 0.22 * HH]], O.shawl, 1.9 * u);
    // Gold brooch pin holding the shawl
    clButton(p, TS, 0, neckY + 0.17 * HH, 4.2 * u, "#e6c068", u);
  }

  // Good Morning Towel draped over shoulder (Mang Berto)
  if (O.towel) {
    const { main = "#faf6ee", stripe1 = "#c93832", stripe2 = "#2e5a9e" } = O.towel;
    clPatch(p, TS, [[0.56, neckY - 0.08 * HH], [1.12, neckY - 0.06 * HH], [1.04, beltY + 0.04 * HH], [0.46, beltY + 0.02 * HH]], main, 1.8 * u);
    clLine(p, TS, [[0.50, beltY - 0.08 * HH], [1.06, beltY - 0.06 * HH]], 3.2 * u, stripe1);
    clLine(p, TS, [[0.49, beltY - 0.03 * HH], [1.05, beltY - 0.01 * HH]], 2.2 * u, stripe2);
  }

  // Philippine School Uniform Collar + Backpack Straps (Toto Jepoy)
  if (O.schoolCollar) {
    for (const sd of [-1, 1]) {
      clPatch(p, TS, [[0, neckY + 0.14 * HH], [sd * 0.62, neckY - 0.04 * HH], [sd * 0.68, neckY + 0.16 * HH]], O.schoolCollar, 1.8 * u);
    }
    clLine(p, TS, [[0, neckY + 0.14 * HH], [0, beltY]], 1.3 * u, "#2a143088");
  }
  if (O.backpackStraps) {
    for (const sd of [-1, 1]) {
      clPatch(p, TS, [[sd * 0.72, neckY - 0.06 * HH], [sd * 0.96, neckY - 0.06 * HH], [sd * 1.02, beltY + 0.08 * HH], [sd * 0.78, beltY + 0.08 * HH]], O.backpackStraps, 1.7 * u);
    }
  }

  // Barangay Basketball Jersey (Kuya Jun): V-neck trim, side stripes, chest number
  if (O.jersey) {
    const { trim = "#f2c14e", num = "7", side = "#9e2520" } = O.jersey;
    for (const sd of [-1, 1]) {
      clPatch(p, TS, [[sd * 1.15, localTop], [sd * 1.48, localTop], [sd * 1.48, localBot], [sd * 1.15, localBot]], side, 1.4 * u);
      clLine(p, TS, [[sd * 1.15, localTop], [sd * 1.15, localBot]], 2.6 * u, trim);
    }
    clLine(p, TS, [[-0.48, neckY - 0.02 * HH], [0, neckY + 0.19 * HH], [0.48, neckY - 0.02 * HH]], 5.5 * u, INK);
    clLine(p, TS, [[-0.48, neckY - 0.02 * HH], [0, neckY + 0.19 * HH], [0.48, neckY - 0.02 * HH]], 3.2 * u, trim);
    // Bold geometric chest number "7" wrapped onto TS!
    if (num === "7") {
      const ny0 = neckY + 0.27 * HH, ny1 = neckY + 0.54 * HH;
      clLine(p, TS, [[-0.24, ny0], [0.24, ny0], [-0.08, ny1]], 7.2 * u, INK);
      clLine(p, TS, [[-0.24, ny0], [0.24, ny0], [-0.08, ny1]], 4.6 * u, trim);
    }
  }

  // Nurse Scrubs V-neck + Stethoscope (Ate Grace)
  if (O.vneck) {
    clLine(p, TS, [[-0.42, neckY - 0.02 * HH], [0, neckY + 0.20 * HH], [0.42, neckY - 0.02 * HH]], 5.2 * u, INK);
    clLine(p, TS, [[-0.42, neckY - 0.02 * HH], [0, neckY + 0.20 * HH], [0.42, neckY - 0.02 * HH]], 3.0 * u, O.vneck);
  }
  if (O.stethoscope) {
    const { tube = "#27303b", metal = "#d4dce3" } = O.stethoscope;
    // Left & right tubing hanging from neck
    clLine(p, TS, [[-0.42, neckY - 0.04 * HH], [-0.52, neckY + 0.24 * HH], [-0.46, neckY + 0.44 * HH]], 3.6 * u, tube);
    clLine(p, TS, [[0.42, neckY - 0.04 * HH], [0.50, neckY + 0.26 * HH], [0.42, neckY + 0.50 * HH]], 3.6 * u, tube);
    // Ear tips on left side
    clButton(p, TS, -0.46, neckY + 0.45 * HH, 3.0 * u, metal, u);
    // Metallic circular chestpiece bell on right side
    clButton(p, TS, 0.42, neckY + 0.52 * HH, 5.2 * u, metal, u);
    clButton(p, TS, 0.42, neckY + 0.52 * HH, 2.4 * u, tube, u);
  }

  // Hanging ID Lanyard (Ate Mika, Toto Jepoy)
  if (O.lanyard) {
    const { strap = "#2b3a67", card = "#ffffff", accent = "#de637c" } = O.lanyard;
    clLine(p, TS, [[-0.46, neckY - 0.02 * HH], [0, neckY + 0.36 * HH], [0.46, neckY - 0.02 * HH]], 3.2 * u, strap);
    const cy = neckY + 0.37 * HH;
    clPatch(p, TS, [[-0.22, cy], [0.22, cy], [0.22, cy + 0.16 * HH], [-0.22, cy + 0.16 * HH]], card, 1.6 * u);
    clLine(p, TS, [[-0.20, cy + 0.04 * HH], [0.20, cy + 0.04 * HH]], 3.2 * u, accent);
  }
};

/** Custom dress patterns (Lola Pacing's sampaguita/floral daster) wrapped onto SD */
const ccDressDetails = (p, O, SD, topY, botY, u) => {
  if (!O.floral) return;
  const { petal = "#fff5cc", center = "#e8a838" } = O.floral;
  const rows = 3, cols = 6;
  for (let r = 0; r < rows; r++) {
    const y = topY + (botY - topY) * (0.22 + r * 0.28);
    for (let k = 0; k < cols; k++) {
      const th = -Math.PI + (k + (r % 2) * 0.5) * (2 * Math.PI / cols);
      const f = clWrap(th + SD.psi), vis = Math.cos(f);
      if (vis < 0.12) continue;
      const [fx, fy] = SD.proj(f, y);
      for (let a = 0; a < 5; a++) {
        const ang = a * Math.PI * 2 / 5;
        p.ell(fx + Math.cos(ang) * 4.2 * u * vis, fy + Math.sin(ang) * 4.2 * u, 3.0 * u * vis, 3.0 * u, petal, 0);
      }
      p.dot(fx, fy, 2.2 * u * Math.max(0.5, vis), center);
    }
  }
};

/** Custom apron patterns (Tita Chona's polka-dot sari-sari apron) wrapped onto AS */
const ccApronDetails = (p, O, AS, beltY, botY, u) => {
  if (!O.apronDots) return;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    const y = beltY + (botY - beltY) * (0.22 + r * 0.28);
    for (const th of [-0.62, -0.32, 0, 0.32, 0.62]) {
      clButton(p, AS, th + (r % 2) * 0.14, y, 3.0 * u, O.apronDots, u);
    }
  }
};
// (expressions live in face.js: blendable reference faces + animated tracks. Old names such as stern / shock / snore still work.)

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

// ---------------- Pinoy everyday cast. Options: tunic, dress, apron, cap, hair, beard, moustache, brows, stout, toga band + long, lashes, blush, earring, clip, glasses, wrinkles, mole ----------------
// Skin tones run warm morena -> deep kayumanggi. Pick one per character and keep it fixed across shots.
const MORENA = "#d9a77c", KAYUMANGGI = "#c68b5e", MAITIM = "#a8693f", MAPUTLA = "#e6bf99", WHITE_HAIR = "#f1efe9";
Object.assign(OUTFITS, {
  // long: true = long hair (back layer + front locks) with lashes and blush. All women and girls use it.
  lola:      { tunic: "#e8d9b8", dress: "#7a9e6a", skin: MORENA, hair: WHITE_HAIR, brows: WHITE_HAIR, long: true, wrinkles: true, glasses: "#5a4a3a", earring: "#e6c068", clip: "#c9a227" },
  lolo:      { buttons: "#8a6a4a", pocket: true, tunic: "#efe8d6", skin: KAYUMANGGI, hair: WHITE_HAIR, brows: WHITE_HAIR, moustache: "#d9d6cf", wrinkles: true, glasses: "#4a3a2a" },
  nanay:     { tunic: "#e9c46a", dress: "#4f9a8a", skin: MORENA, hair: "#2a1d18", long: true, earring: "#f2d27a", wrinkles: false, mole: 1 },
  tatayDrayber: { stripes: { color: "#e8eef4", n: 14 }, buttons: "#e8eef4", pocket: true, tunic: "#3f6a8a", cap: "#2f3b4a", skin: MAITIM, moustache: "#2a1d18", wrinkles: true },
  tatayKarpintero: { tunic: "#8a6a3b", cap: "#e0b23a", apron: "#b9a57a", skin: KAYUMANGGI, wrinkles: true, mole: -1 },
  bata:      { tunic: "#f4f1ea", skin: MORENA, hair: "#1e1714", toga: "#2b3a67" },
  batang_babae: { tunic: "#f4f1ea", dress: "#2b3a67", skin: MAPUTLA, hair: "#1e1714", long: true, clip: "#d9577a" },
  graduate:  { tunic: "#1f1f2a", cap: "#1f1f2a", toga: "#c9a227", skin: MORENA, long: true, hair: "#2a1d18", earring: "#f2d27a" },
  binata:    { tunic: "#4a6fa5", skin: KAYUMANGGI, hair: "#1e1714" },
  dalaga:    { tunic: "#f4e1d2", dress: "#d9577a", skin: MAPUTLA, hair: "#2a1d18", long: true, clip: "#f2c14e", earring: "#ffffff" },
  marites:   { tunic: "#f2c14e", dress: "#e0568a", skin: KAYUMANGGI, hair: "#3b2a20", stout: true, long: true, earring: "#e0568a", glasses: "#e0568a", mole: 1 },
  tatayOpisina: { tunic: "#eef2f7", tie: "#b03a48", buttons: "#9aa6b8", pocket: true, hair: "#1e1714", skin: KAYUMANGGI },
  tindera:   { tunic: "#6d9a5a", apron: "#e8d9b8", skin: MORENA, hair: "#2a1d18", long: true, earring: "#d9a845" },
  kuya:      { tunic: "#d1453b", cap: "#222831", skin: MAITIM },
  tanod:     { buttons: "#e6c068", pocket: true, tunic: "#2f5a8a", cap: "#2f5a8a", skin: KAYUMANGGI, moustache: "#2a1d18", stout: true, wrinkles: true },
  nars:      { buttons: "#6fb7c9", pocket: true, tunic: "#e8f3f2", cap: "#e8f3f2", skin: MORENA, hair: "#2a1d18", long: true, earring: "#9fd4ff" },
});
if (typeof CC_PINOY_CAST !== "undefined") Object.assign(OUTFITS, CC_PINOY_CAST);

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};


// ================= scene-lit white heads (no pre-drawn faces: the shading is solved every time the card is drawn) =================
// The head is a pure-white ellipsoid. A single hard cel shadow is cut where (surface normal . light) crosses a threshold, plus one small
// rim highlight along the edge. The light is a vector in the card's own space (x right, y up, z toward the viewer), set by the engine
// from the scene before every card is drawn (setSceneLight). Turning the head (yaw / facing) rotates the face normal, so the terminator moves.
export const SCENE = { dir: [-0.5, 0.62, 0.6], shadow: "#c2cae8", amt: 1, night: 0, sunCol: "#fff7e6" };
const nrm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** direction TO the light as seen from the camera: az 0 = behind the camera (front light), +90 = from the right of the screen, -90 = from the left, 180 = behind the subject (backlight); el = degrees above the horizon */
export const sunView = (az, el) => { const A = rad(az), E = rad(el); return nrm3([Math.cos(E) * Math.sin(A), Math.sin(E), Math.cos(E) * Math.cos(A)]); };
/** called by the engine before each card: dir = light in card space; opts: flip, roll (deg), shadow (cel shadow colour), amt (0..1), night (0..1), sunCol (lit highlight tint) */
export const setSceneLight = (dir, o = {}) => {
  let [x, y, z] = nrm3(dir);
  if (o.roll) { const r = -rad(o.roll), c = Math.cos(r), sn = Math.sin(r); [x, y] = [x * c - y * sn, x * sn + y * c]; }
  if (o.flip) x = -x;
  SCENE.dir = [x, y, z];
  SCENE.night = o.night ?? 0;
  SCENE.shadow = o.shadow || (SCENE.night > 0.5 ? "#9fb0dc" : "#c2cae8");
  SCENE.amt = o.amt ?? 1;
  SCENE.sunCol = o.sunCol || "#fff7e6";
};
/** short string of the light state: the engine appends it to a card's cache key so the card redraws when the light (or the card's mirroring) changes */
export const lightSig = () => SCENE.dir.map((v) => Math.round(v * 40)).join(",") + SCENE.shadow + Math.round(SCENE.amt * 20) + "n" + Math.round(SCENE.night * 20) + SCENE.sunCol;

/** white head: pure-white base (stays crisp clean white even at dark night!) + one real-sun cel shadow + one crisp rim highlight. */
const litHead = (p, hp, H, cx, hc, ang, o = {}) => {
  const g = p.g, u = (2 * H.a) / 100;
  // Clean pure white even at dark night (never muddy gray!)
  const base = o.base || (SCENE.night > 0.5 ? "#f9fbff" : "#ffffff");
  const shadowCol = o.shadow || SCENE.shadow, amt = o.amt ?? SCENE.amt;
  // light in head-local canvas coordinates (y down), undoing the head's own rotation
  const Ls = o.dir || SCENE.dir, A = -rad(ang), ca = Math.cos(A), sa = Math.sin(A);
  const Lx = Ls[0] * ca - -Ls[1] * sa, Ly = Ls[0] * sa + -Ls[1] * ca, Lz = Ls[2];
  const psi = rad(o.yaw || 0), m = o.turn ?? 0.55, F = [Math.sin(psi), 0, Math.cos(psi)];
  const a = H.a, b = H.b, c = 0.5 * (a + b) * 0.95, thr = o.thr ?? 0.12;
  const f = (x, y) => { // lit amount at a head-local offset (x, y from the head centre)
    const U = x / a, V = y / b, w = Math.sqrt(Math.max(0, 1 - U * U - V * V));
    let n = [U / a, V / b, w / c]; n = nrm3(n); n = nrm3([n[0] + m * F[0], n[1] + m * F[1], n[2] + m * F[2]]);
    return n[0] * Lx + n[1] * Ly + n[2] * Lz - thr;
  };
  // screen-plane direction toward the light (d) and its perpendicular (e)
  let dl = Math.hypot(Lx, Ly); let dx = Lx / (dl || 1), dy = Ly / (dl || 1); if (dl < 0.06) { dx = -0.7071; dy = -0.7071; }
  const ex = -dy, ey = dx, S = 1.25 * Math.max(a, b), T = 1.2 * Math.max(a, b);
  // shadow boundary: for each line across the head, walk away from the light until the surface turns dark
  const edge = [], N = 44, K = 30;
  for (let i = 0; i <= N; i++) {
    const t = -T + (2 * T * i) / N;
    const at = (s) => f(s * dx + t * ex, s * dy + t * ey);
    let sb;
    if (at(S) < 0) sb = S; // whole line in shadow
    else if (at(-S) >= 0) sb = -S; // whole line lit
    else { let hi = S, lo = -S; for (let k = 0; k < K; k++) { const mid = 0.5 * (hi + lo); if (at(mid) >= 0) hi = mid; else lo = mid; } sb = 0.5 * (hi + lo); }
    edge.push([Math.min(sb, (o.maxShade ?? 0.34) * Math.max(a, b)), t]); // cap: keeps a clean crisp lit crescent even when backlit
  }
  const toP = (s, t) => [cx + s * dx + t * ex, hc + s * dy + t * ey];
  const sh = edge.map(([s, t]) => toP(s, t)); sh.push(toP(-3 * S, T), toP(-3 * S, -T));
  // base clean white
  p.path(hp, true); g.fillStyle = base; g.fill();
  if (amt > 0.001) {
    p.clip(hp, () => { g.save(); g.globalAlpha = Math.min(1, amt); p.path(sh, true); g.fillStyle = shadowCol; g.fill(); g.restore(); });
  }
  // rim highlight: a crisp tapered sliver just inside the ink along the edge following the real light vector
  const side = (o.rim ?? "shadow"); if (side === "none") return;
  const n = hp.length; let mx = 0, my = 0; for (const [x, y] of hp) { mx += x / n; my += y / n; }
  const sgn = side === "lit" ? 1 : -1, phi0 = Math.atan2(sgn * dy, sgn * dx), span = rad(side === "lit" ? 34 : 46);
  const outer = [], inner = [], gap = [];
  const inset = (q, k) => { const vx = mx - q[0], vy = my - q[1], l = Math.hypot(vx, vy) || 1; return [q[0] + (vx / l) * k, q[1] + (vy / l) * k]; };
  for (let i = 0; i < n; i++) {
    const q = hp[i]; let dl2 = Math.atan2(q[1] - my, q[0] - mx) - phi0; dl2 = Math.atan2(Math.sin(dl2), Math.cos(dl2));
    const k = 1 - Math.abs(dl2) / span; if (k <= 0) continue;
    const th = (side === "lit" ? 3.8 : 4.6) * u * Math.pow(Math.sin(k * Math.PI / 2), 0.8), o0 = 3.2 * u;
    outer.push(inset(q, o0)); inner.push(inset(q, o0 + th)); if (side === "lit") gap.push(inset(q, o0 + th + 0.9 * u * Math.sqrt(k)));
  }
  if (outer.length > 3) {
    if (side === "lit") { p.stroke(gap, 1.3 * u, shadowCol); }
    const band = [...outer, ...inner.reverse()];
    p.path(band, true); g.fillStyle = "#ffffff"; g.fill();
  }
};

// ================= 3D-skeleton -> fresh per-frame 2D cartoon redraw =================
const skLimbPath = (a, b, c) => {
  const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
  if (d1 < 2 || d2 < 2) return [a, b, c];
  const f = Math.min(0.24, 16 / Math.max(d1, d2, 1));
  return [a, ...curve(lerp2(b, a, f), b, lerp2(b, c, f), 6), c];
};
const skCrease = (p, a, b, c, u) => {
  const v1x = a[0] - b[0], v1y = a[1] - b[1], l1 = Math.hypot(v1x, v1y) || 1;
  const v2x = c[0] - b[0], v2y = c[1] - b[1], l2 = Math.hypot(v2x, v2y) || 1;
  const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
  if (dot < -0.78) return; // nearly straight: no crease
  const bx = v1x / l1 + v2x / l2, by = v1y / l1 + v2y / l2, bl = Math.hypot(bx, by);
  if (bl < 0.05) return;
  const ux = bx / bl, uy = by / bl, px = -uy, py = ux;
  for (const k of [-1, 1]) {
    p.stroke([[b[0] + ux * 1.4 * u + px * k * 2.2 * u, b[1] + uy * 1.4 * u + py * k * 2.2 * u],
              [b[0] + ux * 5.2 * u + px * k * 3.6 * u, b[1] + uy * 5.2 * u + py * k * 3.6 * u]], 1.15 * u, "#2a143099");
  }
};
const skDrawFoot = (p, ankle, sole, heel, toe, side, u, col, helmet, isFar) => {
  const fill = isFar ? mul(col, [0.85, 0.84, 0.90]) : col;
  let dx = toe[0] - heel[0], dy = toe[1] - heel[1], len = Math.hypot(dx, dy);
  let p0, p1;
  if (len < 13 * u) {
    // Front/back foreshortened foot: draw clean rounded cartoon shoe centered on sole
    const hw = 7.5 * u, hh = 4.6 * u, cx = sole[0] + side * 2.5 * u, cy = sole[1] - hh * 0.55;
    p.ell(cx, cy, hw, hh, fill, 2.2 * u);
    p.ell(cx - side * 1.2 * u, cy - 1.5 * u, hw * 0.42, hh * 0.28, "#ffffff44", 0);
    return;
  }
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  // Keep normal pointing UP on screen (negative Y)
  const upSgn = ny < 0 ? 1 : -1, upx = nx * upSgn, upy = ny * upSgn;
  const th = 7.4 * u;
  p0 = [heel[0] - ux * 2 * u, heel[1] - uy * 2 * u];
  p1 = [toe[0] + ux * 3.5 * u, toe[1] + uy * 3.5 * u];
  // Rounded cartoon shoe/sandal polygon with flat grounded sole along heel->toe
  const pts = [
    [p0[0], p0[1]],
    [p1[0] - ux * 3 * u, p1[1] - uy * 3 * u],
    [p1[0] + upx * th * 0.35, p1[1] + upy * th * 0.35],
    [p1[0] - ux * 3.5 * u + upx * th * 0.88, p1[1] - uy * 3.5 * u + upy * th * 0.88],
    [ankle[0] + ux * 3 * u + upx * th * 0.95, ankle[1] + uy * 3 * u + upy * th * 0.95],
    [p0[0] + upx * th * 0.85, p0[1] + upy * th * 0.85],
  ];
  p.poly(pts, fill, 2.2 * u);
  p.stroke([[p0[0] + ux * 4 * u + upx * th * 0.55, p0[1] + uy * 4 * u + upy * th * 0.55],
            [p1[0] - ux * 5 * u + upx * th * 0.5, p1[1] - uy * 5 * u + upy * th * 0.5]], 1.4 * u, "#ffffff44");
  if (helmet) {
    for (let k = 1; k <= 3; k++) {
      const t = k * 0.16;
      const sx = ankle[0] + upx * k * 8 * u, sy = ankle[1] + upy * k * 8 * u;
      p.stroke([[sx - 4 * u, sy], [sx + 4 * u, sy - 1.5 * u]], 2 * u, LEATHER);
    }
  }
};
const skDebugOverlay = (p, J, sk, u) => {
  const g = p.g; g.save();
  const bone = (a, b, col) => p.stroke([a, b], 2.2 * u, col);
  bone(J.hips, J.waist, "#00e5ff"); bone(J.waist, J.chest, "#00e5ff"); bone(J.chest, J.neck, "#00e5ff"); bone(J.neck, J.head, "#00e5ff");
  bone(J.hips, J.hipL, "#ffab40"); bone(J.hipL, J.kneeL, "#ffab40"); bone(J.kneeL, J.ankleL, "#ffab40"); bone(J.heelL, J.toeL, "#ffab40");
  bone(J.hips, J.hipR, "#69f0ae"); bone(J.hipR, J.kneeR, "#69f0ae"); bone(J.kneeR, J.ankleR, "#69f0ae"); bone(J.heelR, J.toeR, "#69f0ae");
  bone(J.chest, J.shL, "#ff80ab"); bone(J.shL, J.elbowL, "#ff80ab"); bone(J.elbowL, J.handL, "#ff80ab");
  bone(J.chest, J.shR, "#b388ff"); bone(J.shR, J.elbowR, "#b388ff"); bone(J.elbowR, J.handR, "#b388ff");
  for (const k of ["hips", "chest", "head", "kneeL", "kneeR", "elbowL", "elbowR", "handL", "handR"]) {
    p.dot(J[k][0], J[k][1], 3.4 * u, "#ffffff"); p.dot(J[k][0], J[k][1], 2.1 * u, "#111111");
  }
  // Planted foot rings: bright green when locked to ground, amber when airborne/swinging
  for (const [k, pl] of [["soleL", sk.footContact.L], ["soleR", sk.footContact.R]]) {
    p.ell(J[k][0], J[k][1], 6 * u, 3.2 * u, pl ? "#00e676cc" : "#ffca28aa", 1.5 * u);
  }
  g.restore();
};

/** Full 3D-skeleton-driven 2D cartoon renderer: projects every 3D joint to 2D and redraws body, bent knees/elbows,
 *  grounded feet, wrapped clothing, dress, face, hair, and hat fresh on every single frame. */
const drawSkeletonPose = (p, O, opts) => {
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, nohelmet = false, web = false,
    grip = null, layer = null, headDy = 0, lookY = 0, blinkL = 0, blinkR = 0, s = 1 } = opts;
  const anchor = opts.anchor || [0, 0, 0];
  const sk = opts.skeleton || solveSkeleton(opts.pose || opts.action, anchor, {
    s, stout: !!O.stout, yaw: opts.yaw, bodyYaw: opts.bodyYaw, headYaw: opts.headYaw,
    gripsWorld: opts.gripsWorld, L: opts.L, R: opts.R, wv: opts.wv, lift: opts.lift, f: opts.f, seed,
  });
  const duPerM = 1000 / (2.25 * (s || 1));
  const proj = opts.proj || ((w) => [300 + (w[0] - anchor[0]) * duPerM, 975 - (w[1] - anchor[1]) * duPerM, w[2] - anchor[2]]);
  const J = {};
  for (const [k, w] of Object.entries(sk.world)) J[k] = proj(w);

  const FACEV = resolveFace(opts.face ?? expr);
  const white = opts.white ?? true, lid = lidOf(blink), skin = white ? "#ffffff" : (O.skin ?? SKIN);
  const camYaw = opts.camYaw ?? 0;
  const relBodyYaw = skWrapDeg(sk.chestYaw - camYaw) + 22 * facing;
  const relHeadTurn = skWrapDeg(sk.headYaw - camYaw);
  const back = Math.abs(clWrap(rad(relHeadTurn))) > rad(100);
  const headYaw = back ? relHeadTurn : Math.max(-70, Math.min(70, relHeadTurn));
  const facingE = facing + 3.2 * Math.sin(rad(headYaw)), squeeze = Math.max(0.55, Math.cos(rad(headYaw)));
  const light = Math.hypot(SCENE.dir[0], SCENE.dir[1]) > 0.05 ? Math.atan2(-SCENE.dir[1], SCENE.dir[0]) : rad(-120);
  const H = headBlob(seed, 118, 0), fc = Math.max(-1, Math.min(1, facingE));
  H.asym = H.asym * (1 - Math.abs(fc)) + Math.abs(H.asym) * fc;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const sandalCol = O.helmet ? LEATHER : "#5a3b2a";
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";

  // Report grip reach miss in design pixels (matching engine warning check)
  const report = {
    miss: { L: (sk.armMeta.L.miss || 0) * duPerM, R: (sk.armMeta.R.miss || 0) * duPerM },
    skeleton: sk,
  };

  // Front hand layer for gripping real objects (drawn over the prop)
  if (layer) {
    const sideKey = layer === "hand-L" ? "L" : "R";
    const hd = sideKey === "L" ? J.handL : J.handR;
    const G = grip && grip[sideKey];
    if (G || sk.armMeta[sideKey].isGrip) clGrip(p, hd[0], hd[1], G ? (G.a ?? 0) : 0, u, "fingers");
    p.rot = null;
    return report;
  }

  p.rot = null;
  const torsoZ = (J.hips[2] + J.chest[2]) * 0.5;
  // Spine geometry in 2D design space
  const svx = J.chest[0] - J.hips[0], svy = J.chest[1] - J.hips[1];
  const sLen2D = Math.hypot(svx, svy) || 1;
  const torsoAng = Math.atan2(svx, -svy); // radians, 0 = upright
  const torsoDeg = torsoAng * 180 / Math.PI;
  const restSpine = sk.dim.spine * duPerM;
  const spineScale = Math.max(0.58, Math.min(1.16, sLen2D / Math.max(1, restSpine)));

  // Head geometry in 2D design space
  const hvx = J.head[0] - J.neck[0], hvy = J.head[1] - J.neck[1];
  const headAngDeg = Math.atan2(hvx, -hvy) * 180 / Math.PI;
  const cx = 300, chinRef = 385, hcRef = chinRef - H.b;

  // Limb draw helpers (depth-shaded when behind torso)
  const drawLeg = (sideKey, isFar) => {
    const sd = sideKey === "L" ? -1 : 1;
    const hip = sideKey === "L" ? J.hipL : J.hipR;
    const knee = sideKey === "L" ? J.kneeL : J.kneeR;
    const ankle = sideKey === "L" ? J.ankleL : J.ankleR;
    const sole = sideKey === "L" ? J.soleL : J.soleR;
    const heel = sideKey === "L" ? J.heelL : J.heelR;
    const toe = sideKey === "L" ? J.toeL : J.toeR;
    const col = isFar ? mul(legCol, [0.85, 0.84, 0.90]) : legCol;
    p.rot = null;
    clTube(p, skLimbPath(hip, knee, ankle), 6.0 * u, col, u, true);
    skCrease(p, hip, knee, ankle, u);
    skDrawFoot(p, ankle, sole, heel, toe, sd, u, sandalCol, !!O.helmet, isFar);
  };

  const drawArm = (sideKey, isFar) => {
    const sh = sideKey === "L" ? J.shL : J.shR;
    const el = sideKey === "L" ? J.elbowL : J.elbowR;
    const hd = sideKey === "L" ? J.handL : J.handR;
    const meta = sk.armMeta[sideKey];
    const G = grip && grip[sideKey];
    const col = isFar ? mul(armCol, [0.85, 0.84, 0.90]) : armCol;
    p.rot = null;
    clTube(p, skLimbPath(sh, el, hd), 5.3 * u, col, u, true);
    skCrease(p, sh, el, hd, u);
    if (G || meta.isGrip) { clGrip(p, hd[0], hd[1], G ? (G.a ?? 0) : 0, u, "palm"); return; }
    p.dot(hd[0], hd[1], 5.6 * u);
    p.dot(hd[0] + Math.sign(SCENE.dir[0] || -1) * 1.8 * u, hd[1] - Math.sign(SCENE.dir[1] || 1) * 1.8 * u, 1.3 * u, "#ffffff55");
    if (meta.finger) {
      const dx = hd[0] - el[0], dy = hd[1] - el[1], l = Math.hypot(dx, dy) || 1;
      p.stroke([[hd[0], hd[1]], [hd[0] + dx / l * 14 * u, hd[1] + dy / l * 14 * u]], 2.6 * u);
    }
    if (meta.thumb) p.stroke([[hd[0], hd[1]], [hd[0] + Math.sign(hd[0] - J.chest[0] || 1) * 6 * u, hd[1] - 12 * u]], 2.6 * u);
  };

  // Depth sort legs & arms against torsoZ every frame!
  const legs = [
    { key: "L", z: (J.hipL[2] + J.kneeL[2] + J.ankleL[2]) / 3 },
    { key: "R", z: (J.hipR[2] + J.kneeR[2] + J.ankleR[2]) / 3 },
  ].sort((a, b) => a.z - b.z);
  const arms = [
    { key: "L", z: (J.shL[2] + J.elbowL[2] + J.handL[2]) / 3 },
    { key: "R", z: (J.shR[2] + J.elbowR[2] + J.handR[2]) / 3 },
  ].sort((a, b) => a.z - b.z);

  // ---- 1. Cape behind everything ----
  if (O.cape) {
    const cTopY = J.chest[1], cBotY = J.hips[1] + 0.55 * HH;
    const cp = [[J.chest[0] - 0.48 * W, cTopY], [J.chest[0] + 0.48 * W, cTopY], [J.hips[0] + 0.60 * W, cBotY], [J.hips[0], cBotY + 0.06 * HH], [J.hips[0] - 0.60 * W, cBotY]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }

  // ---- Long hair helper (anchored to live neck/head, hangs naturally!) ----
  const hangSk = (pts) => pts.map(([x, y]) => {
    const w = y <= chinRef ? 1 : Math.max(0.28, 1 - (y - chinRef) / (0.85 * HH));
    const sx = x - Math.sin(rad(headYaw)) * 0.2 * H.a;
    const [rx_, ry_] = rotAbout([sx, y], rad(headAngDeg * w), [cx, chinRef]);
    return [rx_ + (J.neck[0] - cx), ry_ + (J.neck[1] - chinRef) + headDy * w];
  });
  const hairBackSk = () => {
    const hcol = O.hair, yc = chinRef + 0.5 * HH, rx = 1.2 * H.a, ry = 0.36 * HH;
    const bh = hangSk([[cx + 1.04 * H.a, hcRef - 0.1 * H.b], [cx + rx, chinRef], ...ellPts(cx, yc, rx, ry, 0, 180, 0, 28), [cx - rx, chinRef], [cx - 1.04 * H.a, hcRef - 0.1 * H.b]]);
    p.poly(bh, hcol, 0); clShadeHead(p, bh, J.neck[0], J.neck[1], rx * 1.1, headAngDeg, u, 0.75); p.inkRing(bh, ow * 0.9, thick);
    p.clip(bh, () => { for (let i = -4; i <= 4; i++) p.stroke(hangSk([[cx + i * 0.2 * H.a, chinRef + 0.05 * HH], [cx + i * 0.23 * H.a, chinRef + 0.45 * HH], [cx + i * 0.25 * H.a, yc + ry * 0.8]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74])); });
  };
  if (O.long && O.hair && !back) hairBackSk();
  if (!back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hcRef, chinRef, HH, u, ow, thick, headAngDeg, headYaw + 22 * facing, hangSk);

  // ---- 2. Back legs & back arms (for dresses, draw both legs behind the skirt so the dress drapes naturally over thighs!) ----
  for (const lg of legs) if (O.dress || lg.z < torsoZ - 0.015) drawLeg(lg.key, lg.z < torsoZ - 0.015);
  for (const ar of arms) if (ar.z < torsoZ - 0.015) drawArm(ar.key, true);

  // ---- 3. Dynamic Torso + Dress/Skirt + Wrapped Clothing (aligned to live hips -> chest!) ----
  const dress = !!O.dress;
  // Local torso coordinate system centered horizontally at tcx = J.hips[0], vertically from hipBot up to chestTop, rotated by torsoAng around J.hips!
  const torsoBaseH = (O.stout ? 1.12 : 1.08) * HH * spineScale;
  const localHipY = J.hips[1], localBot = localHipY + 0.14 * HH, localTop = localHipY - torsoBaseH;
  const tcx = J.hips[0];
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (localBot - (localTop - 0.12 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * Math.sin(rad(relBodyYaw)), rot: 0, noise: 0.006, seed: seed + 7 };
  const tcy = localBot - T.b;
  const tp = blobPts(tcx, tcy, T);

  // Draw flexible skirt/dress that drapes naturally over the live hips and knees!
  if (dress) {
    p.rot = null;
    const midK = [(J.kneeL[0] + J.kneeR[0]) / 2, (J.kneeL[1] + J.kneeR[1]) / 2];
    const hemL = lerp2(J.kneeL, J.ankleL, 0.35), hemR = lerp2(J.kneeR, J.ankleR, 0.35);
    const hipRight = [Math.cos(torsoAng), Math.sin(torsoAng)];
    const wHip = T.a * 0.96, wTop = T.a * 0.85;
    const hL = [J.hips[0] - hipRight[0] * wHip, J.hips[1] - hipRight[1] * wHip];
    const hR = [J.hips[0] + hipRight[0] * wHip, J.hips[1] + hipRight[1] * wHip];
    const cL = [J.chest[0] - hipRight[0] * wTop, J.chest[1] - hipRight[1] * wTop];
    const cR = [J.chest[0] + hipRight[0] * wTop, J.chest[1] + hipRight[1] * wTop];
    // Order left/right hem corners cleanly so polygon never self-intersects when turning/sitting
    const pA = hemL[0] <= hemR[0] ? hemL : hemR;
    const pB = hemL[0] <= hemR[0] ? hemR : hemL;
    const flare = 0.24 * W;
    const botL = [pA[0] - flare * 0.55, Math.max(pA[1], J.hips[1] + 0.12 * HH)];
    const botR = [pB[0] + flare * 0.55, Math.max(pB[1], J.hips[1] + 0.12 * HH)];
    const botMid = [(botL[0] + botR[0]) / 2, Math.max(botL[1], botR[1]) + 0.05 * HH];
    const dp = [cL, cR, hR, ...curve(hR, [(hR[0] + botR[0]) / 2 + 12 * u, (hR[1] + botR[1]) / 2], botR, 5), botMid, ...curve(botL, [(hL[0] + botL[0]) / 2 - 12 * u, (hL[1] + botL[1]) / 2], hL, 5)];
    const SD = clSurface(dp, relBodyYaw);
    p.poly(dp, O.dress, 0);
    p.clip(dp, () => {
      const topY = Math.min(J.hips[1], midK[1]), botY = Math.max(botL[1], botR[1]);
      for (let k = 0; k < 8; k++) { const th = k * Math.PI / 4 + 0.3; clFold(p, SD, [th, topY], [th * 1.02, botY - 4 * u], u, 0.85); }
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SD, [[th, J.chest[1]], [th, botY]], 2.6 * u, O.stripes.color); }
      if (typeof ccDressDetails === "function") ccDressDetails(p, O, SD, topY, botY, u);
    });
    clLightCloth(p, dp, u); p.inkRing(dp, ow, thick); clEdge(p, dp, u);
  }

  // Rotated torso frame following hips -> chest!
  p.rot = torsoAng ? [torsoAng, J.hips[0], J.hips[1]] : null;
  if (!dress) {
    const skPoly = [[tcx - 0.92 * T.a, localBot - 0.2 * HH], [tcx + 0.92 * T.a, localBot - 0.2 * HH], [tcx + 1.0 * T.a, localBot + 0.24 * HH], [tcx - 1.0 * T.a, localBot + 0.24 * HH]];
    const SK = clSurface(skPoly, relBodyYaw);
    p.poly(skPoly, O.tunic, 0);
    p.clip(skPoly, () => {
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SK, [[th, localBot - 0.2 * HH], [th, localBot + 0.24 * HH]], 2.6 * u, O.stripes.color); }
      for (const th of [-1.5, -0.55, 0.55, 1.5, 2.6, -2.6]) clFold(p, SK, [th, localBot - 0.02 * HH], [th * 1.05, localBot + 0.21 * HH], u, 0.7);
      if (O.armor) for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; clPatch(p, SK, [[t - 0.2, localBot - 0.05 * HH], [t + 0.2, localBot - 0.05 * HH], [t + 0.2, localBot + 0.18 * HH], [t - 0.2, localBot + 0.18 * HH]], old ? "#5e4632" : LEATHER, 1.6 * u); }
    });
    clLightCloth(p, skPoly, u, { ang: torsoDeg }); p.poly(skPoly, null, ow * 0.8); clEdge(p, skPoly, u, 3);
  }

  const TS = clSurface(tp, relBodyYaw), beltY = localBot - 0.24 * HH, neckY = localTop + 0.04 * HH;
  const ringY = (y) => { const r = []; for (let i = 0; i <= 8; i++) r.push([-Math.PI + i * Math.PI / 4, y]); return r; };
  p.poly(tp, O.tunic, 0);
  p.clip(tp, () => {
    if (O.armor) {
      const top = localTop - 0.06 * HH, bot = localBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0], [tcx + 1.5 * T.a, y1], [tcx - 1.5 * T.a, y1]], c, 0);
        clLine(p, TS, ringY(y1), 1.8 * u);
        for (const t of [-2.1, -0.7, 0.7, 2.1]) clButton(p, TS, t, (y0 + y1) / 2, 2.2 * u, BRASS, u);
      }
      p.band([[tcx - 1.4 * T.a, localBot - 0.2 * HH], [tcx + 1.4 * T.a, localBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -3; i <= 4; i++) clButton(p, TS, i * 0.75, localBot - 0.2 * HH, 2.6 * u, BRASS, u);
    } else {
      if (O.stripes) {
        const n = O.stripes.n ?? 14;
        if (O.stripes.dir === "h") for (let i = 1; i < 8; i++) clLine(p, TS, ringY(localTop + i * (localBot - localTop) / 8), 3 * u, O.stripes.color);
        else for (let k = 0; k < n; k++) { const th = k * 2 * Math.PI / n + 0.22; clLine(p, TS, [[th, localTop - 0.16 * HH], [th, localBot]], 2.6 * u, O.stripes.color); }
      }
      for (const th of [-CL_HP, CL_HP, Math.PI]) clLine(p, TS, [[th, localTop + 0.08 * HH], [th, localBot]], 1.1 * u, "#2a143077");
      if (!O.noBelt) {
        const belt = O.apron ? "#5a3b2a" : "#e2c27a";
        for (const [w, col] of [[0.052 * HH + 2.4 * u, INK], [0.052 * HH, belt]]) clLine(p, TS, ringY(beltY), w, col);
        clPatch(p, TS, [[-0.13, beltY - 0.04 * HH], [0.13, beltY - 0.04 * HH], [0.13, beltY + 0.04 * HH], [-0.13, beltY + 0.04 * HH]], BRASS, 1.4 * u);
      }
      if (O.buttons || O.tie) clLine(p, TS, [[0.02, neckY + 0.08 * HH], [0.02, beltY - 0.04 * HH]], 1.3 * u);
      if (O.buttons && !O.tie) for (let i = 0; i < 4; i++) clButton(p, TS, 0.14, neckY + 0.18 * HH + i * (beltY - neckY - 0.26 * HH) / 3, 3 * u, O.buttons, u);
      if (O.pocket) {
        const y = neckY + 0.26 * HH, c = typeof O.pocket === "string" ? O.pocket : O.tunic;
        clPatch(p, TS, [[-0.95, y], [-0.38, y], [-0.38, y + 0.17 * HH], [-0.66, y + 0.21 * HH], [-0.95, y + 0.17 * HH]], c, 1.6 * u);
        clLine(p, TS, [[-0.95, y + 0.045 * HH], [-0.38, y + 0.045 * HH]], 1.2 * u);
      }
      if (O.tie) {
        const k = neckY + 0.08 * HH;
        clPatch(p, TS, [[-0.1, k + 0.07 * HH], [0.1, k + 0.07 * HH], [0.2, beltY - 0.08 * HH], [0, beltY - 0.01 * HH], [-0.2, beltY - 0.08 * HH]], O.tie, 1.8 * u);
        for (let i = 1; i < 4; i++) { const y = k + 0.07 * HH + i * 0.10 * HH; clLine(p, TS, [[-0.13, y + 0.035 * HH], [0.13, y - 0.015 * HH]], 2 * u, mix(O.tie, "#ffffff", 0.45)); }
        clPatch(p, TS, [[-0.16, k], [0.16, k], [0.09, k + 0.075 * HH], [-0.09, k + 0.075 * HH]], O.tie, 1.8 * u);
      }
      if (O.buttons || O.tie) for (const sd of [-1, 1]) clPatch(p, TS, [[0, neckY + 0.08 * HH], [sd * 0.5, neckY - 0.03 * HH], [sd * 0.58, neckY + 0.13 * HH]], mix(O.tunic, "#ffffff", 0.3), 1.7 * u);
      else if (!O.jacket && !O.hoodie && !O.schoolCollar && !O.jersey && !O.vneck && !O.shawl) clLine(p, TS, [[-0.34, neckY], [0, neckY + 0.13 * HH], [0.34, neckY]], 2 * u);
      if (O.toga) clPatch(p, TS, [[-1.45, localTop - 0.04 * HH], [1.45, localBot - 0.20 * HH], [1.45, localBot - 0.04 * HH], [-1.45, localTop + 0.14 * HH]], O.toga, 1.8 * u);
      if (typeof ccTorsoDetails === "function") ccTorsoDetails(p, O, TS, localTop, localBot, beltY, neckY, HH, u);
      for (const th of [-0.55, 0.62, -2.4, 2.4]) clFold(p, TS, [th - 0.32, beltY - 0.12 * HH], [th + 0.24, beltY - 0.04 * HH], u);
    }
  });
  clLightCloth(p, tp, u, { ang: torsoDeg });
  p.inkRing(tp, ow, thick); clEdge(p, tp, u);

  if (O.apron && !O.armor) {
    const a = [[tcx - 1.02 * T.a, localBot - 0.45 * HH], [tcx + 1.02 * T.a, localBot - 0.45 * HH], [tcx + 1.08 * T.a, localBot + 0.24 * HH], [tcx - 1.08 * T.a, localBot + 0.24 * HH]], AS = clSurface(a, relBodyYaw);
    const bib = clPatch(p, AS, [[-0.78, beltY], [0.78, beltY], [0.9, localBot + 0.2 * HH], [-0.9, localBot + 0.2 * HH]], O.apron, 1.8 * u);
    if (typeof ccApronDetails === "function") ccApronDetails(p, O, AS, beltY, localBot + 0.2 * HH, u);
    clPatch(p, AS, [[-0.3, beltY + 0.1 * HH], [0.3, beltY + 0.1 * HH], [0.28, beltY + 0.24 * HH], [-0.28, beltY + 0.24 * HH]], mul(O.apron, [0.93, 0.92, 0.9]), 1.4 * u);
    for (const th of [-0.55, 0.55]) clFold(p, AS, [th, beltY + 0.04 * HH], [th * 1.25, localBot + 0.17 * HH], u, 0.8);
    if (bib) { clLightCloth(p, bib, u, { k: 0.8, ang: torsoDeg }); clEdge(p, bib, u, 2.5); }
  }
  if (O.armor) for (const sd of [-1, 1]) {
    const sp = ellPts(tcx + sd * 0.72 * T.a, localTop + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, sd * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  p.rot = null;

  // ---- 4. Front legs (when not wearing a dress) & front arms (in front of torso!) ----
  if (!O.dress) for (const lg of legs) if (lg.z >= torsoZ - 0.015) drawLeg(lg.key, false);
  for (const ar of arms) if (ar.z >= torsoZ - 0.015) drawArm(ar.key, false);

  // ---- 5. Long hair front locks (over shoulders) ----
  if (O.long && O.hair && !back) {
    const hcol = O.hair;
    for (const sd of [-1, 1]) {
      const away = Math.max(0, sd * Math.sin(rad(headYaw))), tuck = (x) => cx + (x - cx) * (1 - 0.3 * away);
      const lk = hangSk([[0.92, -0.3], [1.2, 0.04], [1.15, 0.6], [0.95, 0.72], [0.78, 0.3]].map(([kx, ky]) => [tuck(cx + sd * kx * H.a), chinRef + ky * HH]));
      p.poly(lk, hcol, 0); clShadeHead(p, lk, J.neck[0] + sd * H.a, J.neck[1] + 0.2 * HH, 0.6 * HH, headAngDeg, u, 0.5); p.inkRing(lk, ow * 0.8, thick);
      p.stroke(hangSk([[tuck(cx + sd * 1.0 * H.a), chinRef + 0.05 * HH], [tuck(cx + sd * 1.02 * H.a), chinRef + 0.55 * HH]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74]));
    }
  }
  if (O.long && O.hair && back) hairBackSk();
  if (!back && typeof ccHairFront === "function") ccHairFront(p, O, H, cx, hcRef, chinRef, HH, u, ow, thick, headAngDeg, headYaw + 22 * facing, hangSk);
  if (back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hcRef, chinRef, HH, u, ow, thick, headAngDeg, headYaw + 22 * facing, hangSk);

  // ---- 6. Head, Face, Hair, Hat/Cap/Helmet (freshly positioned & rotated to match live neck -> head!) ----
  p.rot = [rad(headAngDeg), cx, chinRef, J.neck[0] - cx, J.neck[1] - chinRef + headDy];
  if (helmet) galea(p, H, cx, hcRef, light, thick, ow, old, u);
  const hp = blobPts(cx, hcRef, H);
  if (O.hair && !helmet && !O.riderHelmet) { const hb = blobPts(cx, hcRef - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  if (white) litHead(p, hp, H, cx, hcRef, headAngDeg, { yaw: Math.max(-70, Math.min(70, headYaw + 22 * facing)), dir: opts.lightDir, rim: opts.rim, thr: opts.thr, shadow: opts.shadowCol, amt: opts.shadowAmt });
  else p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hcRef - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hcRef, light, ow, old, u);
  } else if (typeof ccHeadTop === "function" && ccHeadTop(p, O, H, hp, cx, hcRef, headAngDeg, headYaw + 22 * facing, ow * 0.85, thick, u)) {
    // handled by custom cast headwear/hair
  } else if (O.cap) clCap(p, O.cap, H, hp, cx, hcRef, headAngDeg, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.hair) clHair(p, O.hair, H, hp, cx, hcRef, headAngDeg, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.helmet && nohelmet) {
    for (const sd of [-1, 1]) p.ell(cx + sd * 0.9 * H.a, hcRef - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hcRef + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (!back) {
    faceLive(p, cx, hcRef, W, FACEV, { facing: facingE, look, lookY, blink: lid, blinkL, blinkR, brim: helmet, moustache: O.beard ? O.beard : O.moustache, stout: !!O.stout, squeeze, browCol: O.brows, lashes: !!(O.lashes ?? O.long) });
    const fxx = cx + 7 * u * facingE, eyeY = hcRef;
    if (O.blush ?? O.long) for (const sd of [-1, 1]) p.ell(fxx + sd * 29 * u, hcRef + 11 * u, 7 * u, 4.2 * u, "#ff7a7a55", 0);
    if (O.earring && O.earringStyle !== "hoop") for (const sd of [-1, 1]) p.dot(cx + sd * (H.a * 0.98), hcRef + 0.28 * H.b, 2.8 * u, O.earring);
    if (O.clip) { const bx = cx + 0.66 * H.a, by = hcRef - 0.6 * H.b; p.ell(bx - 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.ell(bx + 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.dot(bx, by, 2.6 * u, O.clip); }
    if (O.wrinkles) {
      for (let k = 0; k < 2; k++) p.stroke([[fxx - 15 * u, hcRef - 33 * u + k * 5 * u], [fxx, hcRef - 35 * u + k * 5 * u], [fxx + 15 * u, hcRef - 33 * u + k * 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5]));
      for (const sd of [-1, 1]) { p.stroke([[fxx + sd * 29 * u, hcRef - 2 * u], [fxx + sd * 34 * u, hcRef - 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); p.stroke([[fxx + sd * 29 * u, hcRef + 2 * u], [fxx + sd * 34 * u, hcRef + 3 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); }
    }
    if (O.glasses && O.glassesStyle !== "cat") {
      for (const sd of [-1, 1]) { const x = fxx + sd * 13 * u * squeeze; p.stroke(ellPts(x, eyeY, 10.5 * u * squeeze, 9 * u, 0, 360, 0, 28), 1.8 * u, O.glasses); }
      p.stroke([[fxx - 2.5 * u * squeeze, eyeY - 1 * u], [fxx + 2.5 * u * squeeze, eyeY - 1 * u]], 1.6 * u, O.glasses);
    }
    if (O.mole) p.dot(fxx + O.mole * 20 * u, hcRef + 8 * u, 1.7 * u, "#3a2418");
    if (typeof ccFaceExtras === "function") ccFaceExtras(p, O, H, cx, hcRef, fxx, eyeY, squeeze, u);
  }
  p.rot = null;

  // Cuckoo swirl next to temple if active
  for (const sideKey of ["L", "R"]) {
    if (!sk.armMeta[sideKey].swirl) continue;
    const [hx, hy] = sideKey === "L" ? J.handL : J.handR, ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
  if (opts.debugSkeleton || (typeof window !== "undefined" && window.DEBUG_SKEL)) skDebugOverlay(p, J, sk, u);
  return report;
};

/** front-facing / full-body character renderer. Pass `pose`, `action`, or `skeleton` for full 3D-space articulated movement. */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  if (opts.pose || opts.skeleton || opts.action) return drawSkeletonPose(p, O, opts);
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, web = false, step = 0, yaw = 0, grip = null, layer = null, headDy = 0, lookY = 0, blinkL = 0, blinkR = 0 } = opts;
  // face: a full face tree, a name, or a mix { worry: .3, surprise: .3 } (see face.js). expr is the same thing under the old name.
  const FACEV = resolveFace(opts.face ?? expr);
  // white = pure-white lit heads (default). white:false falls back to the old skin-colour fill.
  const white = opts.white ?? true;
  const lid = lidOf(blink), skin = white ? "#ffffff" : (O.skin ?? SKIN);
  // yaw (degrees, any value -75..75) turns the face continuously; it widens the old facing offset and narrows the eye spacing
  // yaw turns the whole character: face, hair/hat and clothes. bodyYaw / headYaw override one part. Clothes take any angle; the face hides past 100 deg (seen from behind).
  const bodyYaw = opts.bodyYaw ?? yaw + 22 * facing, headTurn = opts.headYaw ?? yaw, back = Math.abs(clWrap(rad(headTurn))) > rad(100);
  const headYaw = back ? headTurn : Math.max(-70, Math.min(70, headTurn));
  const facingE = facing + 3.2 * Math.sin(rad(headYaw)), squeeze = Math.max(0.55, Math.cos(rad(headYaw)));
  // one light for everything on the card: the scene light set by the engine (canvas angle it comes from)
  const light = Math.hypot(SCENE.dir[0], SCENE.dir[1]) > 0.05 ? Math.atan2(-SCENE.dir[1], SCENE.dir[0]) : rad(-120);
  // head bulge blends from its resting side to the facing side (headBlob alone would jump as soon as facing leaves exactly 0)
  const H = headBlob(seed, 118, 0), fc = Math.max(-1, Math.min(1, facingE));
  H.asym = H.asym * (1 - Math.abs(fc)) + Math.abs(H.asym) * fc;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // hanging hair follows the head: full tilt at the crown, fading toward the tips, and it swings opposite to the turn
  const hang = (pts) => pts.map(([x, y]) => {
    const w = y <= chin ? 1 : Math.max(0.25, 1 - (y - chin) / (0.8 * HH)), sx = x - Math.sin(rad(headYaw)) * 0.2 * H.a;
    const [rx_, ry_] = rotAbout([sx, y], rad(headTilt * w), [cx, chin]); return [rx_, ry_ + headDy * w];
  });
  // ---- long hair, back layer (O.long: women and girls) ----
  const hairBack = () => {
    const hcol = O.hair, yc = chin + 0.5 * HH, rx = 1.2 * H.a, ry = 0.36 * HH;
    const bh = hang([[cx + 1.04 * H.a, hc - 0.1 * H.b], [cx + rx, chin], ...ellPts(cx, yc, rx, ry, 0, 180, 0, 28), [cx - rx, chin], [cx - 1.04 * H.a, hc - 0.1 * H.b]]);
    p.poly(bh, hcol, 0); clShadeHead(p, bh, cx, chin, rx * 1.1, tilt + headTilt, u, 0.75); p.inkRing(bh, ow * 0.9, thick);
    p.clip(bh, () => { for (let i = -4; i <= 4; i++) p.stroke(hang([[cx + i * 0.2 * H.a, chin + 0.05 * HH], [cx + i * 0.23 * H.a, chin + 0.45 * HH], [cx + i * 0.25 * H.a, yc + ry * 0.8]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74])); });
  };
  if (O.long && O.hair && !layer && !back) hairBack();
  if (!layer && !back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hc, chin, HH, u, ow, thick, tilt + headTilt, headYaw + 22 * facing, hang);
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of layer ? [] : [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    clTube(p, curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol, u);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u), G = grip && grip[side < 0 ? "L" : "R"];
    if (G) { // the hand lands on a point of a real object (design coords from the engine), undoing the body tilt
      const [sh, el, hd, miss] = clReach(s, rotAbout([G.x, G.y], -rad(tilt), [cx, hipY]), 0.46 * HH, side);
      return { pts: [sh, el, hd], front: true, grip: { axis: (G.a ?? 0) - tilt }, miss };
    }
    if (pose && typeof pose === "object") { // FREE ARM: any angles. sh = upper arm from straight down (deg, + = away from the body), el = elbow bend (deg, + = hand swings up), reach 0.6..1.3 = arm length
      const Lh = 0.46 * HH * (pose.reach ?? 1), a1 = rad(pose.sh ?? 8), a2 = a1 + rad(pose.el ?? 0);
      const el = [s[0] + side * Math.sin(a1) * Lh + side * 4 * u, s[1] + Math.cos(a1) * Lh], hd = [el[0] + side * Math.sin(a2) * Lh, el[1] + Math.cos(a2) * Lh];
      return { pts: [s, el, hd], front: !!pose.front, finger: !!pose.finger, thumb: !!pose.thumb };
    }
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const report = { miss: { L: arms[0].miss || 0, R: arms[1].miss || 0 } };
  if (layer) { // front card: only the fingers of one gripping hand, drawn over the prop
    const a = arms[layer === "hand-L" ? 0 : 1];
    if (a.grip) clGrip(p, a.pts[2][0], a.pts[2][1], a.grip.axis, u, "fingers");
    p.rot = null; return report;
  }
  const drawArm = (a) => {
    // IK elbows are real joints; named poses keep their smooth curve
    const path = a.grip ? [a.pts[0], a.pts[1], a.pts[2]] : curve(a.pts[0], a.pts[1], a.pts[2]);
    clTube(p, path, 5.2 * u, armCol, u);
    const [hx, hy] = a.pts[2], [ex, ey] = a.pts[1];
    // sleeve bunches inside the bent elbow
    const bx = (a.pts[0][0] + hx) / 2 - ex, by = (a.pts[0][1] + hy) / 2 - ey, bl = Math.hypot(bx, by);
    if (bl > 8 * u) for (const k of [-1, 1]) p.stroke([[ex + bx / bl * 1.5 * u - by / bl * k * 2 * u, ey + by / bl * 1.5 * u + bx / bl * k * 2 * u], [ex + bx / bl * 5 * u - by / bl * k * 3.5 * u, ey + by / bl * 5 * u + bx / bl * k * 3.5 * u]], 1.1 * u, "#2a143099");
    if (a.grip) { clGrip(p, hx, hy, a.grip.axis, u, "palm"); return; }
    p.dot(hx, hy, 5.5 * u);
    p.dot(hx + Math.sign(SCENE.dir[0] || -1) * 1.8 * u, hy - Math.sign(SCENE.dir[1] || 1) * 1.8 * u, 1.3 * u, "#ffffff55");
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso: silhouette faces the camera; everything on it is addressed round the body and turns with bodyYaw
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D), SD = clSurface(dp, bodyYaw), hem = sole - 0.35 * HH;
    p.poly(dp, O.dress, 0);
    p.clip(dp, () => { // pleats hang round the skirt, so they travel with the turn
      for (let k = 0; k < 10; k++) { const th = k * Math.PI / 5 + 0.3; clFold(p, SD, [th, torsoBot - 0.05 * HH], [th * 1.02, hem - 4 * u], u, 0.9); }
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SD, [[th, chin], [th, hem]], 2.6 * u, O.stripes.color); }
      if (typeof ccDressDetails === "function") ccDressDetails(p, O, SD, torsoBot - 0.05 * HH, hem, u);
    });
    clLightCloth(p, dp, u); p.inkRing(dp, ow, thick); clEdge(p, dp, u);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]], SK = clSurface(sk, bodyYaw);
    p.poly(sk, O.tunic, 0);
    p.clip(sk, () => {
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SK, [[th, torsoBot - 0.2 * HH], [th, torsoBot + 0.3 * HH]], 2.6 * u, O.stripes.color); }
      for (const th of [-1.5, -0.55, 0.55, 1.5, 2.6, -2.6]) clFold(p, SK, [th, torsoBot - 0.02 * HH], [th * 1.05, torsoBot + 0.27 * HH], u, 0.7);
      if (O.armor) for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; clPatch(p, SK, [[t - 0.2, torsoBot - 0.05 * HH], [t + 0.2, torsoBot - 0.05 * HH], [t + 0.2, torsoBot + 0.22 * HH], [t - 0.2, torsoBot + 0.22 * HH]], old ? "#5e4632" : LEATHER, 1.6 * u); }
    });
    clLightCloth(p, sk, u); p.poly(sk, null, ow * 0.8); clEdge(p, sk, u, 3);
  }
  const TS = clSurface(tp, bodyYaw), beltY = torsoBot - 0.24 * HH, neckY = chin + 0.02 * HH;
  const ringY = (y) => { const r = []; for (let i = 0; i <= 8; i++) r.push([-Math.PI + i * Math.PI / 4, y]); return r; };
  p.poly(tp, O.tunic, 0);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0], [tcx + 1.5 * T.a, y1], [tcx - 1.5 * T.a, y1]], c, 0);
        clLine(p, TS, ringY(y1), 1.8 * u);
        for (const t of [-2.1, -0.7, 0.7, 2.1]) clButton(p, TS, t, (y0 + y1) / 2, 2.2 * u, BRASS, u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -3; i <= 4; i++) clButton(p, TS, i * 0.75, torsoBot - 0.2 * HH, 2.6 * u, BRASS, u);
      if (old) for (let i = 0; i < 6; i++) clPatch(p, TS, ellPts(i * 1.9 - 3, top + (bot - top) * ((i * 0.31) % 1), 0.16, 3 * u, 0, 360, 0, 10), "#8a4b22");
    } else {
      if (O.stripes) {
        const n = O.stripes.n ?? 14;
        if (O.stripes.dir === "h") for (let i = 1; i < 8; i++) clLine(p, TS, ringY(chin + i * (torsoBot - chin) / 8), 3 * u, O.stripes.color);
        else for (let k = 0; k < n; k++) { const th = k * 2 * Math.PI / n + 0.22; clLine(p, TS, [[th, chin - 0.2 * HH], [th, torsoBot]], 2.6 * u, O.stripes.color); }
      }
      // side and back seams: they come into view as the body turns
      for (const th of [-CL_HP, CL_HP, Math.PI]) clLine(p, TS, [[th, chin + 0.1 * HH], [th, torsoBot]], 1.1 * u, "#2a143077");
      if (!O.noBelt) {
        const belt = O.apron ? "#5a3b2a" : "#e2c27a";
        for (const [w, col] of [[0.052 * HH + 2.4 * u, INK], [0.052 * HH, belt]]) clLine(p, TS, ringY(beltY), w, col);
        clPatch(p, TS, [[-0.13, beltY - 0.04 * HH], [0.13, beltY - 0.04 * HH], [0.13, beltY + 0.04 * HH], [-0.13, beltY + 0.04 * HH]], BRASS, 1.4 * u);
      }
      if (O.buttons || O.tie) clLine(p, TS, [[0.02, neckY + 0.1 * HH], [0.02, beltY - 0.04 * HH]], 1.3 * u);   // placket
      if (O.buttons && !O.tie) for (let i = 0; i < 4; i++) clButton(p, TS, 0.14, neckY + 0.2 * HH + i * (beltY - neckY - 0.3 * HH) / 3, 3 * u, O.buttons, u);
      if (O.pocket) {
        const y = neckY + 0.3 * HH, c = typeof O.pocket === "string" ? O.pocket : O.tunic;
        clPatch(p, TS, [[-0.95, y], [-0.38, y], [-0.38, y + 0.17 * HH], [-0.66, y + 0.21 * HH], [-0.95, y + 0.17 * HH]], c, 1.6 * u);
        clLine(p, TS, [[-0.95, y + 0.045 * HH], [-0.38, y + 0.045 * HH]], 1.2 * u);
      }
      if (O.tie) {
        const k = neckY + 0.1 * HH;
        clPatch(p, TS, [[-0.1, k + 0.07 * HH], [0.1, k + 0.07 * HH], [0.2, beltY - 0.09 * HH], [0, beltY - 0.01 * HH], [-0.2, beltY - 0.09 * HH]], O.tie, 1.8 * u);
        for (let i = 1; i < 4; i++) { const y = k + 0.07 * HH + i * 0.11 * HH; clLine(p, TS, [[-0.13, y + 0.035 * HH], [0.13, y - 0.015 * HH]], 2 * u, mix(O.tie, "#ffffff", 0.45)); }
        clPatch(p, TS, [[-0.16, k], [0.16, k], [0.09, k + 0.075 * HH], [-0.09, k + 0.075 * HH]], O.tie, 1.8 * u);
      }
      if (O.buttons || O.tie) for (const sd of [-1, 1]) clPatch(p, TS, [[0, neckY + 0.085 * HH], [sd * 0.5, neckY - 0.03 * HH], [sd * 0.58, neckY + 0.14 * HH]], mix(O.tunic, "#ffffff", 0.3), 1.7 * u);
      else if (!O.jacket && !O.hoodie && !O.schoolCollar && !O.jersey && !O.vneck && !O.shawl) clLine(p, TS, [[-0.34, neckY], [0, neckY + 0.14 * HH], [0.34, neckY]], 2 * u);
      if (O.toga) clPatch(p, TS, [[-1.45, chin - 0.06 * HH], [1.45, torsoBot - 0.22 * HH], [1.45, torsoBot - 0.04 * HH], [-1.45, chin + 0.14 * HH]], O.toga, 1.8 * u);
      if (typeof ccTorsoDetails === "function") ccTorsoDetails(p, O, TS, chin, torsoBot, beltY, neckY, HH, u);
      // fabric bunches above the belt and under the arms; more on the side the body leans into
      for (const th of [-0.55, 0.62, -2.4, 2.4]) clFold(p, TS, [th - 0.32, beltY - 0.13 * HH], [th + 0.24, beltY - 0.045 * HH], u);
      for (const sd of [-1, 1]) {
        const raised = arms[sd < 0 ? 0 : 1].pts[2][1] < chin + 0.5 * HH ? 1.3 : 0.75, y = chin + 0.3 * HH;
        clFold(p, TS, [sd * 1.4, y], [sd * 0.7, y + 0.14 * HH], u, raised);
        if (sd * tilt > 4) clFold(p, TS, [sd * 1.5, y + 0.3 * HH], [sd * 0.35, y + 0.36 * HH], u, 1.2);
      }
    }
  });
  clLightCloth(p, tp, u);
  p.inkRing(tp, ow, thick); clEdge(p, tp, u);
  if (O.apron && !O.armor) { // tied over the shirt, still wrapped round the body
    const a = [[tcx - 1.02 * T.a, torsoBot - 0.45 * HH], [tcx + 1.02 * T.a, torsoBot - 0.45 * HH], [tcx + 1.08 * T.a, torsoBot + 0.24 * HH], [tcx - 1.08 * T.a, torsoBot + 0.24 * HH]], AS = clSurface(a, bodyYaw);
    const bib = clPatch(p, AS, [[-0.78, beltY], [0.78, beltY], [0.9, torsoBot + 0.2 * HH], [-0.9, torsoBot + 0.2 * HH]], O.apron, 1.8 * u);
    if (typeof ccApronDetails === "function") ccApronDetails(p, O, AS, beltY, torsoBot + 0.2 * HH, u);
    clPatch(p, AS, [[-0.3, beltY + 0.1 * HH], [0.3, beltY + 0.1 * HH], [0.28, beltY + 0.24 * HH], [-0.28, beltY + 0.24 * HH]], mul(O.apron, [0.93, 0.92, 0.9]), 1.4 * u);
    for (const th of [-0.55, 0.55]) clFold(p, AS, [th, beltY + 0.04 * HH], [th * 1.25, torsoBot + 0.17 * HH], u, 0.8);
    if (bib) { clLightCloth(p, bib, u, { k: 0.8 }); clEdge(p, bib, u, 2.5); }
  }
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- long hair, front locks over the shoulders ----
  if (O.long && O.hair && !back) {
    const hcol = O.hair;
    for (const sd of [-1, 1]) {
      const away = Math.max(0, sd * Math.sin(rad(headYaw))), tuck = (x) => cx + (x - cx) * (1 - 0.3 * away); // the far lock slides in behind the head, never pops
      const lk = hang([[0.92, -0.3], [1.2, 0.04], [1.15, 0.6], [0.95, 0.72], [0.78, 0.3]].map(([kx, ky]) => [tuck(cx + sd * kx * H.a), chin + ky * HH]));
      p.poly(lk, hcol, 0); clShadeHead(p, lk, cx + sd * H.a, chin + 0.2 * HH, 0.6 * HH, tilt + headTilt, u, 0.5); p.inkRing(lk, ow * 0.8, thick);
      p.stroke(hang([[tuck(cx + sd * 1.0 * H.a), chin + 0.05 * HH], [tuck(cx + sd * 1.02 * H.a), chin + 0.55 * HH]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74]));
    }
  }
  if (O.long && O.hair && back) hairBack();
  if (!back && typeof ccHairFront === "function") ccHairFront(p, O, H, cx, hc, chin, HH, u, ow, thick, tilt + headTilt, headYaw + 22 * facing, hang);
  if (back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hc, chin, HH, u, ow, thick, tilt + headTilt, headYaw + 22 * facing, hang);
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = (Ah || headDy) ? [rad(Ah), cx, chin, cpx - cx, cpy - chin + headDy] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet && !O.riderHelmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  if (white) litHead(p, hp, H, cx, hc, Ah, { yaw: Math.max(-70, Math.min(70, headYaw + 22 * facing)), dir: opts.lightDir, rim: opts.rim, thr: opts.thr, shadow: opts.shadowCol, amt: opts.shadowAmt });
  else p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (typeof ccHeadTop === "function" && ccHeadTop(p, O, H, hp, cx, hc, Ah, headYaw + 22 * facing, ow * 0.85, thick, u)) {
    // handled by custom cast headwear/hair
  } else if (O.cap) clCap(p, O.cap, H, hp, cx, hc, Ah, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.hair) clHair(p, O.hair, H, hp, cx, hc, Ah, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (!back) faceLive(p, cx, hc, W, FACEV, { facing: facingE, look, lookY, blink: lid, blinkL, blinkR, brim: helmet, moustache: O.beard ? O.beard : O.moustache, stout: !!O.stout, squeeze,
    browCol: O.brows, lashes: !!(O.lashes ?? O.long) });
  // ---- extra details: lashes, blush, earrings, hair clip, glasses, wrinkles, mole ----
  if (!back) {
    const fxx = cx + 7 * u * facingE, eyeY = hc;
    if (O.blush ?? O.long) for (const sd of [-1, 1]) p.ell(fxx + sd * 29 * u, hc + 11 * u, 7 * u, 4.2 * u, "#ff7a7a55", 0);
    if (O.earring && O.earringStyle !== "hoop") for (const sd of [-1, 1]) p.dot(cx + sd * (H.a * 0.98), hc + 0.28 * H.b, 2.8 * u, O.earring);
    if (O.clip) { const bx = cx + 0.66 * H.a, by = hc - 0.6 * H.b; p.ell(bx - 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.ell(bx + 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.dot(bx, by, 2.6 * u, O.clip); }
    if (O.wrinkles) {
      for (let k = 0; k < 2; k++) p.stroke([[fxx - 15 * u, hc - 33 * u + k * 5 * u], [fxx, hc - 35 * u + k * 5 * u], [fxx + 15 * u, hc - 33 * u + k * 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5]));
      for (const sd of [-1, 1]) { p.stroke([[fxx + sd * 29 * u, hc - 2 * u], [fxx + sd * 34 * u, hc - 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); p.stroke([[fxx + sd * 29 * u, hc + 2 * u], [fxx + sd * 34 * u, hc + 3 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); }
    }
    if (O.glasses && O.glassesStyle !== "cat") {
      for (const sd of [-1, 1]) { const x = fxx + sd * 13 * u * squeeze; p.stroke(ellPts(x, eyeY, 10.5 * u * squeeze, 9 * u, 0, 360, 0, 28), 1.8 * u, O.glasses); }
      p.stroke([[fxx - 2.5 * u * squeeze, eyeY - 1 * u], [fxx + 2.5 * u * squeeze, eyeY - 1 * u]], 1.6 * u, O.glasses);
    }
    if (O.mole) p.dot(fxx + O.mole * 20 * u, hc + 8 * u, 1.7 * u, "#3a2418");
    if (typeof ccFaceExtras === "function") ccFaceExtras(p, O, H, cx, hc, fxx, eyeY, squeeze, u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
  return report;
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
