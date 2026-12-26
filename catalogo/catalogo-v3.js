/* Barrado Treze Tintas — catálogo virtual de cores multimarcas (vanilla JS) */
(function () {
  "use strict";
  if (window.BarradoCatalogo) return;

  /* ---------- dados ---------- */
  var BRANDS = [
    { id: "suvinil", n: "Suvinil", p: "SV", count: 96, loja: "Suvinil" },
    { id: "sherwin", n: "Sherwin-Williams", p: "SW", count: 88, loja: "Sherwin-Williams" },
    { id: "glasu", n: "Glasu!", p: "GL", count: 54, loja: "Glasu!" },
    { id: "martins", n: "Martins", p: "MT", count: 48, loja: "" },
    { id: "hydronorth", n: "Hydronorth", p: "HN", count: 44, loja: "" },
    { id: "maza", n: "Maza", p: "MZ", count: 40, loja: "" },
    { id: "colorgin", n: "Colorgin", p: "CG", count: 30, loja: "" }
  ];
  var FAMILIES = [
    { id: "brancos", n: "Brancos e off-whites", dot: "#F1EEE6", h: [20, 60], s: [4, 22], l: [88, 96], names: ["Algodão", "Nuvem", "Gelo", "Marfim", "Porcelana", "Neve", "Linho", "Pérola", "Giz", "Leite", "Cal", "Baunilha", "Seda", "Coco", "Alabastro", "Farinha", "Creme", "Papel"] },
    { id: "cinzas", n: "Cinzas", dot: "#9A9C9E", h: [190, 230], s: [2, 10], l: [42, 84], names: ["Concreto", "Neblina", "Chumbo", "Aço", "Fumaça", "Pedra", "Cimento", "Prata", "Ardósia", "Granito", "Alumínio", "Nevoeiro", "Seixo", "Asfalto", "Titânio", "Estanho"] },
    { id: "beges", n: "Beges e areias", dot: "#D8C4A2", h: [30, 45], s: [22, 42], l: [66, 86], names: ["Areia", "Camurça", "Palha", "Duna", "Trigo", "Aveia", "Cânhamo", "Juta", "Biscoito", "Sisal", "Cevada", "Caqui", "Fendi", "Pão de Mel", "Taipa"] },
    { id: "terrosos", n: "Terrosos e marrons", dot: "#A0573A", h: [12, 30], s: [30, 55], l: [24, 58], names: ["Terracota", "Argila", "Cobre", "Canela", "Café", "Cacau", "Tijolo", "Ferrugem", "Castanha", "Chocolate", "Avelã", "Cerâmica", "Couro", "Nogueira", "Mogno", "Barro"] },
    { id: "amarelos", n: "Amarelos", dot: "#F2C230", h: [42, 56], s: [62, 92], l: [50, 82], names: ["Canário", "Mostarda", "Girassol", "Mel", "Limão Siciliano", "Milho", "Ouro", "Açafrão", "Banana", "Gema", "Sol", "Ipê", "Mimosa", "Abacaxi"] },
    { id: "laranjas", n: "Laranjas", dot: "#F08A3C", h: [18, 34], s: [62, 90], l: [52, 78], names: ["Tangerina", "Damasco", "Abóbora", "Papaya", "Pêssego", "Manga", "Caqui Maduro", "Cenoura", "Laranja Pera", "Salmão", "Melão", "Ocre"] },
    { id: "vermelhos", n: "Vermelhos", dot: "#C2342F", h: [350, 365], s: [55, 82], l: [32, 56], names: ["Carmim", "Rubi", "Cereja", "Páprica", "Tomate", "Vinho", "Bordô", "Pimenta", "Framboesa", "Granada", "Morango", "Romã", "Urucum"] },
    { id: "rosas", n: "Rosas", dot: "#E7A3A8", h: [338, 360], s: [35, 70], l: [70, 88], names: ["Quartzo Rosa", "Blush", "Flamingo", "Goiaba", "Peônia", "Rosa Antigo", "Algodão Doce", "Magnólia", "Camélia", "Bailarina", "Petúnia", "Rosé"] },
    { id: "roxos", n: "Roxos e lilases", dot: "#8A6BB0", h: [262, 292], s: [22, 48], l: [34, 80], names: ["Lavanda", "Ametista", "Uva", "Berinjela", "Lilás", "Orquídea", "Violeta", "Jabuticaba", "Glicínia", "Açaí", "Íris", "Malva"] },
    { id: "azuis", n: "Azuis", dot: "#2E5FA3", h: [198, 228], s: [32, 72], l: [24, 82], names: ["Céu", "Oceano", "Petróleo", "Marinho", "Índigo", "Cobalto", "Anil", "Horizonte", "Atlântico", "Safira", "Jeans", "Piscina", "Brisa", "Lagoa", "Azulejo", "Tempestade", "Noturno"] },
    { id: "verdes", n: "Verdes", dot: "#6E9A6A", h: [88, 165], s: [18, 52], l: [28, 80], names: ["Sálvia", "Musgo", "Oliva", "Menta", "Eucalipto", "Floresta", "Jade", "Pistache", "Bambu", "Alecrim", "Hortelã", "Samambaia", "Mata Atlântica", "Folha", "Limo", "Abacate", "Capim"] },
    { id: "escuros", n: "Pretos e grafites", dot: "#2B2D31", h: [200, 230], s: [3, 12], l: [12, 28], names: ["Ônix", "Carvão", "Ébano", "Noite", "Grafite", "Breu", "Obsidiana", "Fuligem", "Nanquim"] }
  ];
  var MODS = ["Suave", "Profundo", "Claro", "Intenso", "Sereno", "Urbano", "Antigo", "Tropical", "Nobre", "da Manhã", "do Campo", "Imperial", "Real", "Vivo", "Natural", "Clássico", "Moderno", "Rústico", "Litoral", "Serra"];

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hsl2hex(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return "#" + [f(0), f(8), f(4)].map(function (x) { return Math.round(x * 255).toString(16).padStart(2, "0"); }).join("").toUpperCase();
  }
  function hexRgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function lum(hex) { var r = hexRgb(hex).map(lin); return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]; }
  function hexHsl(hex) {
    var r = hexRgb(hex).map(function (v) { return v / 255; }), mx = Math.max.apply(0, r), mn = Math.min.apply(0, r), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r[0] ? (r[1] - r[2]) / d + (r[1] < r[2] ? 6 : 0) : mx === r[1] ? (r[2] - r[0]) / d + 2 : (r[0] - r[1]) / d + 4; h *= 60; }
    return [h, s * 100, l * 100];
  }

  var COLORS = [];
  (function build() {
    var rnd = rng(2003);
    BRANDS.forEach(function (b, bi) {
      var used = {}, n = 0;
      for (var i = 0; i < b.count; i++) {
        var fam = FAMILIES[i % FAMILIES.length];
        var hh = fam.h[0] + rnd() * (fam.h[1] - fam.h[0]);
        var ss = fam.s[0] + rnd() * (fam.s[1] - fam.s[0]);
        var ll = fam.l[0] + rnd() * (fam.l[1] - fam.l[0]);
        var hex = hsl2hex(hh, ss, ll);
        var base = fam.names[Math.floor(rnd() * fam.names.length)], name = base, tries = 0;
        while (used[name] && tries < 30) { name = base + " " + MODS[Math.floor(rnd() * MODS.length)]; tries++; if (tries > 10) base = fam.names[Math.floor(rnd() * fam.names.length)]; }
        if (used[name]) name = base + " " + (++n);
        used[name] = 1;
        COLORS.push({ id: b.id + "-" + i, name: name, brand: b, fam: fam, hex: hex, ref: "BT-" + b.p + "-" + String(100 + bi * 7 + i * 13).padStart(4, "0"), lrv: Math.round(lum(hex) * 100) });
      }
    });
  })();

  /* ---------- estilos ---------- */
  var CSS = '\
.bc,.bc-modal,.bc-drawer,.bc-toast{--navy:#0e204c;--ink:#14161b;--muted:#6b7380;--line:rgba(20,22,27,.09);color:var(--ink)}\
.bc *{box-sizing:border-box}\
.bc-hero{display:grid;gap:28px;align-items:end;padding:8px 0 34px}\
@media(min-width:1024px){.bc-hero{grid-template-columns:1.3fr 1fr}}\
.bc-eyebrow{display:flex;align-items:center;gap:12px;font-size:11px;font-weight:600;letter-spacing:.28em;text-transform:uppercase;color:var(--muted)}\
.bc-eyebrow:before{content:"";width:32px;height:1px;background:rgb(var(--accent-rgb,24 53 121))}\
.bc-h1{margin:16px 0 0;font-family:"Plus Jakarta Sans Variable",system-ui,sans-serif;font-weight:800;font-size:clamp(2.3rem,5.6vw,5.4rem);line-height:1;letter-spacing:-.035em}\
.bc-h1 span{color:rgb(var(--accent-rgb,24 53 121))}\
.bc-lead{margin:18px 0 0;max-width:560px;font-size:17px;line-height:1.6;color:var(--muted)}\
.bc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\
.bc-stat{border-radius:22px;padding:18px;background:var(--navy);color:#fff}\
.bc-stat b{display:block;font:800 30px/1 "Plus Jakarta Sans Variable",system-ui,sans-serif}\
.bc-stat span{display:block;margin-top:6px;font-size:12px;color:rgba(255,255,255,.65)}\
.bc-bar{position:sticky;top:84px;z-index:20;display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:26px;background:rgba(255,255,255,.88);backdrop-filter:blur(14px);box-shadow:0 1px 0 var(--line),0 18px 40px -28px rgba(14,32,76,.35);border:1px solid var(--line)}\
.bc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\
.bc-search{flex:1 1 260px;display:flex;align-items:center;gap:8px;height:46px;padding:0 16px;border-radius:99px;background:#fff;border:1px solid var(--line)}\
.bc-search input{flex:1;border:0;outline:0;background:none;font:inherit;font-size:15px;color:var(--ink)}\
.bc-select{height:46px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:#fff;font:inherit;font-size:14px;color:var(--ink)}\
.bc-chip{appearance:none;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13px;font-weight:600;color:var(--ink);cursor:pointer;white-space:nowrap;transition:all .2s}\
.bc-chip:hover{border-color:rgba(20,22,27,.25)}\
.bc-chip[aria-pressed="true"]{background:var(--navy);border-color:var(--navy);color:#fff}\
.bc-chip i{width:12px;height:12px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}\
.bc-scroll{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}\
.bc-scroll::-webkit-scrollbar{display:none}\
.bc-count{margin:22px 4px 14px;display:flex;justify-content:space-between;align-items:baseline;font-size:14px;color:var(--muted)}\
.bc-count b{color:var(--ink)}\
.bc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}\
@media(min-width:640px){.bc-grid{grid-template-columns:repeat(3,1fr)}}\
@media(min-width:900px){.bc-grid{grid-template-columns:repeat(4,1fr)}}\
@media(min-width:1200px){.bc-grid{grid-template-columns:repeat(6,1fr)}}\
.bc-card{appearance:none;text-align:left;padding:0;border:1px solid var(--line);border-radius:22px;background:#fff;overflow:hidden;cursor:pointer;font:inherit;color:inherit;transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s}\
.bc-card:hover{transform:translateY(-4px);box-shadow:0 22px 40px -24px rgba(14,32,76,.45)}\
.bc-card:focus-visible{outline:2px solid var(--navy);outline-offset:2px}\
.bc-sw{position:relative;aspect-ratio:1/.82}\
.bc-fav{position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.85);font-size:14px;opacity:0;transition:opacity .2s}\
.bc-card:hover .bc-fav,.bc-fav.on{opacity:1}\
.bc-fav.on{color:#e0245e}\
.bc-meta{padding:12px 14px 14px}\
.bc-name{font-weight:700;font-size:14.5px;line-height:1.25}\
.bc-sub{margin-top:3px;font-size:11.5px;color:var(--muted);display:flex;justify-content:space-between;gap:6px}\
.bc-more{display:flex;justify-content:center;margin-top:28px}\
.bc-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 22px;border-radius:99px;border:0;background:var(--navy);color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;transition:transform .2s}\
.bc-btn:hover{transform:translateY(-1px)}\
.bc-btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}\
.bc-btn.wa{background:#25D366}\
.bc-empty{padding:60px 20px;text-align:center;color:var(--muted)}\
.bc-warn{display:flex;gap:12px;align-items:flex-start;margin:0 0 18px;padding:14px 18px;border-radius:20px;background:#fff5e8;border:1px solid #f6c98f;color:#5a3a0c;font-size:14px;line-height:1.55}\
.bc-warn svg{flex:none;margin-top:2px;color:#d97706}\
.bc-warn b{color:#0e204c}\
.bc-mwarn{margin:0;padding:10px 14px;border-radius:14px;background:#fff5e8;color:#5a3a0c;font-size:12.5px;line-height:1.5}\
.bc-note{margin-top:26px;font-size:12.5px;color:var(--muted);text-align:center}\
.bc-modal{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,16,32,.5);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .3s}\
@media(min-width:768px){.bc-modal{align-items:center}}\
.bc-modal.on{opacity:1;pointer-events:auto}\
.bc-sheet{width:min(920px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:28px 28px 0 0;display:grid;transform:translateY(30px);transition:transform .4s cubic-bezier(.16,1,.3,1)}\
@media(min-width:768px){.bc-sheet{grid-template-columns:1fr 1fr;border-radius:30px}}\
.bc-modal.on .bc-sheet{transform:none}\
.bc-big{position:relative;min-height:260px;padding:22px;display:flex;flex-direction:column;justify-content:flex-end}\
.bc-big .bc-close{position:absolute;right:14px;top:14px}\
.bc-close{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.9);cursor:pointer;font-size:18px}\
.bc-big h3{margin:0;font:800 30px/1.05 "Plus Jakarta Sans Variable",system-ui,sans-serif;letter-spacing:-.02em}\
.bc-big p{margin:6px 0 0;font-size:13px;opacity:.8}\
.bc-info{padding:24px;display:flex;flex-direction:column;gap:18px}\
.bc-specs{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}\
.bc-spec{border-radius:16px;padding:12px 14px;background:#f5f6f8}\
.bc-spec small{display:block;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}\
.bc-spec b{display:block;margin-top:4px;font-size:14px;font-variant-numeric:tabular-nums}\
.bc-lbl{font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}\
.bc-pal{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}\
.bc-pal button{appearance:none;border:0;padding:0;aspect-ratio:1;border-radius:14px;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);transition:transform .2s}\
.bc-pal button:hover{transform:scale(1.06)}\
.bc-actions{display:flex;flex-wrap:wrap;gap:8px}\
.bc-drawer{position:fixed;right:16px;bottom:88px;z-index:70;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;border-radius:99px;background:var(--navy);color:#fff;box-shadow:0 18px 40px -16px rgba(14,32,76,.6);font-size:13px;font-weight:600;transform:translateY(30px);opacity:0;visibility:hidden;pointer-events:none;transition:transform .4s cubic-bezier(.16,1,.3,1),opacity .3s,visibility .3s}\
.bc-drawer.on{transform:none;opacity:1;visibility:visible;pointer-events:auto}\
.bc-drawer .dots{display:flex}\
.bc-drawer .dots i{width:20px;height:20px;border-radius:50%;margin-left:-6px;border:2px solid var(--navy)}\
.bc-drawer button{appearance:none;border:0;border-radius:99px;padding:8px 12px;background:#fff;color:var(--navy);font:inherit;font-size:12px;font-weight:700;cursor:pointer}\
.bc-toast{position:fixed;left:50%;bottom:24px;z-index:90;transform:translate(-50%,40px);opacity:0;visibility:hidden;pointer-events:none;padding:12px 18px;border-radius:99px;background:#14161b;color:#fff;font-size:13px;transition:transform .35s,opacity .35s,visibility .35s}\
.bc-toast.on{transform:translate(-50%,0);opacity:1;visibility:visible}\
';

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function textOn(hex) { return lum(hex) > 0.36 ? "#14161b" : "#ffffff"; }
  var WA = "https://wa.me/551636336330?text=";
  var FAV_KEY = "barrado-paleta-v1";

  function mount(root) {
    if (!root || root.__bcMounted) return;
    root.__bcMounted = true;
    if (!document.getElementById("bc-css")) { var st = el("style"); st.id = "bc-css"; st.textContent = CSS; document.head.appendChild(st); }
    var REL = window.__REL || "./";
    var params = new URLSearchParams(location.search);
    var st8 = { q: "", brand: params.get("marca") || "all", fam: "all", sort: "mix", show: 60, favOnly: false };
    var favs = {}; try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || "{}"); } catch (e) {}
    function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {} }

    var wrap = el("div", "bc container");
    wrap.innerHTML =
      '<section class="bc-hero">' +
        '<div><p class="bc-eyebrow">Catálogo virtual multimarcas</p><h1 class="bc-h1">Encontre a <span>cor certa</span> entre as melhores marcas.</h1>' +
        '<p class="bc-lead">' + COLORS.length + ' cores de ' + BRANDS.length + ' marcas em um só lugar. Filtre por marca ou família, salve suas favoritas e peça a cor direto pelo WhatsApp. O que não estiver aqui, a gente faz na máquina.</p></div>' +
        '<div class="bc-stats"><div class="bc-stat"><b>' + COLORS.length + '</b><span>cores no catálogo</span></div><div class="bc-stat"><b>' + BRANDS.length + '</b><span>marcas parceiras</span></div><div class="bc-stat"><b>' + FAMILIES.length + '</b><span>famílias de cor</span></div></div>' +
      '</section>' +
      '<p class="bc-warn" role="note"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v5"/><path d="M12 16h.01"/></svg><span><b>Atenção:</b> as cores exibidas na tela são aproximadas e podem variar conforme o monitor, o celular e a iluminação. Escolha pelo site e confirme o tom com um de nossos especialistas antes de comprar.</span></p>' +
      '<div class="bc-bar">' +
        '<div class="bc-row"><label class="bc-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Buscar por nome, código ou #hex" aria-label="Buscar cor"></label>' +
        '<select class="bc-select" aria-label="Ordenar"><option value="mix">Destaques</option><option value="fam">Por família</option><option value="light">Mais claras primeiro</option><option value="dark">Mais escuras primeiro</option><option value="name">Nome (A–Z)</option></select>' +
        '<button class="bc-chip" data-fav aria-pressed="false">♥ Minha paleta <span data-favn>0</span></button></div>' +
        '<div class="bc-scroll" data-brands></div>' +
        '<div class="bc-scroll" data-fams></div>' +
      '</div>' +
      '<div class="bc-count"><span><b data-n>0</b> cores encontradas</span><span data-crumb></span></div>' +
      '<div class="bc-grid" data-grid></div>' +
      '<div class="bc-more"><button class="bc-btn ghost" data-more>Carregar mais cores</button></div>' +
      '<p class="bc-note">As cores na tela são aproximadas e variam conforme o monitor. Confirme o tom no leque físico da loja · Ref. BT = referência interna Barrado Treze.</p>';
    root.innerHTML = ""; root.appendChild(wrap);

    var modal = el("div", "bc-modal"); modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); document.body.appendChild(modal);
    var drawer = el("div", "bc-drawer"); document.body.appendChild(drawer);
    var toast = el("div", "bc-toast"); document.body.appendChild(toast);

    var $ = function (s) { return wrap.querySelector(s); };
    var bWrap = $("[data-brands]"), fWrap = $("[data-fams]"), grid = $("[data-grid]");

    function chip(label, pressed, extra) { var b = el("button", "bc-chip", (extra || "") + esc(label)); b.type = "button"; b.setAttribute("aria-pressed", pressed ? "true" : "false"); return b; }
    function drawChips() {
      bWrap.innerHTML = ""; fWrap.innerHTML = "";
      [{ id: "all", n: "Todas as marcas" }].concat(BRANDS).forEach(function (b) {
        var c = chip(b.n, st8.brand === b.id); c.onclick = function () { st8.brand = b.id; st8.show = 60; drawChips(); render(); }; bWrap.appendChild(c);
      });
      [{ id: "all", n: "Todas as cores", dot: "conic-gradient(#E9604C,#F2C230,#6E9A6A,#2E5FA3,#8A6BB0,#E9604C)" }].concat(FAMILIES).forEach(function (f) {
        var c = chip(f.n, st8.fam === f.id, '<i style="background:' + f.dot + '"></i>'); c.onclick = function () { st8.fam = f.id; st8.show = 60; drawChips(); render(); }; fWrap.appendChild(c);
      });
    }

    function filtered() {
      var q = norm(st8.q.trim());
      var list = COLORS.filter(function (c) {
        if (st8.favOnly && !favs[c.id]) return false;
        if (st8.brand !== "all" && c.brand.id !== st8.brand) return false;
        if (st8.fam !== "all" && c.fam.id !== st8.fam) return false;
        if (q && norm(c.name + " " + c.ref + " " + c.hex + " " + c.brand.n + " " + c.fam.n).indexOf(q.replace(/^#/, "")) < 0 && norm(c.hex).indexOf(q) < 0) return false;
        return true;
      });
      var fi = {}; FAMILIES.forEach(function (f, i) { fi[f.id] = i; });
      if (st8.sort === "light") list.sort(function (a, b) { return b.lrv - a.lrv; });
      else if (st8.sort === "dark") list.sort(function (a, b) { return a.lrv - b.lrv; });
      else if (st8.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, "pt-BR"); });
      else if (st8.sort === "fam") list.sort(function (a, b) { return fi[a.fam.id] - fi[b.fam.id] || b.lrv - a.lrv; });
      else { var by = {}, order = []; list.forEach(function (c) { if (!by[c.fam.id]) { by[c.fam.id] = []; order.push(c.fam.id); } by[c.fam.id].push(c); }); order.sort(function (a, b) { return fi[a] - fi[b]; }); order.forEach(function (id, fx) { var g = {}, gk = []; by[id].forEach(function (c) { var k = c.brand.n; if (!g[k]) { g[k] = []; gk.push(k); } g[k].push(c); }); var rr = fx % (gk.length || 1); gk = gk.slice(rr).concat(gk.slice(0, rr)); var o2 = [], m2 = true; for (var j = 0; m2; j++) { m2 = false; gk.forEach(function (k) { if (g[k][j]) { o2.push(g[k][j]); m2 = true; } }); } by[id] = o2; }); var out = [], more = true; for (var k = 0; more; k++) { more = false; order.forEach(function (id) { if (by[id][k]) { out.push(by[id][k]); more = true; } }); } list = out; }
      return list;
    }

    function card(c) {
      var b = el("button", "bc-card"); b.type = "button";
      b.setAttribute("aria-label", c.name + ", " + c.brand.n + ", " + c.ref);
      b.innerHTML = '<div class="bc-sw" style="background:' + c.hex + '"><span class="bc-fav' + (favs[c.id] ? " on" : "") + '" aria-hidden="true">' + (favs[c.id] ? "♥" : "♡") + '</span></div><div class="bc-meta"><div class="bc-name">' + esc(c.name) + '</div><div class="bc-sub"><span>' + esc(c.brand.n) + '</span><span>' + c.ref.slice(3) + "</span></div></div>";
      b.onclick = function () { open(c); };
      return b;
    }

    function render() {
      var list = filtered();
      $("[data-n]").textContent = list.length;
      var crumbs = []; if (st8.brand !== "all") crumbs.push(BRANDS.filter(function (b) { return b.id === st8.brand; })[0].n); if (st8.fam !== "all") crumbs.push(FAMILIES.filter(function (f) { return f.id === st8.fam; })[0].n);
      $("[data-crumb]").textContent = crumbs.join(" · ");
      grid.innerHTML = "";
      if (!list.length) { grid.appendChild(el("div", "bc-empty", st8.favOnly ? "Sua paleta está vazia. Toque no ♡ de uma cor para salvar." : "Nenhuma cor encontrada. A gente cria essa cor na máquina de colorimetria — chama no WhatsApp!")); grid.firstChild.style.gridColumn = "1/-1"; }
      var frag = document.createDocumentFragment();
      list.slice(0, st8.show).forEach(function (c) { frag.appendChild(card(c)); });
      grid.appendChild(frag);
      $("[data-more]").style.display = list.length > st8.show ? "" : "none";
      $("[data-favn]").textContent = Object.keys(favs).length;
      drawDrawer();
    }

    function harmonies(c) {
      var h = hexHsl(c.hex), out = [], pick = function (fn) { var best = null, bd = 1e9; COLORS.forEach(function (x) { if (x === c || out.indexOf(x) >= 0) return; var d = fn(hexHsl(x.hex), x); if (d < bd) { bd = d; best = x; } }); if (best) out.push(best); };
      var hd = function (a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
      pick(function (x) { return hd(x[0], h[0]) * 2 + Math.abs(x[2] - (h[2] + 18)) + Math.abs(x[1] - h[1]) * .5; });
      pick(function (x) { return hd(x[0], h[0]) * 2 + Math.abs(x[2] - (h[2] - 18)) + Math.abs(x[1] - h[1]) * .5; });
      pick(function (x) { return hd(x[0], h[0] + 180) * 1.5 + Math.abs(x[2] - h[2]) * .7; });
      pick(function (x) { return hd(x[0], h[0] + 30) * 1.5 + Math.abs(x[2] - h[2]) * .7; });
      pick(function (x, o) { return (o.fam.id === "brancos" ? 0 : 500) + Math.abs(x[2] - 92) + hd(x[0], h[0]) * .3; });
      return out;
    }

    function open(c) {
      var rgb = hexRgb(c.hex), fg = textOn(c.hex);
      modal.innerHTML =
        '<div class="bc-sheet"><div class="bc-big" style="background:' + c.hex + ';color:' + fg + '"><button class="bc-close" aria-label="Fechar">✕</button><p style="margin:0 0 6px;font-size:11px;letter-spacing:.22em;text-transform:uppercase;opacity:.75">' + esc(c.brand.n) + " · " + esc(c.fam.n) + "</p><h3>" + esc(c.name) + "</h3><p>" + c.ref + " · " + c.hex + "</p></div>" +
        '<div class="bc-info"><div class="bc-specs">' +
          '<div class="bc-spec"><small>Hex</small><b>' + c.hex + '</b></div><div class="bc-spec"><small>RGB</small><b>' + rgb.join(", ") + "</b></div>" +
          '<div class="bc-spec"><small>Reflexão de luz (LRV)</small><b>' + c.lrv + "%</b></div>" +
          '<div class="bc-spec"><small>Indicação</small><b>' + (c.lrv > 60 ? "Amplia ambientes" : c.lrv > 25 ? "Paredes de destaque" : "Detalhes e contraste") + "</b></div></div>" +
          '<div><div class="bc-lbl">Combina com</div><div class="bc-pal" data-pal></div></div>' +
          '<p class="bc-mwarn">Cor aproximada: a tela pode alterar o tom. Confirme com nosso especialista antes de comprar.</p>' +
          '<div class="bc-actions"><a class="bc-btn wa" target="_blank" rel="noreferrer" href="' + WA + encodeURIComponent("Olá! Quero a cor " + c.name + " (" + c.brand.n + " · " + c.ref + " · " + c.hex + "). Pode me ajudar?") + '">Pedir essa cor no WhatsApp</a>' +
          '<button class="bc-btn ghost" data-favt>' + (favs[c.id] ? "♥ Na paleta" : "♡ Salvar na paleta") + "</button>" +
          '<button class="bc-btn ghost" data-copy>Copiar código</button>' +
          (c.brand.loja ? '<a class="bc-btn ghost" href="' + REL + "loja/?marca=" + encodeURIComponent(c.brand.loja) + '">Tintas ' + esc(c.brand.n) + "</a>" : "") +
          "</div></div></div>";
      var pal = modal.querySelector("[data-pal]");
      harmonies(c).forEach(function (x) { var b = el("button"); b.type = "button"; b.style.background = x.hex; b.title = x.name + " · " + x.brand.n; b.setAttribute("aria-label", x.name + ", " + x.brand.n); b.onclick = function () { open(x); }; pal.appendChild(b); });
      modal.querySelector(".bc-close").onclick = close;
      modal.querySelector("[data-favt]").onclick = function (e) { toggleFav(c); e.currentTarget.textContent = favs[c.id] ? "♥ Na paleta" : "♡ Salvar na paleta"; };
      modal.querySelector("[data-copy]").onclick = function () { var t = c.name + " · " + c.brand.n + " · " + c.ref + " · " + c.hex; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { say("Código copiado"); }, function () { say(t); }); };
      modal.classList.add("on"); document.documentElement.style.overflow = "hidden";
      setTimeout(function () { modal.querySelector(".bc-close").focus(); }, 50);
    }
    function close() { modal.classList.remove("on"); document.documentElement.style.overflow = ""; }
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("on")) close(); });

    function toggleFav(c) { if (favs[c.id]) delete favs[c.id]; else favs[c.id] = 1; saveFavs(); render(); say(favs[c.id] ? "Salva na sua paleta" : "Removida da paleta"); }
    function drawDrawer() {
      var ids = Object.keys(favs), list = COLORS.filter(function (c) { return favs[c.id]; });
      drawer.classList.toggle("on", ids.length > 0);
      if (!ids.length) return;
      drawer.innerHTML = '<span class="dots">' + list.slice(0, 5).map(function (c) { return '<i style="background:' + c.hex + '"></i>'; }).join("") + "</span><span>" + ids.length + (ids.length > 1 ? " cores" : " cor") + ' na paleta</span><button data-send>Enviar</button>';
      drawer.querySelector("[data-send]").onclick = function () {
        var txt = "Olá! Montei minha paleta no site da Barrado:\n" + list.map(function (c) { return "• " + c.name + " (" + c.brand.n + " · " + c.ref + " · " + c.hex + ")"; }).join("\n");
        window.open(WA + encodeURIComponent(txt), "_blank", "noopener");
      };
    }
    var toastT; function say(t) { toast.textContent = t; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove("on"); }, 1800); }

    var input = $("input"), qT;
    input.addEventListener("input", function () { clearTimeout(qT); qT = setTimeout(function () { st8.q = input.value; st8.show = 60; render(); }, 120); });
    $("select").addEventListener("change", function (e) { st8.sort = e.target.value; render(); });
    $("[data-fav]").addEventListener("click", function (e) { st8.favOnly = !st8.favOnly; e.currentTarget.setAttribute("aria-pressed", st8.favOnly ? "true" : "false"); st8.show = 60; render(); });
    $("[data-more]").addEventListener("click", function () { st8.show += 60; render(); });

    var bm = BRANDS.filter(function (b) { return b.id === st8.brand || norm(b.n) === norm(st8.brand); })[0];
    st8.brand = bm ? bm.id : "all";
    drawChips(); render();
  }

  window.BarradoCatalogo = { mount: mount, colors: COLORS, brands: BRANDS };
  mount(document.getElementById("catalogo-root"));
})();
