/* Barrado Treze Tintas — Destaques da semana (vitrine pública + prévia do admin) */
(function () {
  "use strict";
  if (window.BarradoDestaque) return;
  var REL = window.__REL || "./";
  var WA = "https://wa.me/551636336330?text=";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var FOTOS = {
    "Toque Fosco Completo": "suvinil-toque-fosco-completo", "Fachada Protegida Emborrachada": "suvinil-fachada-protegida",
    "Toque de Seda": "suvinil-toque-seda", "Metalatex Requinte Acetinado": "sw-metalatex-requinte",
    "NovaCor Parede Acrílico": "sw-novacor-paredes", "NovaCor Cobre Mais": "sw-novacor-cobre-mais"
  };
  var CORES = ["#183579", "#0e204c", "#1F4E5F", "#7A1F2B", "#1D6B45", "#C2410C", "#F7941D", "#14161B"];
  var TIPOS = { produto: "Destaque da semana", promocao: "Promoção", lancamento: "Lançamento", aviso: "Aviso da loja" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function light(hex) { var h = String(hex || "").replace("#", ""); if (h.length !== 6) return false; var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62; }
  function okColor(c) { return /^#[0-9a-fA-F]{6}$/.test(String(c || "")) ? c : "#183579"; }
  function num(v) { if (typeof v === "number") return v; v = String(v || "").trim(); if (!v) return 0; if (v.indexOf(",") >= 0) v = v.replace(/\./g, "").replace(",", "."); var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fmtDate(s) { var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] : ""; }
  function fotoDe(p) { if (!p) return null; var k = p.foto || FOTOS[p.name]; return k && /^[a-z0-9-]+$/.test(k) ? REL + "images/produtos/" + k + ".webp" : null; }

  function href(d) {
    var l = d.link || {}, t = l.tipo || (d.produto ? "produto" : "loja"), v = String(l.valor || "");
    if (t === "produto" && d.produto && d.produto.slug) return { u: REL + "loja/produto/?slug=" + encodeURIComponent(d.produto.slug) };
    if (t === "whats") return { u: WA + encodeURIComponent(v || ("Olá! Vi no site: " + (d.titulo || "") + ". Quero saber mais.")), ext: 1 };
    if (t === "url" && /^https:\/\//i.test(v)) return { u: v, ext: 1 };
    if (t === "catalogo") return { u: REL + "color-studio/" };
    var qs = v && /^[\w=&%+.-]+$/.test(v) ? "?" + v : "";
    return { u: REL + "loja/" + qs };
  }
  function ctaTxt(d) { return d.cta || (d.link && d.link.tipo === "whats" ? "Chamar no WhatsApp" : d.produto ? "Ver produto" : "Ver ofertas"); }
  function isLive(d, t) { t = t || today(); return d.ativo !== false && (!d.inicio || d.inicio <= t) && (!d.fim || d.fim >= t); }

  function imgUrl(d) {
    var im = d.imagem || {}, u = im.url ? String(im.url) : "";
    if (im.pub && (!u || !window.claude)) u = String(im.pub);            // fora da plataforma: o arquivo publicado no site
    if (im.id && !u) u = "/_blob/" + im.id;
    if (/^dados\/img\/[a-f0-9]{8,64}\.(webp|jpg|png)$/.test(u)) return REL + u;
    return /^(\/_blob\/|https:\/\/|data:image\/)/.test(u) ? u : "";
  }

  var CSS = "\
.bd{position:relative}\
.bd-stack{position:relative;display:grid;border-radius:2.5rem;overflow:hidden;isolation:isolate}\
.bd-slide{grid-area:1/1;position:relative;z-index:0;overflow:hidden;padding:48px 52px 56px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:28px;min-height:340px;opacity:0;visibility:hidden;transition:opacity .7s ease,visibility 0s .7s}\
.bd-slide.on{opacity:1;visibility:visible;transition:opacity .7s ease,visibility 0s}\
.bd-bg{position:absolute;inset:0;z-index:-2;background-size:cover;background-position:center;transform:scale(1.12)}\
.bd-slide.on .bd-bg{animation:bdkb 9s ease-out forwards}\
.bd-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--c1) 0%,var(--c2) 42%,var(--c3) 100%)}\
.bd-glow{position:absolute;right:-90px;top:-90px;width:380px;height:380px;border-radius:50%;background:#F7941D;opacity:.22;filter:blur(60px);pointer-events:none;z-index:-1}\
.bd-slide.on .bd-glow{animation:bdfl 9s ease-in-out infinite alternate}\
.bd-txt{position:relative;min-width:0;max-width:40rem}\
.bd-txt>*,.bd-act>*{opacity:0;transform:translateY(18px)}\
.bd-slide.on .bd-txt>*,.bd-slide.on .bd-act>*{animation:bdup .7s cubic-bezier(.2,.7,.2,1) forwards}\
.bd-slide.on .bd-txt>*:nth-child(2){animation-delay:.12s}.bd-slide.on .bd-txt>*:nth-child(3){animation-delay:.24s}.bd-slide.on .bd-txt>*:nth-child(4){animation-delay:.36s}.bd-slide.on .bd-txt>*:nth-child(5){animation-delay:.48s}\
.bd-slide.on .bd-act>*:nth-child(1){animation-delay:.3s}.bd-slide.on .bd-act>*:nth-child(2){animation-delay:.5s}\
.bd-eye{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:11.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;margin:0}\
.bd-eye>span:first-child{opacity:.8}\
.bd-selo{letter-spacing:.02em;text-transform:none;font-size:13px;font-weight:800;padding:5px 12px;border-radius:99px;background:#F7941D;color:#0e204c}\
.bd-slide.on .bd-selo{animation:bdpop .5s cubic-bezier(.3,1.6,.5,1) .7s both}\
.bd-tit{margin:12px 0 0;font-size:clamp(30px,4.4vw,56px);line-height:1.02;font-weight:800;letter-spacing:-.03em;overflow-wrap:anywhere}\
.bd-tx{margin:12px 0 0;max-width:34rem;font-size:16.5px;line-height:1.55;opacity:.85;overflow-wrap:anywhere}\
.bd-pr{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-top:16px}\
.bd-pr s{opacity:.65;font-size:15px}\
.bd-pr b{font-size:34px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}\
.bd-pr small{font-size:13px;opacity:.8}\
.bd-val{margin:10px 0 0;font-size:12.5px;opacity:.7}\
.bd-act{position:relative;display:flex;flex-direction:column;align-items:center;gap:18px}\
.bd-img{width:220px;height:220px;border-radius:32px;background:rgba(255,255,255,.95);display:grid;place-items:center;padding:16px;box-shadow:0 24px 48px -22px rgba(0,0,0,.5)}\
.bd-slide.on .bd-img img{animation:bdfloat 4s ease-in-out 1s infinite alternate}\
.bd-img img{max-width:100%;max-height:100%;object-fit:contain}\
.bd-cta{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 26px;border-radius:99px;font-weight:600;font-size:15px;text-decoration:none;white-space:nowrap;transition:transform .2s,box-shadow .2s}\
.bd-cta:hover{transform:translateY(-2px);box-shadow:0 10px 24px -10px rgba(0,0,0,.5)}\
.bd-cta:focus-visible,.bd-ctrl button:focus-visible{outline:3px solid #F7941D;outline-offset:3px}\
.bd-ctrl{position:absolute;left:52px;right:52px;bottom:22px;display:flex;align-items:center;gap:8px;z-index:3}\
.bd-ctrl button{border:0;cursor:pointer;padding:0;background:none}\
.bd-dot{position:relative;width:36px;height:4px;border-radius:9px;background:rgba(255,255,255,.35)!important;overflow:hidden}\
.bd-dot i{position:absolute;inset:0;width:0;background:#fff;border-radius:9px}\
.bd-dot.done i{width:100%}\
.bd-dot.now i{animation:bdbar var(--bd-t,7s) linear forwards}\
.bd.paused .bd-dot.now i{animation-play-state:paused}\
.bd-dot::before{content:'';position:absolute;inset:-12px -2px}\
.bd-arr{margin-left:auto;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16)!important;color:inherit;font-size:20px;backdrop-filter:blur(6px)}\
.bd-arr+.bd-arr{margin-left:0}\
.bd-dk .bd-dot{background:rgba(20,22,27,.2)!important}.bd-dk .bd-dot i{background:#14161B}.bd-dk .bd-arr{background:rgba(20,22,27,.08)!important}\
@keyframes bdup{to{opacity:1;transform:none}}\
@keyframes bdkb{from{transform:scale(1.12)}to{transform:scale(1)}}\
@keyframes bdfl{from{transform:translate(0,0)}to{transform:translate(-60px,40px)}}\
@keyframes bdpop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}\
@keyframes bdfloat{from{transform:translateY(0) rotate(-1deg)}to{transform:translateY(-8px) rotate(1.5deg)}}\
@keyframes bdbar{to{width:100%}}\
@media (max-width:767px){.bd-stack{border-radius:2rem}.bd-slide{grid-template-columns:1fr;padding:30px 24px 64px;gap:20px;min-height:420px;align-content:start}.bd-act{flex-direction:row;justify-content:space-between;align-items:flex-end}.bd-img{width:118px;height:118px;border-radius:22px;padding:10px}.bd-pr b{font-size:27px}.bd-ctrl{left:24px;right:24px;bottom:18px}.bd-tx{font-size:15px}.bd-shade{background:linear-gradient(180deg,var(--c1) 0%,var(--c2) 60%,var(--c1) 100%)}}\
@media (prefers-reduced-motion:reduce){.bd-slide,.bd-slide.on{transition:none}.bd-slide.on .bd-bg,.bd-slide.on .bd-glow,.bd-slide.on .bd-img img,.bd-slide.on .bd-selo{animation:none}.bd-bg{transform:none}.bd-txt>*,.bd-act>*{opacity:1;transform:none}.bd-slide.on .bd-txt>*,.bd-slide.on .bd-act>*{animation:none}.bd-dot.now i{animation:none;width:100%}}\
";
  function css() { if (!document.getElementById("bd-css")) { var s = document.createElement("style"); s.id = "bd-css"; s.textContent = CSS; document.head.appendChild(s); } }

  function slideHtml(d, on) {
    var bgImg = imgUrl(d), foto = d.layout !== "foto" || !bgImg;
    var bg = okColor(d.cor), lt = bgImg && d.layout === "foto" ? false : light(bg), fg = lt ? "#14161B" : "#fff", img = fotoDe(d.produto), h = href(d);
    var de = num(d.precoDe), por = num(d.precoPor);
    var price = por > 0 ? '<div class="bd-pr">' + (de > por ? "<s>De " + BRL.format(de) + "</s>" : "") + "<b>" + (de > por ? "Por " : "") + BRL.format(por) + "</b>" + (d.precoObs ? "<small>" + esc(d.precoObs) + "</small>" : "") + "</div>" : "";
    var auto = de > por && por > 0 ? "-" + Math.round((1 - por / de) * 100) + "%" : "";
    var selo = d.selo || auto;
    var back = !foto ? '<div class="bd-bg" style="background-image:url(&quot;' + esc(bgImg) + '&quot;)"></div><div class="bd-shade" style="--c1:' + bg + 'f2;--c2:' + bg + 'b3;--c3:' + bg + '1a"></div>'
      : (bgImg ? '<div class="bd-bg" style="background-image:url(&quot;' + esc(bgImg) + '&quot;);opacity:.18;mix-blend-mode:luminosity"></div>' : "") + (lt ? "" : '<div class="bd-glow"></div>');
    var side = foto && img ? '<div class="bd-img"><img src="' + esc(img) + '" alt="' + esc((d.produto.brand || "") + " " + d.produto.name) + '" loading="lazy"></div>' : "";
    return '<div class="bd-slide' + (on ? " on" : "") + (lt ? " bd-lt" : "") + '" style="background:' + bg + ";color:" + fg + '" aria-hidden="' + !on + '">' + back +
      '<div class="bd-txt"><p class="bd-eye"><span>' + esc(TIPOS[d.tipo] || TIPOS.produto) + "</span>" + (selo ? '<span class="bd-selo"' + (lt ? ' style="background:#0e204c;color:#fff"' : "") + ">" + esc(selo) + "</span>" : "") + "</p>" +
      '<h3 class="bd-tit font-display">' + esc(d.titulo || (d.produto && d.produto.name) || "Destaque") + "</h3>" +
      (d.texto ? '<p class="bd-tx">' + esc(d.texto) + "</p>" : "") + price +
      (d.fim ? '<p class="bd-val">Válido até ' + esc(fmtDate(d.fim)) + " ou enquanto durar o estoque.</p>" : "") + "</div>" +
      '<div class="bd-act">' + side +
      '<a class="bd-cta" href="' + esc(h.u) + '"' + (h.ext ? ' target="_blank" rel="noreferrer"' : "") + (on ? "" : ' tabindex="-1"') + ' style="background:' + (lt ? "#14161B" : "#fff") + ";color:" + (lt ? "#fff" : "#14161B") + '">' + esc(ctaTxt(d)) + ' <span aria-hidden="true">↗</span></a></div></div>';
  }

  var DUR = 7000;
  function Carousel(el) {
    var list = [], i = 0, timer = null, paused = false, t0 = 0, left = DUR;
    el.className = "bd"; el.setAttribute("aria-roledescription", "carrossel"); el.setAttribute("aria-label", "Destaques da semana");
    function pause(v) { if (paused === v) return; paused = v; el.classList.toggle("paused", v); if (v) { clearTimeout(timer); left = Math.max(300, left - (Date.now() - t0)); } else arm(left); }
    el.addEventListener("mouseenter", function () { pause(true); }); el.addEventListener("mouseleave", function () { pause(false); });
    el.addEventListener("focusin", function () { pause(true); }); el.addEventListener("focusout", function (e) { if (!el.contains(e.relatedTarget)) pause(false); });
    function arm(ms) { clearTimeout(timer); if (RM || list.length < 2 || paused) return; t0 = Date.now(); left = ms; timer = setTimeout(function () { if (document.body.contains(el)) go(i + 1); }, ms); }
    function ctrl() {
      var c = el.querySelector(".bd-ctrl"); if (!c) return;
      c.classList.toggle("bd-dk", !!el.querySelectorAll(".bd-slide")[i].classList.contains("bd-lt"));
      c.querySelectorAll(".bd-dot").forEach(function (b, k) { b.className = "bd-dot" + (k < i ? " done" : k === i ? " now" : ""); b.setAttribute("aria-current", String(k === i)); var n = b.querySelector("i"); n.style.animation = "none"; n.offsetWidth; n.style.animation = ""; });
    }
    function go(n) {
      i = (n + list.length) % list.length;
      el.querySelectorAll(".bd-slide").forEach(function (s, k) { var on = k === i; s.classList.toggle("on", on); s.setAttribute("aria-hidden", String(!on)); var a = s.querySelector(".bd-cta"); if (a) { if (on) a.removeAttribute("tabindex"); else a.setAttribute("tabindex", "-1"); } });
      var live = el.querySelector(".bd-live"); if (live) live.textContent = "Destaque " + (i + 1) + " de " + list.length;
      ctrl(); arm(DUR);
    }
    function build() {
      var sec = el.parentElement && el.parentElement.tagName === "SECTION" ? el.parentElement : null;
      if (!list.length) { el.innerHTML = ""; el.hidden = true; if (sec) sec.style.display = "none"; return; }
      el.hidden = false; if (sec) sec.style.display = ""; if (i >= list.length) i = 0;
      var nav = list.length > 1 ? '<div class="bd-ctrl">' + list.map(function (_, k) { return '<button type="button" class="bd-dot" data-k="' + k + '" aria-label="Ver destaque ' + (k + 1) + " de " + list.length + '"><i></i></button>'; }).join("") +
        '<button type="button" class="bd-arr" data-d="-1" aria-label="Destaque anterior">‹</button><button type="button" class="bd-arr" data-d="1" aria-label="Próximo destaque">›</button></div>' : "";
      el.style.setProperty("--bd-t", DUR / 1000 + "s");
      el.innerHTML = '<div class="bd-stack">' + list.map(function (d, k) { return slideHtml(d, k === i); }).join("") + nav + '</div><span class="bd-live" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></span>';
      ctrl(); arm(DUR);
    }
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || !el.contains(b)) return; if (b.dataset.k != null) go(+b.dataset.k); else if (b.dataset.d) go(i + +b.dataset.d); });
    return { set: function (l) { if (JSON.stringify(l) === JSON.stringify(list)) return; list = l; build(); } };
  }

  function waitClaude(ms) {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function poll() { var c = window.claude || window.__BT_DEV_MOCK; if (c && typeof c.use === "function") return res(c); if (Date.now() - t0 > ms) return res(null); setTimeout(poll, 200); })();
    });
  }

  /* vitrine pública: mostra o banner do CMS até os destaques publicados chegarem */
  function mount(el, api) {
    if (!el || el.__bd) return; el.__bd = 1; css();
    var car = Carousel(el), store = api && api.store;
    var pubCms = null;
    function fallback() { var c = Object.assign({}, store && store.getState().cms, pubCms || {}); return c && c.promoOn ? [{ tipo: "produto", titulo: c.promoTitle, texto: c.promoText, cta: c.promoCta, cor: c.promoColor, link: { tipo: "loja", valor: "ambiente=Externo" } }] : []; }
    var off = false;
    (async function () {
      var pubd = null;                                                  // dados publicados pelo painel (dados/loja.json)
      try { pubd = window.BTDados ? await window.BTDados.dados() : await (await fetch(REL + "dados/loja.json?t=" + Date.now(), { cache: "no-store" })).json(); } catch (e) { pubd = null; }
      var pd = pubd && pubd.destaques; pubCms = pubd && pubd.cms && typeof pubd.cms === "object" ? pubd.cms : null;
      if (pd && typeof pd === "object") {
        if (pd.ligado === false) { off = true; car.set([]); }
        else { var t0 = today(), vivos = (Array.isArray(pd.itens) ? pd.itens : []).filter(function (d) { return isLive(d, t0); }).sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); }); car.set(vivos.length ? vivos : fallback()); }
      } else {
        var j = null;                                                   // compatibilidade: estado antigo do liga/desliga
        try { var r = await fetch(REL + "destaque/estado.json?t=" + Date.now(), { cache: "no-store" }); if (r.ok) j = await r.json(); } catch (e) { j = null; }
        if (j && j.ligado === false) off = true;
        else if (!j) try { var lc = JSON.parse(localStorage.getItem("bt-banner-home") || "null"); if (lc && lc.ligado === false) off = true; } catch (e) {}
        car.set(off ? [] : fallback());
      }
      var cl = await waitClaude(/\.github\.io$/.test(location.hostname) ? 0 : 15000); if (!cl) return;
      var db = null; try { db = await cl.use("db"); } catch (e) { db = null; }
      if (!db) return;
      db.collection("destaques").onSnapshot(function (snap) {
        if (!document.body.contains(el)) return;
        if (!snap.docs.length && snap.metadata && snap.metadata.fromCache) return;
        var cfg = null, docs = [];
        snap.docs.forEach(function (d) { if (d.id === "cfg-home" || d.id === "__config") { if (!cfg || d.id === "cfg-home") cfg = d.data(); } else docs.push(d.data()); });
        if (cfg) off = cfg.ligado === false;
        if (off) { car.set([]); return; }
        if (!docs.length) { car.set(fallback()); return; }
        var t = today();
        car.set(docs.filter(function (d) { return isLive(d, t); }).sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); }));
      }, function () {});
    })();
  }
  function preview(el, d) { css(); el.innerHTML = '<div class="bd"><div class="bd-stack">' + slideHtml(d, true) + "</div></div>"; }
  window.BarradoDestaque = { mount: mount, preview: preview, cores: CORES, tipos: TIPOS, fotos: FOTOS, isLive: isLive };
})();
