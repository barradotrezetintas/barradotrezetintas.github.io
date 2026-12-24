/* Barrado Treze — Simulador "Pinte sua parede"
   Canvas 2D, sem loop contínuo: calcula só quando algo muda e desenha só onde se pinta. */
(function () {
  if (window.BarradoParede) return;

  var WA = '551636336330';
  var DEF_COLORS = [
    ['c-salvia','Verde Sálvia','#8C9C82','Suvinil D147','Suvinil'],['c-cromio','Crômio','#E9A23B','Suvinil E152','Suvinil'],
    ['c-terracota','Terracota','#B65A3C','Suvinil C089','Suvinil'],['c-petroleo','Azul Petróleo','#1F4E5F','Suvinil N213','Suvinil'],
    ['c-algodao','Algodão Egípcio','#EFE9DD','Suvinil B001','Suvinil'],['c-camurca','Camurça','#C9A27E','Suvinil C045','Suvinil'],
    ['c-grafite','Grafite Urbano','#4A4C50','Suvinil N108','Suvinil'],['c-rosa-argila','Rosa Argila','#D29A8C','Suvinil R061','Suvinil'],
    ['c-oliva','Oliva Profundo','#5E6142','Suvinil D202','Suvinil'],['c-areia','Areia da Praia','#E3D3B8','Suvinil C012','Suvinil'],
    ['c-sw7005','Pure White','#EDECE6','SW 7005','Sherwin-Williams'],['c-sw7008','Alabaster','#EDEAE0','SW 7008','Sherwin-Williams'],
    ['c-sw7029','Agreeable Gray','#D1CBC1','SW 7029','Sherwin-Williams'],['c-sw7036','Accessible Beige','#D1C7B8','SW 7036','Sherwin-Williams'],
    ['c-sw6244','Naval','#2F3D4C','SW 6244','Sherwin-Williams'],['c-sw9130','Evergreen Fog','#95978A','SW 9130','Sherwin-Williams'],
    ['c-sw7048','Urbane Bronze','#54504A','SW 7048','Sherwin-Williams'],['c-sw6258','Tricorn Black','#2F2F30','SW 6258','Sherwin-Williams'],
    ['c-sw6239','Upward','#BFC9D0','SW 6239','Sherwin-Williams'],['c-sw6106','Kilim Beige','#D7C5AE','SW 6106','Sherwin-Williams'],
    ['c-glasu-coral','Coral Vivo','#E8604C','Glasu! GL-310','Glasu!'],['c-glasu-amarelo','Amarelo Sol','#F2C230','Glasu! GL-120','Glasu!'],
    ['c-glasu-azul','Azul Ladrilho','#2E5FA3','Glasu! GL-415','Glasu!'],['c-glasu-verde','Verde Bandeira','#2F7D59','Glasu! GL-520','Glasu!']
  ].map(function (a) { return { id: a[0], name: a[1], hex: a[2], code: a[3], brand: a[4] }; });

  function loadColors() {
    try {
      var d = JSON.parse(localStorage.getItem('barrado-db-v1') || 'null');
      var c = d && d.state && d.state.colors;
      if (Array.isArray(c)) {
        c = c.filter(function (x) { return x && /^#[0-9a-f]{6}$/i.test(x.hex) && x.name; });
        if (c.length >= 4) return c;
      }
    } catch (e) {}
    return DEF_COLORS;
  }

  var PRODUTOS = [
    { id: 'tinta', label: 'Tinta', sub: 'Lisa ou texturizada' },
    { id: 'cimento', label: 'Cimento queimado', sub: 'Efeito decorativo' },
    { id: 'pedra', label: 'Pedras naturais', sub: 'Revestimento' }
  ];
  var TONS = {
    cimento: [
      { id: 'ci-branco', name: 'Cimento Branco', hex: '#CFCDC6', kc: 0.62 }, { id: 'ci-claro', name: 'Cimento Claro', hex: '#B5B2AA', kc: 0.8 },
      { id: 'ci-natural', name: 'Cimento Natural', hex: '#949189', kc: 1 }, { id: 'ci-areia', name: 'Cimento Areia', hex: '#B2A690', kc: 0.85 },
      { id: 'ci-grafite', name: 'Cimento Grafite', hex: '#5D5C59', kc: 0.9 }, { id: 'ci-ferrugem', name: 'Cimento Oxidado', hex: '#8A6A55', kc: 1 }
    ],
    /* paletas tiradas das amostras reais (k-means sobre as fotos dos revestimentos) */
    pedra: [
      { id: 'pd-terra', tile: 'pd-terra.webp', ppm: 0.9, name: 'Terra Natural', hex: '#A08A72', pal: [['#9d866f', 31], ['#b69b80', 29], ['#816b54', 19], ['#c8b39e', 12], ['#554734', 7], ['#efece6', 2]] },
      { id: 'pd-areia', tile: 'pd-areia.webp', ppm: 0.9, name: 'Areia Dourada', hex: '#CDB892', pal: [['#ceba92', 27], ['#dac7a3', 26], ['#c1ab80', 21], ['#e9d8b5', 14], ['#ae976c', 10], ['#90784c', 2]] },
      { id: 'pd-cinza', tile: 'pd-cinza.webp', ppm: 0.9, name: 'Granilha Cinza', hex: '#A9ABA4', pal: [['#acafa7', 26], ['#c0c3bc', 24], ['#989a92', 20], ['#808078', 13], ['#d6dad5', 12], ['#5c5c56', 5]] },
      { id: 'pd-mix', tile: 'pd-mix.webp', ppm: 1.6, name: 'Mix Escuro', hex: '#736F65', pal: [['#6b675c', 24], ['#858175', 19], ['#504e45', 19], ['#a49e90', 13], ['#2e2c26', 10], ['#c9c9c2', 7], ['#8a6a45', 5], ['#5d6670', 3]] },
      { id: 'pd-neve', tile: 'pd-neve.webp', ppm: 0.9, name: 'Branco Neve', hex: '#E2E0DA', pal: [['#ebe9e3', 30], ['#dcdad3', 25], ['#f5f4f0', 18], ['#c9c6bd', 15], ['#b3afa5', 8], ['#8f8b82', 4]] }
    ]
  };
  /* cimento queimado: textura REAL (parede de cimento queimado fotografada, luz removida; valor = brilho relativo, 0.5..1.5) */
  var CI_TILE = { tile: 'ci-real.webp', ppm: 0.556, lum: 1 };
  /* tabela grão→cor (256 entradas, linear) */
  function palLut(pal) {
    var lut = new Float32Array(768), tot = 0, acc = 0, j = 0; pal.forEach(function (p) { tot += p[1]; });
    for (var k = 0; k < 256; k++) {
      while (j < pal.length - 1 && (k + 0.5) / 256 > (acc + pal[j][1]) / tot) { acc += pal[j][1]; j++; }
      var c = hexRgb(pal[j][0]); lut[k * 3] = TOLIN[c[0]] * 1.06; lut[k * 3 + 1] = TOLIN[c[1]] * 1.06; lut[k * 3 + 2] = TOLIN[c[2]] * 1.06;
    }
    return lut;
  }
  /* ambientes reais: largura visível da parede (mm) e foco vertical do recorte */
  var SCENES = [
    { id: 'sala', label: 'Sala clara', wmm: 4300, fy: 0.5, fg: 1, gr: 0.008 },
    { id: 'concreto', label: 'Living', wmm: 4400, fy: 0.38, fg: 1, mv: 4, gr: 0.022 },
    { id: 'cimento', label: 'Estar', wmm: 2700, fy: 0.55, fg: 1, gr: 0.02 },
    { id: 'tv', label: 'Sala TV', wmm: 6500, fy: 0.49, fg: 1, mv: 9, gr: 0.018 },
    { id: 'lareira', label: 'Lareira', wmm: 7000, fy: 0.45, fg: 1, mv: 1, gr: 0.01 }
  ];
  var TEXTURAS = [
    { id: 'lisa', label: 'Lisa' }, { id: 'grafiato', label: 'Grafiato' },
    { id: 'chapisco', label: 'Chapisco' }, { id: 'rustica', label: 'Rústica' }
  ];
  var ACAB = [
    { id: 'fosco', label: 'Fosco', ks: 0.0, sh: 6, rk: 0 },
    { id: 'acetinado', label: 'Acetinado', ks: 0.05, sh: 18, rk: 0.35 },
    { id: 'semibrilho', label: 'Semibrilho', ks: 0.10, sh: 48, rk: 0.7 },
    { id: 'brilhante', label: 'Brilhante', ks: 0.2, sh: 120, rk: 1.25 }
  ];
  var LUZES = [
    { id: 'dia', label: 'Dia', L: [-0.74, -0.30, 0.60], tint: [1.0, 0.995, 0.975], amb: 0.42 },
    { id: 'tarde', label: 'Fim de tarde', L: [-0.88, -0.08, 0.47], tint: [1.07, 0.93, 0.79], amb: 0.40 },
    { id: 'noite', label: 'Noite', L: [0.0, -0.86, 0.51], tint: [1.10, 0.90, 0.70], amb: 0.38 },
    { id: 'led', label: 'LED frio', L: [-0.1, -0.35, 0.93], tint: [0.94, 0.98, 1.05], amb: 0.55 }
  ];

  /* ---------- utilidades ---------- */
  var TOLIN = new Float32Array(256), TOSRGB = new Uint8ClampedArray(4096);
  (function () {
    for (var i = 0; i < 256; i++) { var c = i / 255; TOLIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    for (var j = 0; j < 4096; j++) { var l = j / 4095; var s = l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055; TOSRGB[j] = Math.round(s * 255); }
  })();
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sstep(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function makeNoise(seed) {
    var r = rng(seed), perm = new Uint8Array(512), val = new Float32Array(256), i;
    for (i = 0; i < 256; i++) { perm[i] = i; val[i] = r(); }
    for (i = 255; i > 0; i--) { var j = (r() * (i + 1)) | 0, t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    for (i = 0; i < 256; i++) perm[i + 256] = perm[i];
    return function (x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), X = xi & 255, Y = yi & 255;
      var a = val[perm[X + perm[Y]]], b = val[perm[X + 1 + perm[Y]]], c = val[perm[X + perm[Y + 1]]], d = val[perm[X + 1 + perm[Y + 1]]];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  function fbm(n, x, y, oct) { var s = 0, a = 0.5, f = 1, t = 0; for (var o = 0; o < oct; o++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2.03; } return s / t; }

  /* ---------- superfícies em escala física (f = pixels por milímetro na parede) ---------- */
  var surfCache = {};
  function hash2(a, b, s) { var h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function boxBlur(src, W, H, r) {
    var tmp = new Float32Array(W * H), out = new Float32Array(W * H), x, y, acc, k = 1 / (2 * r + 1);
    for (y = 0; y < H; y++) { var o = y * W; acc = src[o] * (r + 1); for (x = 1; x <= r; x++) acc += src[o + Math.min(x, W - 1)];
      for (x = 0; x < W; x++) { tmp[o + x] = acc * k; acc += src[o + Math.min(x + r + 1, W - 1)] - src[o + Math.max(x - r, 0)]; } }
    for (x = 0; x < W; x++) { acc = tmp[x] * (r + 1); for (y = 1; y <= r; y++) acc += tmp[Math.min(y, H - 1) * W + x];
      for (y = 0; y < H; y++) { out[y * W + x] = acc * k; acc += tmp[Math.min(y + r + 1, H - 1) * W + x] - tmp[Math.max(y - r, 0) * W + x]; } }
    return out;
  }
  /* paredes laterais em perspectiva: coordenadas no plano da parede (escorço), a partir do ponto de fuga.
     pw = { vx, vy, fc, dl, dr } em pixels da tela; U,V = posição no plano, em pixels da parede no ponto mais próximo */
  function warpArrays(pw, W, H) {
    var N = W * H, U = new Float32Array(N), V = new Float32Array(N), x, y, i = 0, mn = 0.06 * W;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
      var d = x + 0.5 - pw.vx, sg = d < 0 ? -1 : 1, ad = Math.max(Math.abs(d), mn), dr = sg < 0 ? pw.dl : pw.dr, k = dr / ad;
      U[i] = pw.vx + sg * (dr + pw.fc * (1 - k)); V[i] = pw.vy + (y + 0.5 - pw.vy) * k;
    }
    return { U: U, V: V };
  }
  function getSurface(kind, W, H, f, pw) {
    f = f || 1;
    var key = kind + W + 'x' + H + ':' + f.toFixed(4) + (pw ? ':' + pw.id : ''), WA = pw ? warpArrays(pw, W, H) : null;
    if (surfCache[key]) return surfCache[key];
    var N = W * H, h = new Float32Array(N), av = new Float32Array(N), ws = null, q = null, q2 = null, qb = null, keep = 1, amp, x, y, i = 0, X, Y;
    var n1 = makeNoise(11), n2 = makeNoise(29), n3 = makeNoise(53), n4 = makeNoise(71);
    var fe = Math.max(f, 0.72); /* texturas finas: nunca menores que ~1 px */
    function vis(mm) { return sstep(0.7, 2.2, mm * fe); }
    var aoK = 0, aoR = 2;
    if (kind === 'lisa') {
      amp = fe * 0.5; var v1 = vis(1.2), v2 = vis(0.7);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        if (WA) { X = WA.U[i] / fe; Y = WA.V[i] / fe; } else { X = x / fe; Y = y / fe; }
        h[i] = 0.05 * v1 * (n1(X / 1.2, Y / 1.2) - 0.5) + 0.025 * v2 * (n2(X / 0.7, Y / 0.7) - 0.5) + 0.9 * (fbm(n3, X / 380, Y / 380, 3) - 0.5);
        av[i] = 1 + 0.012 * (fbm(n4, X / 90, Y / 90, 2) - 0.5);
      }
    } else if (kind === 'grafiato') {
      amp = fe * 0.5; aoK = 1.1; aoR = Math.max(1, Math.round(1.2 * fe));
      var g1v = vis(1.5), g2v = vis(0.9), gr = vis(0.5);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        if (WA) { X = WA.U[i] / fe; Y = WA.V[i] / fe; } else { X = x / fe; Y = y / fe; }
        var u = X + 5 * (fbm(n3, X / 70, Y / 340, 2) - 0.5);
        var r = 0.5 + 0.42 * g1v * (n1(u / 1.5, Y / 30) - 0.5) + 0.26 * g2v * (n2(u / 0.9, Y / 13) - 0.5) + 0.34 * (n4(u / 3.2, Y / 70) - 0.5);
        var ridge = sstep(0.36, 0.68, r);
        h[i] = 0.85 * ridge + 0.1 * gr * (n3(X / 0.5, Y / 0.5) - 0.5) + 0.3 * (fbm(n1, X / 40 + 7, Y / 120, 2) - 0.5);
        av[i] = 0.95 + 0.07 * ridge;
      }
    } else if (kind === 'chapisco') {
      amp = fe * 0.5 * 0.9; aoK = 1.0; aoR = Math.max(1, Math.round(1.6 * fe));
      var sv = vis(1.5), gv = vis(0.5);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        if (WA) { X = WA.U[i] / fe; Y = WA.V[i] / fe; } else { X = x / fe; Y = y / fe; }
        var c = fbm(n1, X / 3.4, Y / 3.4, 3), bump = sstep(0.5, 0.74, c);
        var sp2 = sv * sstep(0.62, 0.8, n2(X / 1.5 + 3, Y / 1.5));
        h[i] = 1.2 * bump + 0.45 * sp2 * (1 - bump) + 0.1 * gv * (n3(X / 0.5, Y / 0.5) - 0.5) + 0.25 * (fbm(n4, X / 45, Y / 45, 2) - 0.5);
        av[i] = 0.97 + 0.05 * bump;
      }
    } else if (kind === 'rustica') {
      amp = fe * 0.5 * 0.8; aoK = 0.8; aoR = Math.max(1, Math.round(3 * fe));
      var rv = vis(0.6);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        if (WA) { X = WA.U[i] / fe; Y = WA.V[i] / fe; } else { X = x / fe; Y = y / fe; }
        var wx = X / 17 + 1.6 * fbm(n2, X / 80, Y / 80, 2), wy = Y / 12 + 1.6 * fbm(n3, X / 80 + 5, Y / 80, 2);
        var rr = fbm(n1, wx, wy, 4), rg = 1 - Math.abs(2 * rr - 1);
        h[i] = 0.9 * rg * rg * rg * rg + 0.35 * rr + 0.08 * rv * (n4(X / 0.6, Y / 0.6) - 0.5);
        av[i] = 0.97 + 0.05 * rr;
      }
    } else if (kind === 'cimento') {
      /* cimento queimado: nuvens + passadas de desempenadeira (lâmina reta = aresta viva, outro lado esfumado) + manchas e poros */
      amp = Math.max(f, 0.3) * 0.5; ws = new Float32Array(N);
      var fc = Math.max(f, 0.09), R = rng(97), cell = Math.max(24, Math.round(160 * fc)), gx = Math.ceil(W / cell) + 1, gy = Math.ceil(H / cell) + 1;
      var buckets = []; for (var bI = 0; bI < gx * gy; bI++) buckets.push([]);
      var meanA = 210 * 120 * 0.5 * fc * fc, count = Math.min(16000, Math.round(2.6 * W * H / meanA)), nk = 1 / (45 * fc);
      for (var sI = 0; sI < count; sI++) {
        var La = (110 + R() * 220) * fc, Wb = (60 + R() * 150) * fc, th = R() * Math.PI * 2, cx = R() * (W + La) - La / 2, cy = R() * (H + La) - La / 2;
        var stk = { cx: cx, cy: cy, c: Math.cos(th), s: Math.sin(th), ha: La / 2, wb: Wb, k: (R() - 0.5) * 0.6 / La, dt: (R() - 0.5) * 0.3, op: 0.4 + R() * 0.55, o: R() * 200, es: R() < 0.6 ? 1 : -1, lw: Math.max(0.6, 0.7 * fc / 0.3) };
        var rad = stk.ha + stk.wb, bx0 = Math.max(0, Math.floor((cx - rad) / cell)), bx1 = Math.min(gx - 1, Math.floor((cx + rad) / cell)), by0 = Math.max(0, Math.floor((cy - rad) / cell)), by1 = Math.min(gy - 1, Math.floor((cy + rad) / cell));
        for (var by = by0; by <= by1; by++) for (var bx = bx0; bx <= bx1; bx++) buckets[by * gx + bx].push(stk);
      }
      var pv = vis(1.0);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
        X = x / fc; Y = y / fc;
        var base = 1, line = 0, bk = buckets[((y / cell) | 0) * gx + ((x / cell) | 0)];
        for (var t = 0; t < bk.length; t++) {
          var S0 = bk[t], dx = x - S0.cx, dy = y - S0.cy, aa = dx * S0.c + dy * S0.s;
          if (aa > S0.ha || aa < -S0.ha) continue;
          var bb = -dx * S0.s + dy * S0.c - S0.k * aa * aa;
          if (bb < -2.5 || bb > S0.wb) continue;
          var ea = aa / S0.ha, e2 = ea * ea, tap = 1 - e2 * e2 * e2;
          var far = S0.wb * (0.45 + 0.55 * n2(aa * nk + S0.o, S0.o));
          var wgt = sstep(-0.7, 0.7, bb) * (1 - sstep(far * 0.35, far, bb)) * tap * S0.op;
          if (wgt > 0) base += (1 + S0.dt - base) * wgt;
          if (bb < 2.5) { var dl = bb / S0.lw; line += S0.es * Math.exp(-dl * dl) * tap * S0.op; }
        }
        var cloud = fbm(n1, X / 650, Y / 480, 4), mid = fbm(n2, X / 110, Y / 85, 3), blot = sstep(0.6, 0.82, fbm(n4, X / 28 + 3, Y / 28, 3));
        var pore = pv * sstep(0.85, 0.95, n4(x / (1.1 * fe), y / (1.1 * fe)));
        av[i] = base * (1 + 0.3 * (cloud - 0.5) + 0.12 * (mid - 0.5)) * (1 - 0.07 * blot) * (1 + 0.07 * Math.max(-1.5, Math.min(1.5, line))) * (1 - 0.3 * pore) * (1 + 0.03 * (n3(x / (0.9 * fe), y / (0.9 * fe)) - 0.5));
        h[i] = 0.04 * line - 0.12 * pore + 0.4 * (cloud - 0.5);
        ws[i] = 0.25 * (fbm(n3, X / 300 + 9, Y / 300, 2) - 0.5);
      }
    } else if (kind === 'pedra') {
      /* revestimento de pedras naturais granuladas: grãos (Worley) com cor por grão */
      amp = Math.max(f, 1.2) * 0.18; q = new Uint8Array(N); q2 = new Uint8Array(N); qb = new Uint8Array(N);
      var fp = Math.max(f, 0.9), cs = 2.3 * fp, aa = Math.max(0.6, 0.12 * cs), close = sstep(3, 7, cs), rb = 0.42 - 0.08 * close, rv2 = 0.26 - 0.06 * close, binder = 0.55 - 0.3 * close;
      /* à distância a câmera soma vários grãos por pixel: o contraste grão-a-grão cai como numa foto real */
      keep = 0.42 + 0.58 * sstep(2.4, 9, cs);
      for (y = 0; y < H; y++) {
        var cyI = Math.floor(y / cs);
        for (x = 0; x < W; x++, i++) {
          var cxI = Math.floor(x / cs), best = -1e9, bH = 0, bI = 0, bJ = 0, second = -1e9, sI = 0, sJ = 0;
          for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
            var qx = cxI + ox, qy = cyI + oy, rr2 = cs * (rb + rv2 * hash2(qx, qy, 5));
            var px = (qx + 0.5 + 0.9 * (hash2(qx, qy, 1) - 0.5)) * cs, py = (qy + 0.5 + 0.9 * (hash2(qx, qy, 2) - 0.5)) * cs;
            var ddx = x + 0.5 - px, ddy = y + 0.5 - py, ell = 1 + 0.35 * (hash2(qx, qy, 6) - 0.5), dd = Math.sqrt(ddx * ddx * ell + ddy * ddy / ell);
            var sdist = rr2 - dd; /* >0 dentro do grão */
            if (sdist > best) { second = best; sI = bI; sJ = bJ; best = sdist; bH = rr2; bI = qx; bJ = qy; } else if (sdist > second) { second = sdist; sI = qx; sJ = qy; }
          }
          var inG = sstep(-aa, aa, best), tt = Math.max(0, 1 - best / bH), dome = Math.sqrt(Math.max(0, 1 - tt * tt));
          var seam = 1 - sstep(0, 1.1 * aa + 0.5, best - second); /* contato entre grãos vizinhos */
          var br = 0.92 + 0.16 * hash2(bI, bJ, 4), inner = (1 + 0.08 * (n1(x / (0.35 * cs), y / (0.35 * cs)) - 0.5)) * (1 + 0.07 * (fbm(n2, x / (14 * cs), y / (14 * cs), 3) - 0.5));
          q[i] = (hash2(bI, bJ, 3) * 255) | 0; q2[i] = (hash2(sI, sJ, 3) * 255) | 0;
          /* fronteira entre dois grãos: mistura de cor proporcional à área de cada um dentro do pixel */
          qb[i] = (127 * (1 - sstep(-1, 1, (best - second) / (aa + 0.35)))) | 0;
          h[i] = (0.6 * dome * inG - 0.25 * seam) * 2.3;
          av[i] = 1.32 * (inG * br * (0.86 - 0.3 * close + (0.2 + 0.45 * close) * dome) * inner * (1 - 0.3 * seam) + (1 - inG) * binder);
        }
      }
    }
    if (aoK > 0) {
      var bl = boxBlur(h, W, H, aoR);
      for (i = 0; i < N; i++) { var o2 = bl[i] - h[i]; if (o2 > 0) av[i] *= 1 - Math.min(0.35, aoK * o2); }
    }
    var sf = { h: h, av: av, ws: ws, q: q, q2: q2, qb: qb, keep: keep, amp: amp, W: W, H: H, kind: kind };
    surfCache[key] = sf;
    return sf;
  }

  /* ---------- luz sobre a FOTO real ---------- */
  var PHOTO = null; // { R,G,B (linear), A (máscara da parede), SH (sombreamento real da foto) }
  var lightCache = {};
  function windowPatch(u, v, skew, x0, x1, y0, y1) {
    var su = u - (v - y0) * skew;
    var inX = sstep(x0 - 0.035, x0 + 0.035, su) * (1 - sstep(x1 - 0.035, x1 + 0.035, su));
    var inY = sstep(y0 - 0.05, y0 + 0.05, v) * (1 - sstep(y1 - 0.05, y1 + 0.05, v));
    var mid = (x0 + x1) / 2, midY = (y0 + y1) / 2;
    var bars = 1 - 0.8 * (1 - sstep(0.006, 0.02, Math.abs(su - mid))) - 0.8 * (1 - sstep(0.008, 0.024, Math.abs(v - midY)));
    return inX * inY * Math.max(0, bars);
  }
  function getLight(sf, luz) {
    var key = sf.kind + sf.W + 'x' + sf.H + luz.id;
    if (lightCache[key]) return lightCache[key];
    var W = sf.W, H = sf.H, N = W * H, h = sf.h, amp = sf.amp;
    var S = new Float32Array(N), NH = new Float32Array(N), IW = new Float32Array(N), IN = new Float32Array(N), RF = new Float32Array(N);
    var L = luz.L, ll = Math.hypot(L[0], L[1], L[2]), lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll;
    var hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz); hx /= hl; hy /= hl; hz /= hl;
    var amb = luz.amb, kd = 1 - amb, flat = amb + kd * lz, x, y, i = 0;
    for (y = 0; y < H; y++) {
      var v = y / H, ym = y > 0 ? y - 1 : y, yp = y < H - 1 ? y + 1 : y;
      for (x = 0; x < W; x++, i++) {
        var xm = x > 0 ? x - 1 : x, xp = x < W - 1 ? x + 1 : x;
        var nx = -(h[y * W + xp] - h[y * W + xm]) * amp, ny = -(h[yp * W + x] - h[ym * W + x]) * amp;
        var inv = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= inv; ny *= inv; var nz = inv;
        var nd = nx * lx + ny * ly + nz * lz; if (nd < 0) nd = 0;
        S[i] = (amb + kd * nd) / flat;
        var nh = nx * hx + ny * hy + nz * hz; NH[i] = nh > 0 ? nh : 0;
        var u = x / W, iw, inn, rf;
        if (luz.id === 'zoom') {
          iw = inn = 1; rf = 0.25 * (1 - v);
        } else if (luz.id === 'dia') {
          iw = 1; inn = 1;
          rf = Math.exp(-Math.pow(u - 0.1, 2) / 0.03) * (1 - 0.5 * v);
        } else if (luz.id === 'tarde') {
          var base = 0.74 + 0.14 * (1 - u), wp = windowPatch(u, v, 0.9, 0.22, 0.46, 0.04, 0.62);
          iw = base + 0.62 * wp; inn = base * 0.97;
          rf = 0.8 * wp + 0.3 * Math.exp(-Math.pow(u - 0.25, 2) / 0.02);
        } else if (luz.id === 'noite') {
          var b0 = 0.34, cs = 0, cw = 0; rf = 0;
          for (var c = 0; c < 3; c++) {
            var cx = 0.2 + c * 0.3, dx = u - cx, spread = 0.0018 + 0.028 * Math.max(0, v - 0.0);
            /* facho de embutido (scallop): bico nítido no alto, abre e some até ~2/3 da parede */
            var cone = Math.exp(-dx * dx / spread) * sstep(0.0, 0.1, v - Math.abs(dx) * 0.9) * Math.exp(-v * 2.1);
            cs += cone; cw += Math.exp(-dx * dx / 0.03) * Math.exp(-v * 0.8); rf += cone * Math.exp(-dx * dx / 0.0012) * Math.exp(-v * 3);
          }
          inn = b0 + 0.06 * cw; iw = inn * (1 + 0.08 * cs);
        } else {
          iw = inn = 1.02 - 0.08 * Math.pow(Math.abs(u - 0.5) * 2, 3);
          rf = Math.exp(-Math.pow(v - 0.03, 2) / 0.006) * 0.7;
        }
        IW[i] = iw; IN[i] = inn; RF[i] = rf;
      }
    }
    var lt = { S: S, NH: NH, IW: IW, IN: IN, RF: RF };
    lightCache[key] = lt;
    return lt;
  }

  /* cálculo pesado (relevo + luz) num Web Worker, para não travar a rolagem */
  function computeFields(kind, W, H, luz, f, pw) {
    var sf = getSurface(kind, W, H, f, pw), lt = getLight(sf, luz);
    for (var k in lightCache) delete lightCache[k];
    var ks = Object.keys(surfCache); if (ks.length > 2) ks.slice(0, ks.length - 2).forEach(function (k) { delete surfCache[k]; });
    return { av: sf.av, ws: sf.ws, q: sf.q, q2: sf.q2, qb: sf.qb, keep: sf.keep, S: lt.S, NH: lt.NH, IW: lt.IW, IN: lt.IN, RF: lt.RF, W: W, H: H };
  }
  /* pedra natural: textura REAL das amostras (fotos), sintetizada sem repetição.
     Grade triangular com 3 recortes aleatórios da amostra por pixel, misturados preservando a variância
     (o grão continua nítido e não aparece emenda nem padrão repetido) */
  function pedraFields(q) {
    var lin = new Float32Array(256); for (var j = 0; j < 256; j++) { var c = j / 255; lin[j] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    return fetch(q.tile).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (bm) {
      var W = q.W, H = q.H, N = W * H, s = q.f / q.ppm, tw = Math.max(12, Math.round(bm.width * s)), th = Math.max(12, Math.round(bm.height * s));
      var oc = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(tw, th) : (function () { var e = document.createElement('canvas'); e.width = tw; e.height = th; return e; })();
      var x = oc.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(bm, 0, 0, tw, th); if (bm.close) bm.close();
      var d = x.getImageData(0, 0, tw, th).data, n = tw * th, TR = new Float32Array(n), TG = new Float32Array(n), TB = new Float32Array(n), mr = 0, mg = 0, mb = 0, i, p;
      for (i = 0, p = 0; i < n; i++, p += 4) { TR[i] = lin[d[p]]; TG[i] = lin[d[p + 1]]; TB[i] = lin[d[p + 2]]; mr += TR[i]; mg += TG[i]; mb += TB[i]; }
      mr /= n; mg /= n; mb /= n; var my = 0.2126 * mr + 0.7152 * mg + 0.0722 * mb;
      if (q.lum) { for (i = 0, p = 0; i < n; i++, p += 4) TR[i] = TG[i] = TB[i] = d[p] / 255 + 0.5; mr = mg = mb = 0; for (i = 0; i < n; i++) mr += TR[i]; mr /= n; mg = mb = mr; }
      var LUM = !!q.lum, R = Math.max(2.5, Math.min(tw, th) * (LUM ? 0.26 : 0.22)), m = R * 1.3, sx = Math.max(0, tw - 2 * m), sy = Math.max(0, th - 2 * m), inv = 1 / R, K = 1 / 1.15470054;
      var CR = new Float32Array(N), CG = new Float32Array(N), CB = new Float32Array(N), h = new Float32Array(N), av = new Float32Array(N);
      var VI = [0, 0, 0], VJ = [0, 0, 0], VW = [0, 0, 0], y, xx, k, WA = q.pw ? warpArrays(q.pw, W, H) : null, py0, px0;
      for (y = 0, i = 0; y < H; y++) {
        for (xx = 0; xx < W; xx++, i++) {
          if (WA) { px0 = WA.U[i]; py0 = WA.V[i]; } else { px0 = xx; py0 = y; }
          var a = px0 * inv - py0 * inv * 0.57735027, b = py0 * inv * 1.15470054, i0 = Math.floor(a), j0 = Math.floor(b), fa = a - i0, fb = b - j0, fz = 1 - fa - fb;
          if (fz > 0) { VI[0] = i0; VJ[0] = j0; VW[0] = fz; VI[1] = i0; VJ[1] = j0 + 1; VW[1] = fb; VI[2] = i0 + 1; VJ[2] = j0; VW[2] = fa; }
          else { VI[0] = i0 + 1; VJ[0] = j0 + 1; VW[0] = -fz; VI[1] = i0 + 1; VJ[1] = j0; VW[1] = 1 - fb; VI[2] = i0; VJ[2] = j0 + 1; VW[2] = 1 - fa; }
          var ar = 0, ag = 0, ab = 0, ws = 0;
          for (k = 0; k < 3; k++) {
            var vi = VI[k], vj = VJ[k], w = VW[k] * VW[k], ldx = px0 - (vi + vj * 0.5) * R, ldy = py0 - vj * K * R;
            if (LUM) { /* cimento: recortes espelhados/girados e emendas estreitas (marcas de desempenadeira não ficam "fantasma") */
              w *= w; var hf = hash2(vi, vj, 7), tq;
              if (hf < 0.5) ldx = -ldx; if (hf * 4 % 1 < 0.5) ldy = -ldy; if (hf * 16 % 1 < 0.5) { tq = ldx; ldx = ldy; ldy = tq; }
            }
            var px = (m + hash2(vi, vj, 1) * sx + ldx) | 0, py = (m + hash2(vi, vj, 2) * sy + ldy) | 0;
            if (px < 0) px = 0; else if (px >= tw) px = tw - 1; if (py < 0) py = 0; else if (py >= th) py = th - 1;
            var t = py * tw + px; ar += w * (TR[t] - mr); ag += w * (TG[t] - mg); ab += w * (TB[t] - mb); ws += w * w;
          }
          ws = 1 / Math.sqrt(ws);
          var r = mr + ar * ws, g = mg + ag * ws, bb = mb + ab * ws;
          CR[i] = r > 0 ? r : 0; CG[i] = g > 0 ? g : 0; CB[i] = bb > 0 ? bb : 0;
          h[i] = ((0.2126 * r + 0.7152 * g + 0.0722 * bb) / my - 1) * 0.55; av[i] = 1;
        }
      }
      if (q.lum) { for (i = 0; i < N; i++) { av[i] = CR[i] / mr; h[i] = (av[i] - 1) * 0.22; } CR = CG = CB = null; }
      var sf = { h: h, av: av, ws: null, q: null, amp: q.lum ? 0.3 : 0.45, W: W, H: H, kind: 'pedra-' + q.tile }, lt = getLight(sf, q.luz);
      for (var kk in lightCache) delete lightCache[kk];
      return { av: av, ws: null, CR: CR, CG: CG, CB: CB, S: lt.S, NH: lt.NH, IW: lt.IW, IN: lt.IN, RF: lt.RF, W: W, H: H };
    });
  }
  /* foto + mapa lidos dentro do Worker (OffscreenCanvas): nada de decodificação pesada na página */
  function photoFields(q) {
    var lin = new Float32Array(256); for (var j = 0; j < 256; j++) { var c = j / 255; lin[j] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    function bmp(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); }).then(function (b) { return createImageBitmap(b); }); }
    return Promise.all([bmp(q.img), bmp(q.map), q.fg ? bmp(q.fg).catch(function () { return null; }) : null]).then(function (r) {
      var im = r[0], mp = r[1], fgi = r[2], iw = im.width, ih = im.height, W = q.W, H = q.H, N = W * H, asp = H / W, sx, sy, sw, sh;
      if (asp < ih / iw) { sw = iw; sh = iw * asp; sx = 0; sy = (ih - sh) * q.fy; } else { sh = ih; sw = ih / asp; sy = 0; sx = (iw - sw) / 2; }
      var oc = new OffscreenCanvas(W, H), x = oc.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
      x.drawImage(im, sx, sy, sw, sh, 0, 0, W, H); var pd = x.getImageData(0, 0, W, H).data;
      var R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N), SH = new Float32Array(N), i, p, k = 1.6 / 255;
      for (i = 0, p = 0; i < N; i++, p += 4) { R[i] = lin[pd[p]]; G[i] = lin[pd[p + 1]]; B[i] = lin[pd[p + 2]]; }
      x.clearRect(0, 0, W, H); var mw = mp.width / iw, mh = mp.height / ih;
      x.drawImage(mp, sx * mw, sy * mh, sw * mw, sh * mh, 0, 0, W, H); var md = x.getImageData(0, 0, W, H).data;
      for (i = 0, p = 0; i < N; i++, p += 4) { A[i] = md[p] / 255; SH[i] = md[p + 1] * k; }
      /* cores reais dos objetos na borda (sem o halo da parede antiga): usadas só onde a tinta nova cobre a parede */
      var FI = null, FV = null;
      if (fgi) {
        x.clearRect(0, 0, W, H); var fw = fgi.width / iw, fh = fgi.height / ih;
        x.drawImage(fgi, sx * fw, sy * fh, sw * fw, sh * fh, 0, 0, W, H); var fd = x.getImageData(0, 0, W, H).data, nb = 0;
        FI = new Int32Array(N);
        for (i = 0, p = 3; i < N; i++, p += 4) if (fd[p] > 8 && A[i] > 0.004 && A[i] < 0.996) FI[i] = ++nb;
        FV = new Float32Array(nb * 3 + 3);
        for (i = 0, p = 0; i < N; i++, p += 4) if (FI[i]) { var o = FI[i] * 3, m = fd[p + 3] / 255; FV[o] = lin[fd[p]] * m + R[i] * (1 - m); FV[o + 1] = lin[fd[p + 1]] * m + G[i] * (1 - m); FV[o + 2] = lin[fd[p + 2]] * m + B[i] * (1 - m); }
        if (fgi.close) fgi.close();
      }
      if (im.close) im.close(); if (mp.close) mp.close();
      return { R: R, G: G, B: B, A: A, SH: SH, FI: FI, FV: FV, W: W, H: H, vis: sw / iw, sx: sx, sy: sy, sw: sw };
    });
  }
  var worker = null, wseq = 0, wcb = {};
  function getWorker() {
    if (worker !== null) return worker;
    try {
      var src = 'var surfCache={},lightCache={};var TOLIN=null;\n' + [sstep, rng, makeNoise, fbm, hash2, boxBlur, warpArrays, getSurface, windowPatch, getLight, computeFields, photoFields, pedraFields].map(function (f) { return f.toString(); }).join('\n') +
        '\nonmessage=function(e){var q=e.data;if(q.type==="pedra"){pedraFields(q).then(function(F){F.id=q.id;postMessage(F,["av","CR","CG","CB","S","NH","IW","IN","RF"].filter(function(k){return F[k];}).map(function(k){return F[k].buffer;}));},function(err){postMessage({id:q.id,err:String(err)});});return;}if(q.type==="photo"){if(typeof OffscreenCanvas==="undefined"||typeof createImageBitmap==="undefined"){postMessage({id:q.id,err:"no-offscreen"});return;}photoFields(q).then(function(P){P.id=q.id;var t=[P.R.buffer,P.G.buffer,P.B.buffer,P.A.buffer,P.SH.buffer];if(P.FI){t.push(P.FI.buffer,P.FV.buffer);}postMessage(P,t);},function(err){postMessage({id:q.id,err:String(err)});});return;}try{var F=computeFields(q.kind,q.W,q.H,q.luz,q.f,q.pw);F.id=q.id;var tr=[];["av","ws","q","q2","qb"].forEach(function(k){if(F[k])F[k]=F[k].slice();});["av","ws","q","q2","qb","S","NH","IW","IN","RF"].forEach(function(k){if(F[k])tr.push(F[k].buffer);});postMessage(F,tr);}catch(err){postMessage({id:q.id,err:String(err)});}};';
      var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = function (e) { var cb = wcb[e.data.id]; delete wcb[e.data.id]; if (cb) cb(e.data); };
      worker.onerror = function () { worker = false; for (var k in wcb) { var cb = wcb[k]; delete wcb[k]; cb(null); } };
    } catch (e) { worker = false; }
    return worker;
  }
  function photoAsync(q) {
    return new Promise(function (ok) {
      var w = getWorker(); if (!w) return ok(null);
      var id = ++wseq, t = setTimeout(function () { if (wcb[id]) { delete wcb[id]; ok(null); } }, 30000);
      wcb[id] = function (P) { clearTimeout(t); ok(P && !P.err ? P : null); };
      q.id = id; q.type = 'photo'; w.postMessage(q);
    });
  }
  function fieldsAsync(kind, W, H, luz, f, tile, ppm, pw) {
    pw = pw || null;
    if ((kind === 'pedra' || kind === 'cimento') && tile) return new Promise(function (ok) {
      var w = getWorker(), q = { kind: kind, W: W, H: H, luz: luz, f: f, tile: tile, ppm: ppm, lum: kind === 'cimento' ? 1 : 0, pw: pw };
      function local() { pedraFields(q).then(ok, function () { ok(computeFields(kind, W, H, luz, f, pw)); }); }
      if (!w || typeof createImageBitmap === 'undefined') return local();
      var id = ++wseq, t = setTimeout(function () { if (wcb[id]) { delete wcb[id]; local(); } }, 40000);
      wcb[id] = function (F) { clearTimeout(t); if (!F || F.err) local(); else ok(F); };
      q.id = id; q.type = 'pedra'; w.postMessage(q);
    });
    return new Promise(function (ok) {
      var w = getWorker();
      function sync() { setTimeout(function () { ok(computeFields(kind, W, H, luz, f, pw)); }, 0); }
      if (!w) return sync();
      var id = ++wseq, t = setTimeout(function () { if (wcb[id]) { delete wcb[id]; sync(); } }, 40000);
      wcb[id] = function (F) { clearTimeout(t); if (!F || F.err) sync(); else ok(F); };
      w.postMessage({ id: id, kind: kind, W: W, H: H, luz: luz, f: f, pw: pw });
    });
  }

  /* render: parede pintada sobre a foto (primer = parede original da foto) */
  var HK = 0.55, HR = 0.43; /* joelho dos realces e folga até o branco (assíntota 0,985 linear = 254) */
  function renderLook(look, F, luz, img, primer, i0, i1, P) {
    P = P || PHOTO; var lt = F, sf = F, d = img.data, N = i1 == null ? F.W * F.H : i1;
    var rgb = hexRgb(look.hex), cr = TOLIN[rgb[0]], cg = TOLIN[rgb[1]], cb = TOLIN[rgb[2]];
    var CRr = !primer && F.CR ? F.CR : null, CGr = F.CG, CBr = F.CB, lut = !primer && !CRr && look.lut && F.q ? look.lut : null, Qm = F.q, Q2 = F.q2, QB = F.qb, kp = F.keep == null ? 1 : F.keep, mr = 0, mg = 0, mb = 0;
    if (lut) { for (var u = 0; u < 768; u += 3) { mr += lut[u]; mg += lut[u + 1]; mb += lut[u + 2]; } mr /= 256; mg /= 256; mb /= 256; }
    var ac = look.acab, ks = primer ? 0 : ac.ks, sh = ac.sh, rk = ac.rk;
    if (look.prod === 'pedra') ks *= 0.6;
    var tr = luz.tint[0], tg = luz.tint[1], tb = luz.tint[2];
    var S = lt.S, NH = lt.NH, IW = lt.IW, IN = lt.IN, RF = lt.RF, av = sf.av, ws = sf.ws;
    var KC = !primer && look.prod === 'cimento' && look.cor && look.cor.kc != null ? look.cor.kc : 1;
    var GR = primer ? 0 : (P.gr || 0), PR = P.R, PG = P.G, PB = P.B, A = P.A, SH = P.SH, FI = primer ? null : P.FI, FV = P.FV;
    for (var i = i0 || 0, p = i * 4; i < N; i++, p += 4) {
      var inn = IN[i], r, g, b, a = A[i], fo = FI ? FI[i] * 3 : 0;
      if (fo) { r = FV[fo] * inn; g = FV[fo + 1] * inn; b = FV[fo + 2] * inn; } else { r = PR[i] * inn; g = PG[i] * inn; b = PB[i] * inn; }
      if (a > 0.004) {
        var iw = IW[i], s = S[i] * iw, wr, wg, wb;
        if (primer) { wr = PR[i] * s; wg = PG[i] * s; wb = PB[i] * s; }
        else {
          var al = (av ? 1 + (av[i] - 1) * KC : 1) * SH[i] * s, w = ws ? ws[i] * 0.07 : 0;
          var sp = ks > 0 ? ks * (Math.pow(NH[i], sh) * 0.6 * iw + rk * RF[i] * SH[i]) : 0;
          if (CRr) { cr = CRr[i]; cg = CGr[i]; cb = CBr[i]; }
          else if (lut) {
            var k3 = Qm[i] * 3, k4 = Q2 ? Q2[i] * 3 : k3, tq = QB ? QB[i] / 255 : 0;
            cr = lut[k3] + (lut[k4] - lut[k3]) * tq; cg = lut[k3 + 1] + (lut[k4 + 1] - lut[k3 + 1]) * tq; cb = lut[k3 + 2] + (lut[k4 + 2] - lut[k3 + 2]) * tq;
            cr = mr + (cr - mr) * kp; cg = mg + (cg - mg) * kp; cb = mb + (cb - mb) * kp;
          }
          wr = cr * al * (1 + w) + sp; wg = cg * al + sp; wb = cb * al * (1 - w) + sp;
          /* grão do sensor, fixo por pixel, no mesmo nível do ruído da foto original */
        }
        if (!primer) {
          /* realces: joelho suave (tipo filmic) acima de ~0,6 linear — branco nunca vira #FFF chapado e a textura continua */
          var mx = Math.max(wr * tr, wg * tg, wb * tb);
          /* o joelho age no valor "de dia" (sem o escurecimento da luz da cena): à noite a parede escurece na mesma proporção que o resto */
          var lr = inn > 0.05 ? inn : 1, md = mx / lr;
          if (md > HK) { var ex = md - HK, km = (HK + ex / (1 + ex / HR)) / md; wr *= km; wg *= km; wb *= km; mx *= km; }
          /* grão do sensor, fixo por pixel, depois do joelho (nos claros a foto real também tem ruído) */
          if (GR) { var gn = 1 + GR * (1 + 1.6 * (mx > 0.5 ? Math.min(1, (mx - 0.5) / 0.4) : 0)) * (((Math.imul(i, 2654435761) ^ Math.imul(i >>> 7, 40503)) >>> 16) / 65536 - 0.5); wr *= gn; wg *= gn; wb *= gn; }
        }
        r += (wr - r) * a; g += (wg - g) * a; b += (wb - b) * a;
      }
      r *= tr; g *= tg; b *= tb;
      d[p] = TOSRGB[r >= 1 ? 4095 : r <= 0 ? 0 : (r * 4095) | 0];
      d[p + 1] = TOSRGB[g >= 1 ? 4095 : g <= 0 ? 0 : (g * 4095) | 0];
      d[p + 2] = TOSRGB[b >= 1 ? 4095 : b <= 0 ? 0 : (b * 4095) | 0];
      d[p + 3] = 255;
    }
  }
  /* miniatura de textura (sem foto) */
  function renderThumb(sf, img) {
    var W = sf.W, H = sf.H, h = sf.h, amp = sf.amp, d = img.data, base = 0.74, i = 0;
    var lx = -0.62, ly = -0.42, lz = 0.66;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++, i++) {
      var xm = x > 0 ? x - 1 : x, xp = x < W - 1 ? x + 1 : x, ym = y > 0 ? y - 1 : y, yp = y < H - 1 ? y + 1 : y;
      var nx = -(h[y * W + xp] - h[y * W + xm]) * amp, ny = -(h[yp * W + x] - h[ym * W + x]) * amp, inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      var nd = (nx * lx + ny * ly + lz) * inv; if (nd < 0) nd = 0;
      var l = base * (0.4 + 0.6 * nd / lz), p = i * 4, v = TOSRGB[l >= 1 ? 4095 : (l * 4095) | 0];
      d[p] = v; d[p + 1] = Math.max(0, v - 3); d[p + 2] = Math.max(0, v - 8); d[p + 3] = 255;
    }
  }

  /* ---------- carimbos (rolo e trincha) ---------- */
  function rollerStamp(w, h) {
    var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
    var x = c.getContext('2d'), img = x.createImageData(c.width, c.height), d = img.data, R = rng(3), n = makeNoise(77);
    /* borda lateral do rolo: nítida (~2 px) com leve ondulação; miolo com a textura fina da lã do rolo */
    var fw = Math.max(1.4, w * 0.016);
    for (var j = 0; j < c.height; j++) for (var i = 0; i < c.width; i++) {
      var wob = 1.3 * (n(i < c.width / 2 ? 3.1 : 9.7, j / 7) - 0.5) * 2;
      var di = Math.min(i, c.width - 1 - i) + 0.5 + wob, ex = di / fw, ey = Math.min(j, c.height - 1 - j) / (c.height * 0.22);
      var e = Math.max(0, Math.min(1, ex)) * Math.min(1, ey);
      var lap = 1 + 0.2 * (1 - Math.min(1, di / (c.width * 0.04)));
      var a = 0.5 * e * lap * (0.8 + 0.2 * n(i / 2.2, j / 1.2)) * (0.96 + 0.04 * R());
      var p = (j * c.width + i) * 4; d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = Math.min(255, a * 255);
    }
    x.putImageData(img, 0, 0); return c;
  }
  function brushStamp(r) {
    var c = document.createElement('canvas'); c.width = c.height = Math.ceil(r * 2);
    var x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); return c;
  }

  /* ---------- estilos ---------- */
  var CSS = '' +
    '.bt-pw{--b:#183579;--ink:#14161B;--mut:#5b6170;--gold:#f2b705;color:var(--ink)}' +
    '.bt-pw *{box-sizing:border-box}' +
    '.bt-pw-head{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:1.25rem;margin-bottom:1.6rem}' +
    '.bt-pw-k{font-size:11px;letter-spacing:.28em;text-transform:uppercase;font-weight:600;color:var(--mut)}' +
    '.bt-pw-k b{color:var(--b)}' +
    '.bt-pw h2{font-family:Plus Jakarta Sans Variable,system-ui,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1.02;font-size:clamp(2.1rem,4.6vw,3.6rem);margin:.6rem 0 0}' +
    '.bt-pw h2 em{font-style:normal;color:var(--b)}' +
    '.bt-pw-sub{max-width:30rem;color:var(--mut);font-size:1rem;line-height:1.6;margin:0}' +
    '.bt-pw-grid{display:grid;gap:1.25rem}' +
    '@media(min-width:1024px){.bt-pw-grid{grid-template-columns:minmax(0,1fr) 340px;align-items:start}.bt-pw-stickwrap{position:sticky;top:96px}}' +
    '.bt-pw-stage{aspect-ratio:16/10;position:relative;border-radius:2rem;overflow:hidden;background:#e9e6df center/cover no-repeat;box-shadow:0 30px 60px -35px rgba(20,22,27,.55),0 0 0 1px rgba(20,22,27,.06);user-select:none;-webkit-user-select:none}' +
    '@media(max-width:699px){.bt-pw-stage{aspect-ratio:1/.82}}' +
    '.bt-pw-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.bt-pw-wall{touch-action:pan-y;cursor:none}' +
    '.bt-pw-fade{pointer-events:none;opacity:0}' +
        '.bt-pw-busy{position:absolute;left:50%;top:1rem;transform:translateX(-50%);background:rgba(20,22,27,.75);color:#fff;font-size:.75rem;font-weight:600;padding:.4rem .8rem;border-radius:999px;opacity:0;transition:opacity .2s;pointer-events:none}' +
    '.bt-pw-busy.on{opacity:1}' +
    '.bt-pw-chip{position:absolute;left:1rem;top:1rem;display:flex;align-items:center;gap:.6rem;background:rgba(255,255,255,.86);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:999px;padding:.35rem .9rem .35rem .4rem;font-size:.78rem;box-shadow:0 6px 20px -10px rgba(0,0,0,.4);pointer-events:none;max-width:calc(100% - 2rem)}' +
    '.bt-pw-chip i{width:1.6rem;height:1.6rem;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);flex:none}' +
    '.bt-pw-chip b{display:block;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-pw-chip span{color:var(--mut);white-space:nowrap}' +
    '.bt-pw-tools{position:absolute;left:50%;bottom:.9rem;transform:translateX(-50%);display:flex;gap:.3rem;background:rgba(20,22,27,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:.3rem;border-radius:999px;box-shadow:0 12px 30px -12px rgba(0,0,0,.6);max-width:calc(100% - 1.2rem);overflow-x:auto;scrollbar-width:none}' +
    '.bt-pw-tools::-webkit-scrollbar{display:none}' +
    '.bt-pw-tools button{flex:none;display:inline-flex;align-items:center;gap:.4rem;border:0;cursor:pointer;color:#fff;background:transparent;border-radius:999px;padding:.55rem .85rem;font-size:.78rem;font-weight:600;white-space:nowrap;transition:background .2s}' +
    '.bt-pw-tools button:hover{background:rgba(255,255,255,.12)}' +
    '.bt-pw-tools button[aria-pressed=true]{background:#fff;color:var(--ink)}' +
    '.bt-pw-tools svg{width:16px;height:16px}' +
    '.bt-pw-cursor{position:absolute;left:0;top:0;pointer-events:none;border:2px solid rgba(255,255,255,.95);box-shadow:0 0 0 1px rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.25);border-radius:8px;opacity:0;transition:opacity .15s;will-change:transform}' +
    '.bt-pw-cursor.round{border-radius:50%}' +
    '.bt-pw-hint{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:.6rem;background:rgba(255,255,255,.92);border-radius:999px;padding:.7rem 1.1rem;font-weight:700;font-size:.9rem;box-shadow:0 14px 30px -14px rgba(0,0,0,.5);pointer-events:none;transition:opacity .4s,transform .4s}' +
    '.bt-pw-hint{white-space:nowrap}.bt-pw-hint.toast{white-space:normal;width:max-content;max-width:min(24rem,calc(100% - 2rem));font-size:.8rem;line-height:1.35;top:4.3rem;transform:translateX(-50%);z-index:3;padding:.6rem .95rem}.bt-pw-hint.toast.off{transform:translate(-50%,-8px)}.bt-pw-hint.toast svg{display:none}' +
    '.bt-pw-hint.off{opacity:0;transform:translate(-50%,-30%)}' +
    '.bt-pw-hint svg{width:22px;height:22px;animation:btpwh 1.6s ease-in-out infinite}' +
    '@keyframes btpwh{0%,100%{transform:translateX(-6px)}50%{transform:translateX(6px)}}' +
    '.bt-pw-split{position:absolute;top:0;bottom:0;width:44px;margin-left:-22px;cursor:ew-resize;touch-action:none;display:none}' +
    '.bt-pw-split:before{content:"";position:absolute;left:21px;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 8px rgba(0,0,0,.4)}' +
    '.bt-pw-split i{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.35);display:grid;place-items:center;font-style:normal;font-weight:800;color:var(--ink);font-size:.8rem}' +
    '.bt-pw-cmp .bt-pw-split{display:block}' +
    '.bt-pw-lab{position:absolute;bottom:4.6rem;font-size:.72rem;font-weight:700;background:rgba(255,255,255,.9);border-radius:999px;padding:.35rem .7rem;display:none;pointer-events:none;max-width:42%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.bt-pw-cmp .bt-pw-lab{display:block}.bt-pw-lab.a{left:1rem}.bt-pw-lab.b{right:1rem}' +
    '.bt-pw-amb{display:grid;grid-template-columns:repeat(5,1fr);gap:.4rem}' +
    '.bt-pw-amb button{border:0;cursor:pointer;padding:0;background:none;text-align:center;font-size:.68rem;font-weight:600;color:var(--ink);min-width:0}' +
    '.bt-pw-amb img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border-radius:.6rem;margin-bottom:.25rem;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);transition:box-shadow .2s,transform .2s;background:#eee}' +
    '.bt-pw-amb button[aria-pressed=true] img{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--b);transform:translateY(-2px)}' +
    '.bt-pw-amb span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.bt-pw-zoom{position:absolute;right:1rem;top:1rem;width:118px;pointer-events:none;text-align:center;transition:opacity .3s}' +
    '.bt-pw-zoom canvas{position:static;display:block;width:118px;height:118px;border-radius:50%;box-shadow:0 0 0 3px rgba(255,255,255,.95),0 10px 26px -8px rgba(0,0,0,.55);background:#ddd}' +
    '.bt-pw-zoom span{display:inline-block;margin-top:.45rem;font-size:.66rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:rgba(255,255,255,.9);border-radius:999px;padding:.2rem .55rem}' +
    '.bt-pw-cmp .bt-pw-zoom{opacity:0}' +
    '.bt-pw-cmp .bt-pw-wall{cursor:ew-resize}' +
    '.bt-pw-panel{background:#fff;border-radius:2rem;border:1px solid rgba(20,22,27,.07);padding:1.15rem;display:grid;gap:.95rem}' +
    '.bt-pw-g>p{margin:0 0 .55rem;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;font-weight:700;color:var(--mut);display:flex;justify-content:space-between;gap:.5rem}' +
    '.bt-pw-g>p span{letter-spacing:0;text-transform:none;font-weight:600;color:var(--ink);font-size:.78rem}' +
    '.bt-pw-seg{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:.3rem}' +
    '.bt-pw-seg button{border:0;cursor:pointer;border-radius:.8rem;padding:.55rem .3rem;font-size:.74rem;line-height:1.15;font-weight:600;background:#f4f2ee;color:var(--ink);transition:background .2s,color .2s,box-shadow .2s;min-width:0}' +
    '.bt-pw-seg button[aria-pressed=true]{background:var(--b);color:#fff;box-shadow:0 8px 18px -10px rgba(24,53,121,.8)}' +
    '.bt-pw-seg button:disabled{opacity:.4;cursor:not-allowed}' +
    '.bt-pw-tex{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem}' +
    '.bt-pw-tex button{border:0;cursor:pointer;padding:0;background:none;text-align:center;font-size:.72rem;font-weight:600;color:var(--ink)}' +
    '.bt-pw-tex canvas{display:block;width:100%;aspect-ratio:1;border-radius:.8rem;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);margin-bottom:.3rem;transition:box-shadow .2s,transform .2s}' +
    '.bt-pw-tex button[aria-pressed=true] canvas{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--b);transform:translateY(-2px)}' +
    '.bt-pw-sw{display:grid;grid-template-columns:repeat(8,1fr);gap:.35rem}' +
    '.bt-pw-sw button{border:0;cursor:pointer;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);transition:transform .2s,box-shadow .2s;padding:0}' +
    '.bt-pw-sw button:hover{transform:scale(1.08)}' +
    '.bt-pw-sw button[aria-pressed=true]{box-shadow:inset 0 0 0 1px rgba(0,0,0,.12),0 0 0 2px #fff,0 0 0 4px var(--b);transform:scale(1.04)}' +
    '.bt-pw-sel{display:flex;align-items:center;gap:.7rem;background:#f7f5f1;border-radius:1rem;padding:.7rem .8rem}' +
    '.bt-pw-sel i{width:2.4rem;height:2.4rem;border-radius:.7rem;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}' +
    '.bt-pw-sel b{display:block;font-size:.92rem}.bt-pw-sel span{font-size:.76rem;color:var(--mut)}' +
    '.bt-pw-cta{display:flex;flex-direction:column;gap:.45rem}' +
    '.bt-pw-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:999px;padding:.85rem 1.2rem;font-weight:700;font-size:.88rem;text-decoration:none;transition:transform .25s;border:0;cursor:pointer}' +
    '.bt-pw-btn:hover{transform:translateY(-2px)}' +
    '.bt-pw-btn.g{background:#25D366;color:#fff;box-shadow:0 10px 26px -12px rgba(37,211,102,.9)}' +
    '.bt-pw-btn.l{background:none;color:var(--b);padding:.4rem;text-decoration:underline;text-underline-offset:3px}' +
    '.bt-pw-g>p.bt-pw-note{display:block;font-size:.7rem;letter-spacing:0;text-transform:none;font-weight:400;color:var(--mut);line-height:1.45;margin:.2rem 0 0}' +
    '@media(max-width:1023px){.bt-pw-panel{grid-template-columns:1fr 1fr}.bt-pw-g.w{grid-column:1/-1}}' +
    '@media(max-width:640px){.bt-pw-hint{top:58%}.bt-pw-zoom{width:76px;right:.7rem;top:.7rem}.bt-pw-zoom canvas{width:76px;height:76px}.bt-pw-zoom span{font-size:.58rem}.bt-pw-panel{grid-template-columns:1fr;padding:1rem;border-radius:1.6rem}.bt-pw-stage{border-radius:1.5rem}.bt-pw-chip{font-size:.72rem}.bt-pw-tools button{flex-direction:column;gap:.15rem;padding:.4rem .5rem;font-size:.6rem;line-height:1}.bt-pw-tools{bottom:.5rem}}' +
    '@media(max-width:1023px){.bt-pw-stickwrap{position:sticky;top:74px;z-index:4}}' +
    '@media(prefers-reduced-motion:reduce){.bt-pw *{transition:none!important;animation:none!important}}';

  var IC = {
    rolo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="15" height="6" rx="2"/><path d="M18 6h2v5h-8v3"/><path d="M12 14v7"/></svg>',
    trincha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3h6v7H9z"/><path d="M8 10h8l-1 5H9z"/><path d="M12 15v6"/></svg>',
    tudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h16v16H4z"/><path d="M4 12h16M12 4v16" opacity=".4"/></svg>',
    limpar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    cmp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18"/><rect x="3" y="5" width="18" height="14" rx="2"/></svg>',
    sofa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 18v2M19 18v2"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 13V5a2 2 0 0 1 4 0v6"/><path d="M12 10a2 2 0 0 1 4 0v2"/><path d="M16 11a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.5L4 15a2 2 0 0 1 3.4-2L8 14"/></svg>',
    wa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.04c-.24.68-1.42 1.3-1.95 1.35-.5.05-.98.23-3.3-.69-2.79-1.1-4.55-3.96-4.69-4.14-.14-.18-1.12-1.49-1.12-2.85 0-1.36.71-2.02.97-2.3.25-.27.55-.34.74-.34h.53c.17 0 .4-.06.62.48.24.56.8 1.93.87 2.07.07.14.12.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.12.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.34Z"/></svg>'
  };

  /* ---------- componente ---------- */
  function mount(root) {
    if (!root || root.__pw) return; root.__pw = 1;
    if (!document.getElementById('bt-pw-css')) { var st = document.createElement('style'); st.id = 'bt-pw-css'; st.textContent = CSS; document.head.appendChild(st); }
    var REL = window.__REL || './';
    var CORES = loadColors();
    var MARCAS = ['Todas'].concat(CORES.map(function (c) { return c.brand; }).filter(function (b, i, a) { return b && a.indexOf(b) === i; }));
    var state = {
      prod: 'tinta', tex: 'lisa', marca: 'Todas', acab: 'fosco', luz: 'dia', tool: 'rolo',
      cor: CORES.filter(function (c) { return c.id === 'c-salvia'; })[0] || CORES[0],
      tom: { cimento: TONS.cimento[2], pedra: TONS.pedra[0] }, cmp: false, split: 0.5, A: null, scene: 'sala'
    };

    root.innerHTML = '<div class="bt-pw">' +
      '<div class="bt-pw-head"><div><div class="bt-pw-k">Simulador · <b>experimente antes de pintar</b></div>' +
      '<h2>Pinte sua parede<br>antes de <em>comprar</em>.</h2></div>' +
      '<p class="bt-pw-sub">Um ambiente real para você testar: escolha a marca, a cor, a textura e o acabamento, pinte a parede com o rolo, troque a luz e compare duas opções lado a lado.</p></div>' +
      '<div class="bt-pw-grid"><div class="bt-pw-stickwrap"><div class="bt-pw-stage">' +
      '<canvas class="bt-pw-wall" aria-label="Parede para pintar. Arraste para pintar." role="img"></canvas><canvas class="bt-pw-fade"></canvas>' +
      '<div class="bt-pw-cursor"></div>' +
      '<div class="bt-pw-zoom" aria-hidden="true"><canvas></canvas><span>De perto</span></div>' +
      '<div class="bt-pw-chip"><i></i><div><b></b><span></span></div></div>' +
      '<div class="bt-pw-hint">' + IC.hand + 'Arraste para pintar</div>' +
      '<div class="bt-pw-split" role="slider" aria-label="Divisor da comparação" tabindex="0"><i>⇆</i></div>' +
      '<div class="bt-pw-lab a"></div><div class="bt-pw-lab b"></div>' +
      '<div class="bt-pw-busy">Aplicando…</div>' +
      '<div class="bt-pw-tools">' +
      '<button type="button" data-tool="rolo" aria-pressed="true" aria-label="Rolo" title="Rolo">' + IC.rolo + '<span>Rolo</span></button>' +
      '<button type="button" data-tool="trincha" aria-pressed="false" aria-label="Trincha" title="Trincha">' + IC.trincha + '<span>Trincha</span></button>' +
      '<button type="button" data-act="tudo" aria-label="Pintar tudo" title="Pintar tudo">' + IC.tudo + '<span>Pintar tudo</span></button>' +
      '<button type="button" data-act="cmp" aria-pressed="false" aria-label="Comparar" title="Comparar">' + IC.cmp + '<span>Comparar</span></button>' +
      '<button type="button" data-act="limpar" aria-label="Limpar" title="Limpar">' + IC.limpar + '<span>Limpar</span></button>' +
      '</div></div></div>' +
      '<aside class="bt-pw-panel" aria-label="Opções do simulador">' +
      '<div class="bt-pw-g w"><p>Ambiente<span data-amb-n></span></p><div class="bt-pw-amb" data-g="amb"></div></div>' +
      '<div class="bt-pw-g w"><p>Produto</p><div class="bt-pw-seg" data-g="prod"></div></div>' +
      '<div class="bt-pw-g w" data-sec="tex"><p>Textura da parede</p><div class="bt-pw-tex" data-g="tex"></div></div>' +
      '<div class="bt-pw-g w" data-sec="marca"><p>Marca</p><div class="bt-pw-seg" data-g="marca"></div></div>' +
      '<div class="bt-pw-g w"><p><em style="font-style:normal" data-cor-t>Cor</em><span data-cor-n></span></p><div class="bt-pw-sw" data-g="cor"></div></div>' +
      '<div class="bt-pw-g w"><p>Acabamento</p><div class="bt-pw-seg" data-g="acab"></div></div>' +
      '<div class="bt-pw-g w"><p>Iluminação</p><div class="bt-pw-seg" data-g="luz"></div></div>' +
      '<div class="bt-pw-g w bt-pw-cta"><div class="bt-pw-sel"><i></i><div><b></b><span></span></div></div>' +
      '<a class="bt-pw-btn g" target="_blank" rel="noreferrer" data-wa>' + IC.wa + 'Quero essa combinação</a>' +
      '<a class="bt-pw-btn l" href="' + REL + 'color-studio/">Ver catálogo de cores completo</a>' +
      '<p class="bt-pw-note">Simulação ilustrativa: a cor real varia conforme a tela e a luz do ambiente. Confira no leque físico na loja.</p></div>' +
      '</aside></div></div>';

    var Q = function (s) { return root.querySelector(s); };
    var stage = Q('.bt-pw-stage'), wall = Q('.bt-pw-wall'), fade = Q('.bt-pw-fade');
    var IMGS = REL + 'images/simulador/';
    function abs(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
    function sceneObj() { return SCENES.filter(function (x) { return x.id === state.scene; })[0]; }
    stage.style.backgroundImage = 'url("' + IMGS + 'sala.webp")';
    var zoomC = Q('.bt-pw-zoom canvas'), zoomWrap = Q('.bt-pw-zoom');
    var cursor = Q('.bt-pw-cursor'), hint = Q('.bt-pw-hint'), busy = Q('.bt-pw-busy'), split = Q('.bt-pw-split');
    var wctx = wall.getContext('2d'), fctx = fade.getContext('2d');
    var primer = document.createElement('canvas'), paint = document.createElement('canvas'), mask = document.createElement('canvas'), tmp = document.createElement('canvas'), paintA = document.createElement('canvas');
    var W = 0, H = 0, scale = 1, stampR = null, stampB = null, ready = false, painted = false;

    function lookNow() {
      var c = state.prod === 'tinta' ? state.cor : state.tom[state.prod];
      if (c.pal && !c.lut) c.lut = palLut(c.pal);
      return { prod: state.prod, tex: state.tex, hex: c.hex, cor: c, lut: c.lut || null, acab: ACAB.filter(function (a) { return a.id === state.acab; })[0] };
    }
    function surfKind(lk) { return lk.prod === 'tinta' ? lk.tex : lk.prod; }
    function luzObj() { return LUZES.filter(function (l) { return l.id === state.luz; })[0]; }
    var FC = {}, FK = [];
    var FS = 0.3; /* pixels por mm na parede do ambiente atual */
    var PW = null; /* perspectiva das paredes laterais (cenas com ponto de fuga) */
    function setPW(sc, sx, sy, sw) {
      if (!sc.vp) { PW = null; return; }
      var c = W / sw, vx = (sc.vp[0] - sx) * c;
      PW = { vx: vx, vy: (sc.vp[1] - sy) * c, fc: sc.vp[2] * c, dl: vx, dr: W - vx, W: W, H: H, id: sc.id + W + 'x' + H };
    }
    function fields(kind, cor) {
      var tl = kind === 'pedra' && cor && cor.tile ? cor : kind === 'cimento' ? CI_TILE : null;
      var luz = luzObj(), pw = PW && PW.W === W && PW.H === H ? PW : null, key = kind + (tl ? ':' + tl.tile : '') + '|' + luz.id + '|' + W + 'x' + H + '|' + FS.toFixed(4) + (pw ? '|' + pw.id : '');
      if (FC[key]) return Promise.resolve(FC[key]);
      return fieldsAsync(kind, W, H, luz, FS, tl ? abs(IMGS + tl.tile) : null, tl ? tl.ppm : 0, pw).then(function (F) {
        if (F.W !== W || F.H !== H) return F;
        FC[key] = F; FK.push(key);
        while (FK.length > 3) delete FC[FK.shift()];
        return F;
      });
    }
    function newCanvas() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
    /* devolve etapas curtas (faixas de linhas) que montam a tela */
    function renderSteps(lk, F, isPrimer, out, name) {
      var c = newCanvas(), x = c.getContext('2d'), img = x.createImageData(W, H), N = W * H, parts = Math.max(3, Math.ceil(N / 40000)), st = [], luz = luzObj();
      var look = isPrimer ? { prod: 'tinta', hex: '#F3F1EC', acab: ACAB[0] } : lk;
      for (var k = 0; k < parts; k++) (function (k) {
        st.push(function () { renderLook(look, F, luz, img, isPrimer, Math.floor(N * k / parts), Math.floor(N * (k + 1) / parts)); });
      })(k);
      /* a cópia para o canvas em faixas próprias (não soma com o cálculo na mesma tarefa) */
      var bands = Math.max(1, Math.ceil(N / 400000));
      for (var bI = 0; bI < bands; bI++) (function (bI) {
        st.push(function () { var y0 = Math.floor(H * bI / bands), y1 = Math.floor(H * (bI + 1) / bands); x.putImageData(img, 0, 0, 0, y0, W, y1 - y0); if (bI === bands - 1) out[name] = c; });
      })(bI);
      return st;
    }
    function primerKind() { return state.prod === 'tinta' ? state.tex : 'lisa'; }
    /* recalcula tudo em etapas curtas; troca as telas só no fim (sem estados misturados) */
    /* troca de ambiente/tamanho em curso: a próxima montagem precisa refazer a parede original e reaplicar a pintura */
    var photoPending = false, needPrimer = false, pendingAfter = null;
    function rebuild(withPrimer, onDone) {
      if (needPrimer) withPrimer = true;
      var my = ++job, lk = lookNow(), A = state.cmp ? state.A : null, ww = W, hh = H;
      var need = [fields(surfKind(lk), lk.cor)]; if (withPrimer) need.push(fields(primerKind())); if (A) need.push(fields(surfKind(A), A.cor));
      Promise.all(need).then(function (Fs) {
        if (my !== job || ww !== W || hh !== H) return;
        var out = {}, steps = renderSteps(lk, Fs[0], false, out, 'paint');
        if (withPrimer) steps = steps.concat(renderSteps(null, Fs[1], true, out, 'primer'));
        if (A) steps = steps.concat(renderSteps(A, Fs[Fs.length - 1], false, out, 'paintA'));
        (function run(i) {
          if (my !== job) return;
          steps[i]();
          if (i + 1 < steps.length) return setTimeout(function () { run(i + 1); }, 0);
          var rel = crossfade(true);
          if (out.primer) { primer = out.primer; needPrimer = false; }
          paint = out.paint; if (out.paintA) paintA = out.paintA;
          var cb = pendingAfter || onDone; pendingAfter = null;
          /* composição em faixas (uma por quadro); o fade só começa quando a imagem nova está completa */
          if (cb && cb.length) cb(rel); else if (cb) { cb(); rel(); } else compositeBands(6, rel);
          clearTimeout(busyT); setBusy(false);
          setTimeout(function () { syncUI(); if (my === job) updateZoom(); }, 0);
        })(0);
      });
    }
    function compositeAll() {
      if (state.cmp && state.A) {
        var sx = Math.round(W * state.split);
        wctx.drawImage(paintA, 0, 0, sx, H, 0, 0, sx, H);
        wctx.drawImage(paint, sx, 0, W - sx, H, sx, 0, W - sx, H);
        return;
      }
      compositeRect(0, 0, W, H);
    }
    /* composição completa em faixas, uma por quadro (nenhuma tarefa longa em aparelho lento) */
    function compositeBands(n, done) {
      var i = 0, bh = Math.ceil(H / n);
      (function step() { requestAnimationFrame(function () {
        if (state.cmp && state.A) { compositeAll(); if (done) done(); return; }
        compositeRect(0, i * bh, W, bh); i++;
        if (i < n) step(); else if (done) done();
      }); })();
    }
    function compositeRect(x, y, w, h) {
      x = Math.max(0, Math.floor(x)); y = Math.max(0, Math.floor(y)); w = Math.min(W - x, Math.ceil(w)); h = Math.min(H - y, Math.ceil(h));
      if (w <= 0 || h <= 0) return;
      var t = tmp.getContext('2d');
      t.globalCompositeOperation = 'copy'; t.drawImage(paint, x, y, w, h, x, y, w, h);
      t.globalCompositeOperation = 'destination-in'; t.drawImage(mask, x, y, w, h, x, y, w, h);
      t.globalCompositeOperation = 'source-over';
      wctx.drawImage(primer, x, y, w, h, x, y, w, h);
      wctx.drawImage(tmp, x, y, w, h, x, y, w, h);
    }
    /* hold: a foto anterior fica por cima até a nova estar toda composta (release) */
    var fadeSeq = 0;
    function crossfade(hold) {
      if (!W) return function () {};
      var my = ++fadeSeq;
      fctx.clearRect(0, 0, W, H); fctx.drawImage(wall, 0, 0);
      fade.style.transition = 'none'; fade.style.opacity = '1';
      function release() { requestAnimationFrame(function () { requestAnimationFrame(function () { if (my !== fadeSeq) return; fade.style.transition = 'opacity .45s ease'; fade.style.opacity = '0'; }); }); }
      if (!hold) release();
      return release;
    }
    function setBusy(on) { busy.classList.toggle('on', on); }
    var job = 0;
    var busyT = 0;
    function update(kind) {
      if (!ready) return;
      clearTimeout(busyT); busyT = setTimeout(function () { setBusy(true); }, 120);
      if (photoPending) return; /* a foto nova ainda está chegando: a montagem dela já usa a escolha atual */
      rebuild(kind === 'surface' || kind === 'light', null);
    }

    /* foto real do ambiente */
    var PH = { img: null, mask: null };
    function loadImg(src) { return new Promise(function (ok, no) { var im = new Image(); im.decoding = 'async'; im.onload = function () { if (im.decode) im.decode().then(function () { ok(im); }, function () { ok(im); }); else ok(im); }; im.onerror = no; im.src = src; }); }
    /* lê a foto e a máscara em duas etapas (cada uma curta) */
    function loadPhotoSteps() {
      var iw = PH.img.naturalWidth, ih = PH.img.naturalHeight, asp = H / W, sx, sy, sw, sh, N = W * H, ww = W, hh = H, sc = sceneObj();
      if (asp < ih / iw) { sw = iw; sh = iw * asp; sx = 0; sy = (ih - sh) * sc.fy; } else { sh = ih; sw = ih / asp; sy = 0; sx = (iw - sw) / 2; }
      FS = W / (sc.wmm * sw / iw); setPW(sc, sx, sy, sw);
      var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high';
      var R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N), SH = new Float32Array(N);
      var pd = null, md = null, half = Math.floor(N / 2);
      function conv(i0, i1) { for (var i = i0, p = i0 * 4; i < i1; i++, p += 4) { R[i] = TOLIN[pd[p]]; G[i] = TOLIN[pd[p + 1]]; B[i] = TOLIN[pd[p + 2]]; } }
      function convM(i0, i1) { var k = 1.6 / 255; for (var i = i0, p = i0 * 4; i < i1; i++, p += 4) { A[i] = md[p] / 255; SH[i] = md[p + 1] * k; } }
      return [function () { x.drawImage(PH.img, sx, sy, sw, sh, 0, 0, ww, hh); pd = x.getImageData(0, 0, ww, hh).data; },
        function () { conv(0, half); }, function () { conv(half, N); pd = null; },
        function () {
          /* mapa: vermelho = máscara da parede, verde = luz real da foto (sem a textura original) */
          x.clearRect(0, 0, ww, hh); var mw = PH.mask.naturalWidth / iw, mh = PH.mask.naturalHeight / ih;
          x.drawImage(PH.mask, sx * mw, sy * mh, sw * mw, sh * mh, 0, 0, ww, hh); md = x.getImageData(0, 0, ww, hh).data;
        },
        function () { convM(0, half); }, function () { convM(half, N); md = null;
        PHOTO = { R: R, G: G, B: B, A: A, SH: SH, gr: sc.gr || 0 };
      }];
    }
    var photoSeq = 0;
    function photoReadyImg() {
      var my = ++photoSeq, id = state.scene;
      return Promise.all([loadImg(IMGS + id + '.webp'), loadImg(IMGS + id + '-mapa' + (sceneObj().mv || 3) + '.webp')]).then(function (r) { if (my !== photoSeq) throw 'stale'; PH.img = r[0]; PH.mask = r[1]; PH.id = id; });
    }
    /* com Worker+OffscreenCanvas a foto é lida lá; sem eles, carrega aqui (caminho antigo) */
    function photoReady() {
      var w = getWorker();
      if (w && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined') { PH.img = PH.img || true; PH.id = state.scene; return Promise.resolve(); }
      return photoReadyImg();
    }

    /* tamanho */
    function layout(force, keepMask) {
      var cw = stage.clientWidth; if (!cw) return;
      if (!PH.img) return;
      if (PH.img !== true && PH.id !== state.scene) PH.img = null;
      /* proporção real do palco (o CSS decide pela largura da janela, não do palco) */
      var ch = stage.clientHeight, aspect = ch > 0 ? Math.round(ch / cw * 1000) / 1000 : (cw >= 700 ? 0.625 : 0.82);
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5), nW = Math.min(Math.round(cw * dpr), 1200), nH = Math.round(nW * aspect);
      if (nW === W && nH === H && !force) return;
      var oldMask = null;
      if (W && keepMask !== false) { oldMask = document.createElement('canvas'); oldMask.width = W; oldMask.height = H; oldMask.getContext('2d').drawImage(mask, 0, 0); }
      var wasFilling = fillOn; fillSeq++; fillOn = false;   /* animação de "pintar tudo" interrompida: termina pintando tudo no tamanho novo */
      W = nW; H = nH; scale = W / 1000;
      [wall, fade, primer, paint, mask, tmp, paintA].forEach(function (c) { c.width = W; c.height = H; });
      FC = {}; FK = [];
      stampR = rollerStamp(110 * scale, 30 * scale); stampB = brushStamp(16 * scale);
      cursorSize();
      if (oldMask) mask.getContext('2d').drawImage(oldMask, 0, 0, W, H); else mask.getContext('2d').clearRect(0, 0, W, H);
      ready = true;
      setBusy(true);
      photoPending = true; needPrimer = true; pendingAfter = after;
      var lg = ++job, sc = sceneObj(), abs = function (u) { try { return new URL(u, location.href).href; } catch (e) { return u; } };
      photoAsync({ img: abs(IMGS + sc.id + '.webp'), map: abs(IMGS + sc.id + '-mapa' + (sc.mv || 3) + '.webp'), fg: sc.fg ? abs(IMGS + sc.id + '-fg' + (sc.mv || 3) + '.webp') : null, W: W, H: H, fy: sc.fy }).then(function (P) {
        if (lg !== job) return;
        if (P && P.W === W && P.H === H) { FS = W / (sc.wmm * P.vis); setPW(sc, P.sx, P.sy, P.sw); P.gr = sc.gr || 0; PHOTO = P; photoPending = false; rebuild(true, after); return; }
        if (!PH.img || PH.img === true || PH.id !== state.scene) return photoReadyImg().then(function () { if (lg === job) steps(); }, function () {});
        steps();
      });
      function after(done) { if (wasFilling) { var mf = mask.getContext('2d'); mf.fillStyle = '#fff'; mf.fillRect(0, 0, W, H); compositeBands(6, done); } else if (oldMask) compositeBands(6, done); else if (painted) { var m = mask.getContext('2d'); m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); compositeBands(6, done); } else { demoStroke(); done(); } }
      function steps() {
      var ls = loadPhotoSteps();
      (function go(i) { setTimeout(function () { if (lg !== job) return; if (i < ls.length) { ls[i](); go(i + 1); } else { photoPending = false; rebuild(true, after); } }, 0); })(0);
      }
    }
    function cursorSize() {
      var k = stage.clientWidth / W;
      if (state.tool === 'rolo') { cursor.style.width = (110 * scale * k) + 'px'; cursor.style.height = (30 * scale * k) + 'px'; cursor.classList.remove('round'); }
      else { cursor.style.width = cursor.style.height = (26 * scale * k) + 'px'; cursor.classList.add('round'); }
    }

    /* pintura */
    var maxPaintY = function () { return H; };
    function stampAt(x, y, dirty) {
      var mctx = mask.getContext('2d'), s = state.tool === 'rolo' ? stampR : stampB;
      var sx = x - s.width / 2, sy = y - s.height / 2, lim = maxPaintY();
      mctx.save(); mctx.beginPath(); mctx.rect(0, 0, W, lim); mctx.clip();
      mctx.drawImage(s, sx, sy); mctx.restore();
      dirty.x0 = Math.min(dirty.x0, sx); dirty.y0 = Math.min(dirty.y0, sy); dirty.x1 = Math.max(dirty.x1, sx + s.width); dirty.y1 = Math.max(dirty.y1, sy + s.height);
    }
    var last = null, pending = [], raf = 0, drawing = false, touchStart = null;
    function queue(x, y) { pending.push([x, y]); if (!raf) raf = requestAnimationFrame(flush); }
    function flush() {
      raf = 0; if (!pending.length) return;
      var d = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, step = state.tool === 'rolo' ? 3 * scale : 2 * scale;
      for (var i = 0; i < pending.length; i++) {
        var p = pending[i];
        if (last) { var dx = p[0] - last[0], dy = p[1] - last[1], dist = Math.hypot(dx, dy), n = Math.max(1, Math.floor(dist / step)); for (var k = 1; k <= n; k++) stampAt(last[0] + dx * k / n, last[1] + dy * k / n, d); }
        else stampAt(p[0], p[1], d);
        last = p;
      }
      pending = [];
      compositeRect(d.x0 - 2, d.y0 - 2, d.x1 - d.x0 + 4, d.y1 - d.y0 + 4);
    }
    function toCanvas(e) { var r = wall.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
    function hideHint() { if (!painted) { painted = true; hint.classList.add('off'); } }
    var cmpDrag = false, cmpTouch = null;
    function setSplitFromX(cx) {
      var r = stage.getBoundingClientRect();
      state.split = Math.min(0.97, Math.max(0.03, (cx - r.left) / r.width)); split.style.left = (state.split * 100) + '%';
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; compositeAll(); });
    }
    wall.addEventListener('pointerdown', function (e) {
      if (!ready || e.button > 0) return;
      if (state.cmp) {
        if (e.pointerType === 'touch') { cmpTouch = { x: e.clientX, y: e.clientY }; return; }
        cmpDrag = true; try { wall.setPointerCapture(e.pointerId); } catch (er) {} setSplitFromX(e.clientX); return;
      }
      last = null;
      if (e.pointerType === 'touch') { hideHint(); touchStart = { x: e.clientX, y: e.clientY, p: toCanvas(e) }; return; }
      drawing = true; hideHint();
      try { wall.setPointerCapture(e.pointerId); } catch (er) {}
      var p = toCanvas(e); queue(p[0], p[1]);
    });
    wall.addEventListener('pointermove', function (e) {
      if (state.cmp) {
        if (cmpTouch) { var tx = Math.abs(e.clientX - cmpTouch.x), ty = Math.abs(e.clientY - cmpTouch.y); if (tx > 6 && tx > ty) { cmpDrag = true; cmpTouch = null; try { wall.setPointerCapture(e.pointerId); } catch (er) {} } else if (ty > 10) cmpTouch = null; }
        if (cmpDrag) setSplitFromX(e.clientX);
        return;
      }
      if (e.pointerType !== 'touch') {
        var r = stage.getBoundingClientRect();
        cursor.style.transform = 'translate(' + (e.clientX - r.left - cursor.offsetWidth / 2) + 'px,' + (e.clientY - r.top - cursor.offsetHeight / 2) + 'px)';
        cursor.style.opacity = state.cmp ? '0' : '1';
      }
      if (!drawing && touchStart) {
        var mx = Math.abs(e.clientX - touchStart.x), my = Math.abs(e.clientY - touchStart.y);
        if (mx > 6 && mx > my) { drawing = true; hideHint(); queue(touchStart.p[0], touchStart.p[1]); touchStart = null; }
        else if (my > 10) { touchStart = null; return; }
      }
      if (!drawing) return;
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      if (!evs.length) evs = [e];
      for (var i = 0; i < evs.length; i++) { var p = toCanvas(evs[i]); queue(p[0], p[1]); }
    });
    function end() { drawing = false; last = null; touchStart = null; cmpDrag = false; cmpTouch = null; }
    wall.addEventListener('pointerup', function (e) {
      if (state.cmp) { if (cmpTouch) setSplitFromX(e.clientX); end(); return; }
      if (touchStart && !state.cmp) { hideHint(); last = null; queue(touchStart.p[0], touchStart.p[1]); }
      end();
    });
    wall.addEventListener('pointercancel', end);
    wall.addEventListener('pointerleave', function () { cursor.style.opacity = '0'; if (drawing && !wall.hasPointerCapture) end(); });

    var fillSeq = 0, fillOn = false;   /* troca de ambiente/limpar cancela a animação em curso */
    function animateFill(done) {
      var t0 = performance.now(), dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1100, my = ++fillSeq; fillOn = true;
      var cols = Math.ceil(W / (100 * scale)), colW = W / cols, lim = maxPaintY(), prev = 0;
      function frame(now) {
        if (my !== fillSeq) return;
        /* no máximo ~1/4 de coluna e ~6 ms de carimbo por quadro: em aparelho lento a animação alonga, mas nenhum quadro trava */
        var total = cols * lim, upto = Math.min(Math.min(1, (now - t0) / dur) * total, prev + lim * 0.25), fs = performance.now();
        var d = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, saved = state.tool, q; state.tool = 'rolo';
        for (q = prev; q < upto; q += 9 * scale) {
          var col = Math.floor(q / lim), yy = q - col * lim; if (col % 2) yy = lim - yy;
          stampAt(col * colW + colW / 2, yy, d); stampAt(col * colW + colW / 2, yy, d);
          if (performance.now() - fs > 6) { q += 9 * scale; break; }
        }
        state.tool = saved; prev = Math.min(q, upto); var t = prev / total;
        if (t < 1) { if (d.x1 > d.x0) compositeRect(d.x0 - 2, d.y0 - 2, d.x1 - d.x0 + 4, d.y1 - d.y0 + 4); requestAnimationFrame(frame); }
        else { fillOn = false; var m = mask.getContext('2d'); m.fillStyle = '#fff'; m.fillRect(0, 0, W, lim); compositeBands(6, done); }
      }
      requestAnimationFrame(frame);
    }

    function demoStroke() {
      compositeAll();
      var A = PHOTO.A, best = null, fx, x, y;
      for (fx = 0.18; fx <= 0.82; fx += 0.02) {
        x = Math.round(W * fx); var run = 0, y0 = 0, br = 0, by = 0;
        for (y = 0; y < H; y++) { if (A[y * W + x] > 0.9) { if (!run) y0 = y; run++; if (run > br) { br = run; by = y0; } } else run = 0; }
        var sc = br * (1 - 0.6 * Math.abs(fx - 0.5));
        if (!best || sc > best.s) best = { s: sc, x: fx, r: br, y: by };
      }
      if (!best || best.r < 20) return;
      var d = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, step = 0.085 * Math.min(1, best.r / H + 0.4), xs = [best.x - step, best.x, best.x + step];
      xs.forEach(function (fx, j) {
        var xx = Math.round(W * Math.min(0.95, Math.max(0.05, fx))), top = -1, bot = -1;
        for (var yy = best.y; yy < H && A[yy * W + xx] > 0.5; yy++) { if (top < 0) top = yy; bot = yy; }
        if (top < 0) { for (yy = best.y; yy < best.y + best.r; yy++) if (A[yy * W + xx] > 0.5) { top = yy; break; } if (top < 0) return; bot = top; while (bot < H - 1 && A[(bot + 1) * W + xx] > 0.5) bot++; }
        var len = bot - top, y1 = top + len * (0.1 + 0.05 * j), y2 = top + len * (0.82 - 0.12 * j);
        for (var yv = y1; yv < y2; yv += 6 * scale) { stampAt(W * fx, yv, d); stampAt(W * fx, yv, d); }
      });
      compositeAll();
    }
    function fillAll() { var m = mask.getContext('2d'); m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); compositeAll(); }
    function clearWall() { fillSeq++; fillOn = false; crossfade(); mask.getContext('2d').clearRect(0, 0, W, H); compositeAll(); }

    /* comparação */
    function setCompare(on) {
      state.cmp = on;
      if (on) { state.A = lookNow(); paintA = paint; }
      else crossfade();   /* ao ligar, A = B: a imagem não muda, não precisa de fade */
      /* o resto em tarefas curtas separadas: estilos/legendas, depois o desenho completo */
      setTimeout(function () {
        stage.classList.toggle('bt-pw-cmp', state.cmp); split.style.left = (state.split * 100) + '%'; syncUI();
        if (state.cmp) { hideHint(); toast('Lado A guardado. Escolha outra cor ou textura para o lado B e arraste a imagem para comparar.'); }
        requestAnimationFrame(compositeAll);
      }, 0);
    }
    var dragS = false;
    split.addEventListener('pointerdown', function (e) { dragS = true; split.setPointerCapture(e.pointerId); e.preventDefault(); });
    split.addEventListener('pointermove', function (e) { if (dragS) setSplitFromX(e.clientX); });
    split.addEventListener('pointerup', function () { dragS = false; });
    split.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
      state.split = Math.min(0.95, Math.max(0.05, state.split + (e.key === 'ArrowLeft' ? -0.05 : 0.05))); split.style.left = (state.split * 100) + '%'; compositeAll();
    });

    /* painel */
    function seg(g, items, cur) {
      return items.map(function (it) { return '<button type="button" data-v="' + esc(it.id) + '" aria-pressed="' + (it.id === cur) + '">' + esc(it.label) + '</button>'; }).join('');
    }
    function buildPanel() {
      Q('[data-g=amb]').innerHTML = SCENES.map(function (sc) { return '<button type="button" data-v="' + sc.id + '" aria-pressed="' + (sc.id === state.scene) + '"><img src="' + IMGS + sc.id + '-t.webp" alt="" width="200" height="125" loading="lazy" decoding="async"><span>' + esc(sc.label) + '</span></button>'; }).join('');
      Q('[data-g=prod]').innerHTML = seg('prod', PRODUTOS, state.prod); Q('[data-g=prod]').style.setProperty('--n', 3);
      Q('[data-g=tex]').innerHTML = TEXTURAS.map(function (t) { return '<button type="button" data-v="' + t.id + '" aria-pressed="' + (t.id === state.tex) + '"><canvas width="96" height="96" data-tx="' + t.id + '"></canvas>' + t.label + '</button>'; }).join('');
      Q('[data-g=marca]').innerHTML = seg('marca', MARCAS.map(function (m) { return { id: m, label: m === 'Sherwin-Williams' ? 'Sherwin' : m }; }), state.marca); Q('[data-g=marca]').style.setProperty('--n', Math.min(4, MARCAS.length));
      Q('[data-g=acab]').innerHTML = seg('acab', ACAB, state.acab); Q('[data-g=acab]').style.setProperty('--n', 4);
      Q('[data-g=luz]').innerHTML = seg('luz', LUZES, state.luz); Q('[data-g=luz]').style.setProperty('--n', 4);
      buildSwatches(); texThumbs();
    }
    function buildSwatches() {
      var list = state.prod === 'tinta' ? CORES.filter(function (c) { return state.marca === 'Todas' || c.brand === state.marca; }) : TONS[state.prod];
      var cur = state.prod === 'tinta' ? state.cor : state.tom[state.prod];
      Q('[data-g=cor]').innerHTML = list.map(function (c) { return '<button type="button" data-v="' + esc(c.id) + '" style="background:' + (c.tile ? 'url(' + IMGS + c.tile + ') center/260% ,' : c.pal ? 'url(' + speckle(c) + ') center/cover,' : '') + c.hex + '" aria-pressed="' + (c.id === cur.id) + '" aria-label="' + esc(c.name) + '" title="' + esc(c.name + (c.code ? ' · ' + c.code : '')) + '"></button>'; }).join('');
    }
    function speckle(c) {
      if (c.sp) return c.sp;
      /* SVG minúsculo com grãos nas cores da paleta (sem canvas, sem custo) */
      var R = rng(5), tot = 0, g = '';
      c.pal.forEach(function (p) { tot += p[1]; });
      for (var k = 0; k < 330; k++) {
        var t = R() * tot, j = 0, acc = c.pal[0][1]; while (acc < t && j < c.pal.length - 1) { j++; acc += c.pal[j][1]; }
        g += '<circle cx="' + (R() * 30).toFixed(1) + '" cy="' + (R() * 30).toFixed(1) + '" r="' + (0.75 + R() * 0.5).toFixed(2) + '" fill="' + c.pal[j][0] + '"/>';
      }
      return (c.sp = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><rect width="30" height="30" fill="#6b655c"/>' + g + '</svg>'));
    }
    function texThumbs() {
      TEXTURAS.forEach(function (t) {
        var cv = root.querySelector('[data-tx=' + t.id + ']'); if (!cv) return;
        var sf = getSurface(t.id, 96, 96, 1.5), img = cv.getContext('2d').createImageData(96, 96);
        renderThumb(sf, img); cv.getContext('2d').putImageData(img, 0, 0);
      });
    }
    function descr(lk) {
      var parts = [];
      if (lk.prod === 'tinta') parts.push(TEXTURAS.filter(function (t) { return t.id === lk.tex; })[0].label);
      else parts.push(PRODUTOS.filter(function (p) { return p.id === lk.prod; })[0].label);
      parts.push(lk.acab.label);
      return parts.join(' · ');
    }
    /* só toca no DOM quando o valor muda: sem recálculo de estilo/layout à toa */
    function setAttr(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
    function setText(el, v) { if (el.textContent !== v) el.textContent = v; }
    function setSt(el, k, v) { if (el.style[k] !== v) el.style[k] = v; }
    var lastBg = '', lastBgC = null;
    function syncUI() {
      var lk = lookNow(), c = lk.cor;
      root.querySelectorAll('[data-g] button[data-v]').forEach(function (b) {
        var g = b.parentNode.getAttribute('data-g'); var cur = g === 'cor' ? (state.prod === 'tinta' ? state.cor.id : state.tom[state.prod].id) : g === 'amb' ? state.scene : state[g];
        setAttr(b, 'aria-pressed', String(b.getAttribute('data-v') === cur));
      });
      setSt(Q('[data-sec=tex]'), 'display', state.prod === 'tinta' ? '' : 'none');
      setSt(Q('[data-sec=marca]'), 'display', state.prod === 'tinta' ? '' : 'none');
      setText(Q('[data-cor-t]'), state.prod === 'tinta' ? 'Cor' : 'Tom');
      setText(Q('[data-cor-n]'), c.name);
      setText(Q('[data-amb-n]'), sceneObj().label);
      var sub = (c.code ? c.code + ' · ' : '') + descr(lk);
      var bg = c === lastBgC ? lastBg : (lastBg = c.tile ? 'url("' + IMGS + c.tile + '") center/260%' : c.pal ? 'url(' + speckle(c) + ') center/cover' : c.hex); lastBgC = c;
      var chip = Q('.bt-pw-chip'); if (chip.__bg !== bg) { chip.querySelector('i').style.background = bg; chip.__bg = bg; } setText(chip.querySelector('b'), c.name); setText(chip.querySelector('span'), sub);
      var sel = Q('.bt-pw-sel'); if (sel.__bg !== bg) { sel.querySelector('i').style.background = bg; sel.__bg = bg; } setText(sel.querySelector('b'), c.name); setText(sel.querySelector('span'), sub + ' · Luz: ' + luzObj().label);
      var msg = 'Olá, Barrado! Simulei no site: ' + (lk.prod === 'tinta' ? 'tinta ' + c.name + (c.code ? ' (' + c.code + ')' : '') + ', textura ' + descr(lk).toLowerCase() : PRODUTOS.filter(function (p) { return p.id === lk.prod; })[0].label + ' no tom ' + c.name + ', acabamento ' + lk.acab.label.toLowerCase()) + '. Pode me ajudar com o orçamento?';
      setAttr(Q('[data-wa]'), 'href', 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg));
      if (state.cmp && state.A) {
        setText(Q('.bt-pw-lab.a'), 'A · ' + state.A.cor.name + ' · ' + state.A.acab.label);
        setText(Q('.bt-pw-lab.b'), 'B · ' + c.name + ' · ' + lk.acab.label);
      }
      root.querySelectorAll('.bt-pw-tools [data-tool]').forEach(function (b) { setAttr(b, 'aria-pressed', String(b.getAttribute('data-tool') === state.tool)); });
      setAttr(Q('[data-act=cmp]'), 'aria-pressed', String(state.cmp));
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      var g = b.parentNode.getAttribute('data-g'), v = b.getAttribute('data-v');
      if (g && v != null) {
        if (g === 'amb') { if (state.scene === v || !SCENES.some(function (x) { return x.id === v; })) return; setScene(v); return; }
        if (g === 'prod') { if (state.prod === v) return; state.prod = v; buildSwatches(); syncUI(); update('surface'); }
        else if (g === 'tex') { if (state.tex === v) return; state.tex = v; syncUI(); update('surface'); }
        else if (g === 'marca') { state.marca = v; buildSwatches(); syncUI(); }
        else if (g === 'cor') {
          var list = state.prod === 'tinta' ? CORES : TONS[state.prod], c = list.filter(function (x) { return x.id === v; })[0]; if (!c) return;
          if (state.prod === 'tinta') state.cor = c; else state.tom[state.prod] = c; syncUI(); update('color');
        }
        else if (g === 'acab') { state.acab = v; syncUI(); update('color'); }
        else if (g === 'luz') { if (state.luz === v) return; state.luz = v; syncUI(); update('light'); }
        return;
      }
      var tool = b.getAttribute('data-tool'), act = b.getAttribute('data-act');
      if (tool) { state.tool = tool; cursorSize(); syncUI(); }
      else if (act === 'tudo') { if (state.cmp) setCompare(false); hideHint(); animateFill(); }
      else if (act === 'limpar') { if (state.cmp) setCompare(false); clearWall(); }
      else if (act === 'cmp') setCompare(!state.cmp);
    });

    var sceneSeq = 0;
    function setScene(id) {
      state.scene = id; syncUI();
      stage.style.backgroundImage = 'url("' + IMGS + id + '.webp")';
      clearTimeout(busyT); busyT = setTimeout(function () { setBusy(true); }, 120);
      job++;
      var sj = ++sceneSeq; photoReady().then(function () { if (sj !== sceneSeq) return; crossfade(); setTimeout(function () { if (sj === sceneSeq) layout(true, false); }, 0); }, function (e) { if (e !== 'stale') { busy.textContent = 'Não foi possível carregar o ambiente'; setBusy(true); } });
    }
    /* lupa: a textura em escala real, bem de perto */
    var ZOOMF = { lisa: 3.2, grafiato: 2.6, chapisco: 2.2, rustica: 1.5, cimento: 0.55, pedra: 4.2 }, ZLUZ = { id: 'zoom', L: [-0.62, -0.5, 0.6], tint: [1, 1, 1], amb: 0.34 }, zseq = 0, ZP = null;
    function updateZoom() {
      var lk = lookNow(), kind = surfKind(lk), zd = Math.min(2, window.devicePixelRatio || 1), zc = stage.clientWidth < 640 ? 76 : 118, Z = Math.round(zd * zc), zf = ZOOMF[kind] * zd * zc / 118, my = ++zseq, ztl = kind === 'pedra' && lk.cor && lk.cor.tile ? lk.cor : kind === 'cimento' ? CI_TILE : null;
      if (ztl) zf = ztl.ppm * zd * (ztl.lum ? 0.5 : 0.85);
      if (!ZP || ZP.n !== Z * Z) { var n = Z * Z, one = new Float32Array(n), sh = new Float32Array(n); one.fill(1); sh.fill(0.95); ZP = { n: n, R: one, G: one, B: one, A: one, SH: sh }; }
      fieldsAsync(kind, Z, Z, ZLUZ, zf, ztl ? abs(IMGS + ztl.tile) : null, ztl ? ztl.ppm : 0).then(function (F) {
        if (my !== zseq) return;
        zoomC.width = zoomC.height = Z; var x = zoomC.getContext('2d'), img = x.createImageData(Z, Z);
        renderLook(lk, F, ZLUZ, img, false, 0, Z * Z, ZP); x.putImageData(img, 0, 0);
      });
    }
    var toastT = 0;
    function toast(msg) {
      hint.lastChild.textContent = msg; hint.classList.add('toast'); hint.classList.remove('off'); clearTimeout(toastT);
      toastT = setTimeout(function () { hint.classList.add('off'); }, 3200);
    }
    buildPanel(); syncUI();
    var started = false;
    function start() { if (started) return; started = true; photoReady().then(function () { layout(); }, function () { busy.textContent = 'Não foi possível carregar o ambiente'; setBusy(true); }); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '400px 0px' });
      io.observe(root);
    } else start();
    var rt = 0, lastW = 0;
    if ('ResizeObserver' in window) new ResizeObserver(function () {
      var w = stage.clientWidth; if (!started || Math.abs(w - lastW) < 30) return; lastW = w;
      clearTimeout(rt); rt = setTimeout(function () { layout(); cursorSize(); }, 180);
    }).observe(stage);
    lastW = stage.clientWidth;
  }

  window.BarradoParede = { mount: mount };
})();
