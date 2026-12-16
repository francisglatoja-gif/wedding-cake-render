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
