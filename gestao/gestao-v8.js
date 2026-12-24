/* Barrado Treze — Gestão & Financeiro (área exclusiva do proprietário) */
(function () {
  "use strict";
  if (window.BarradoGestao) return;
  var REL = window.__REL || "../../";

  var CSS = "\
.gs{--navy:#0e204c;--blue:#183579;--fat:#2f5fb8;--desp:#E5891A;--ink:#14161b;--muted:#5d6573;--line:rgba(20,22,27,.09);--bg:#f6f5f1;--ok:#1d7a4f;--okbg:#e5f4ec;--warn:#9a5b00;--warnbg:#fff3e0;--crit:#b42318;--critbg:#fdecea;color:var(--ink);font-size:14px}\
.gs *{box-sizing:border-box}\
.gs h2,.gs h3{margin:0}\
.gs-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px}\
.gs-top h1{margin:0;font-size:clamp(26px,3vw,34px);line-height:1.1}\
.gs-top p{margin:6px 0 0;color:var(--muted)}\
.gs-lock{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:#e8eefb;color:var(--blue);font-size:12px;font-weight:600}\
.gs-tabs{display:flex;gap:6px;overflow-x:auto;padding:4px;margin:0 -4px 20px;scrollbar-width:none}\
.gs-tabs::-webkit-scrollbar{display:none}\
.gs-tab{flex:none;min-height:40px;padding:0 16px;border-radius:99px;border:1px solid var(--line);background:#fff;color:var(--ink);font:inherit;font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap}\
.gs-tab:hover{border-color:rgba(24,53,121,.35)}\
.gs-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}\
.gs-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}\
.gs-card{background:#fff;border:1px solid var(--line);border-radius:22px;padding:20px}\
.gs-card+.gs-card,.gs-grid+.gs-card,.gs-card+.gs-grid,.gs-row+.gs-card,.gs-card+.gs-row{margin-top:16px}\
.gs-kpi small{display:block;font-size:12px;color:var(--muted);font-weight:600;letter-spacing:.02em}\
.gs-kpi b{display:block;margin-top:8px;font-size:24px;line-height:1.1;font-variant-numeric:tabular-nums}\
.gs-kpi span{display:block;margin-top:6px;font-size:12.5px;color:var(--muted)}\
.gs-kpi.dark{background:var(--navy);border-color:var(--navy);color:#fff}\
.gs-kpi.dark small,.gs-kpi.dark span{color:rgba(255,255,255,.72)}\
.gs-up{color:var(--ok)!important;font-weight:600}.gs-down{color:var(--crit)!important;font-weight:600}\
.gs-kpi.dark .gs-up{color:#7fe0b0!important}.gs-kpi.dark .gs-down{color:#ffb4a8!important}\
.gs-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}\
.gs-h h2{font-size:18px}\
.gs-h p{margin:4px 0 0;color:var(--muted);font-size:13px}\
.gs-legend{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--muted)}\
.gs-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-2px}\
.gs-legend i.ln{height:3px;border-radius:2px;vertical-align:3px;width:16px}\
.gs-chart{position:relative;overflow-x:auto}\
.gs-chart svg{min-width:620px}\
.gs-chart svg{display:block;width:100%;height:auto;overflow:visible}\
.gs-chart text{font-size:11px;fill:#5d6573;font-family:inherit}\
.gs-tip{position:absolute;pointer-events:none;z-index:5;min-width:180px;padding:10px 12px;border-radius:12px;background:#14161b;color:#fff;font-size:12.5px;line-height:1.55;box-shadow:0 12px 30px -10px rgba(0,0,0,.4);opacity:0;transition:opacity .12s}\
.gs-tip.on{opacity:1}\
.gs-tip b{font-size:13px}\
.gs-tip i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}\
.gs-tw{overflow-x:auto;margin:0 -4px}\
.gs-t{width:100%;border-collapse:collapse;font-size:13.5px;font-variant-numeric:tabular-nums}\
.gs-t th{text-align:left;font-size:11.5px;font-weight:600;color:var(--muted);letter-spacing:.03em;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}\
.gs-t td{padding:10px;border-bottom:1px solid var(--line);vertical-align:middle}\
.gs-t tr:last-child td{border-bottom:0}\
.gs-t .r{text-align:right;white-space:nowrap}\
.gs-t .act{text-align:right;white-space:nowrap}\
.gs-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}\
.gs-badge.ok{background:var(--okbg);color:var(--ok)}.gs-badge.warn{background:var(--warnbg);color:var(--warn)}.gs-badge.crit{background:var(--critbg);color:var(--crit)}.gs-badge.info{background:#e8eefb;color:var(--blue)}.gs-badge.mut{background:#eef0f3;color:var(--muted)}\
.gs-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 16px;border-radius:99px;border:0;background:var(--blue);color:#fff;font:inherit;font-weight:600;font-size:13px;cursor:pointer;text-decoration:none;white-space:nowrap}\
.gs-btn:hover{background:var(--navy)}\
.gs-btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}\
.gs-btn.ghost:hover{border-color:rgba(24,53,121,.4)}\
.gs-btn.sm{min-height:34px;padding:0 12px;font-size:12.5px}\
.gs-btn.wa{background:#1f9d55}.gs-btn.wa:hover{background:#17803f}\
.gs-btn.danger{background:#fff;color:var(--crit);border:1px solid #f3c7c2}\
.gs-btn[disabled]{opacity:.55;cursor:default}\
.gs-ib{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer;font:inherit;font-weight:700}\
.gs-ib:hover{border-color:rgba(24,53,121,.4)}\
.gs-form{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));align-items:end}\
.gs-f{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:600;color:var(--muted)}\
.gs-f textarea{padding:10px 12px;border-radius:12px;border:1px solid rgba(20,22,27,.15);background:#fff;font-size:14px;color:var(--ink);width:100%}\
.gs-f input,.gs-f select{min-height:42px;padding:0 12px;border-radius:12px;border:1px solid rgba(20,22,27,.15);background:#fff;font:inherit;font-size:14px;color:var(--ink);font-weight:500;width:100%}\
.gs-f input:focus,.gs-f select:focus{outline:2px solid rgba(24,53,121,.35);outline-offset:1px;border-color:var(--blue)}\
.gs-pills{display:flex;flex-wrap:wrap;gap:6px}\
.gs-pill{min-height:34px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:#fff;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;color:var(--ink)}\
.gs-pill[aria-pressed=true]{background:#e8eefb;border-color:#b9c8ec;color:var(--blue)}\
.gs-empty{padding:28px 16px;text-align:center;color:var(--muted)}\
.gs-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:16px 20px;border-radius:20px;background:#fff7ec;border:1px solid #f6d3a3;color:#5a3a0c;margin-bottom:16px}\
.gs-banner p{margin:0;max-width:640px;line-height:1.5}\
.gs-ins{display:flex;gap:12px;align-items:flex-start;padding:14px 0;border-bottom:1px solid var(--line)}\
.gs-ins:last-child{border-bottom:0}\
.gs-ins p{margin:4px 0 0;color:var(--muted);line-height:1.5}\
.gs-ins b{font-size:14px}\
.gs-row{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}\
.gs-row>.gs-card,.gs-grid>.gs-card,.gs-calc>.gs-card{margin-top:0!important}\
.gs-hb{display:grid;grid-template-columns:minmax(110px,190px) 1fr auto;gap:10px;align-items:center;padding:7px 0;font-size:13px}\
.gs-hb .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.gs-hb .bar{height:14px;border-radius:0 4px 4px 0;background:var(--fat);min-width:2px}\
.gs-hb .v{font-variant-numeric:tabular-nums;color:var(--muted);white-space:nowrap}\
.gs-calc{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}\
.gs-out{display:grid;grid-template-columns:1fr auto;gap:10px 16px;font-size:14px;align-items:baseline}\
.gs-out b{font-size:20px;font-variant-numeric:tabular-nums;text-align:right}\
.gs-out .big{font-size:30px;color:var(--blue)}\
.gs-ai{white-space:pre-wrap;line-height:1.6;font-size:14px;color:var(--ink);background:var(--bg);border-radius:16px;padding:16px;margin-top:12px}\
.gs-note{font-size:12.5px;color:var(--muted);margin:10px 0 0}\
.gs-gate{max-width:520px;margin:8vh auto;text-align:center;background:#fff;border:1px solid var(--line);border-radius:28px;padding:36px 28px}\
.gs-gate h1{font-size:24px;margin:14px 0 8px}\
.gs-gate p{color:var(--muted);line-height:1.6;margin:0 0 18px}\
.gs-spin{width:36px;height:36px;border-radius:50%;border:3px solid rgba(24,53,121,.15);border-top-color:var(--blue);margin:0 auto;animation:gsspin .8s linear infinite}\
@keyframes gsspin{to{transform:rotate(360deg)}}\
@media (prefers-reduced-motion:reduce){.gs-spin{animation:none}}\
@media (max-width:640px){.gs-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.gs-card{padding:16px;border-radius:18px}.gs-kpi b{font-size:18px}.gs-hb{grid-template-columns:minmax(90px,120px) 1fr auto}}\
.gs-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100;padding:12px 18px;border-radius:99px;background:#14161b;color:#fff;font-size:13px;opacity:0;pointer-events:none;transition:opacity .25s}\
.gs-toast.on{opacity:1}\
.gs-pc{border:1px solid var(--line);border-radius:16px;padding:0 16px;margin-top:10px}\
.gs-pc summary{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:14px 0;cursor:pointer;list-style:none}\
.gs-pc summary::-webkit-details-marker{display:none}\
.gs-pc[open]{padding-bottom:16px}\
.gs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}\
.gs-dql{display:grid;gap:8px}\
.gs-dqimg{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;margin-top:16px;padding:14px;border:1px dashed rgba(20,22,27,.2);border-radius:16px}\
.gs-dqlab{margin:0 0 8px;font-size:13px;font-weight:600}\
.gs-dqth{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\
.gs-dqth img{width:160px;height:90px;object-fit:cover;border-radius:12px;border:1px solid var(--line)}\
.gs-dqi{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:16px}\
.gs-dqsw{width:34px;height:34px;border-radius:10px;flex:none}\
.gs-dqc{border:0;padding:0;margin:14px 0 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}\
.gs-dqc legend{font-size:13px;font-weight:600;margin-bottom:8px;padding:0}\
.gs-dqc label{position:relative;cursor:pointer}\
.gs-dqc input{position:absolute;opacity:0;inset:0}\
.gs-dqc span{display:block;width:34px;height:34px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}\
.gs-dqc input:checked+span{box-shadow:0 0 0 2px #fff,0 0 0 4px #183579}\
.gs-dqc input:focus-visible+span{outline:3px solid #F7941D;outline-offset:3px}\
.gs-dqa{display:inline-flex;gap:8px;align-items:center;margin-top:14px;font-size:14px;font-weight:600;min-height:32px}\
.gs-dqa input{width:18px;height:18px}\
.gs-dqf textarea{font:inherit;resize:vertical}\
";

  var BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var NUM = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
  var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var MESL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function money(v) { return BRL.format(Number(v) || 0); }
  function moneyK(v) { v = Number(v) || 0; return Math.abs(v) >= 1000 ? "R$ " + NUM.format(v / 1000) + " mil" : money(v); }
  function pct(v) { return isFinite(v) ? NUM.format(v) + "%" : "—"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function ym(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1); }
  function today() { return ymd(new Date()); }
  function addDays(s, n) { var d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); }
  function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
  function monthLabel(id, long) { var p = String(id).split("-"); var m = +p[1] - 1; return (long ? MESL[m] : MES[m]) + "/" + p[0].slice(2); }
  function fmtDate(s) { if (!s) return "—"; var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function num(v) { if (typeof v === "number") return v; v = String(v || "").trim(); if (!v) return 0; if (v.indexOf(",") >= 0) v = v.replace(/\./g, "").replace(",", "."); var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function shiftMonth(id, n) { var p = id.split("-"); var d = new Date(+p[0], +p[1] - 1 + n, 1); return ym(d); }
  function variation(a, b) { if (!b) return null; return (a - b) / Math.abs(b) * 100; }
  function varHtml(v, invert) { if (v == null || !isFinite(v)) return '<span>sem comparação</span>'; var good = invert ? v <= 0 : v >= 0; return '<span class="' + (good ? "gs-up" : "gs-down") + '">' + (v >= 0 ? "▲ " : "▼ ") + NUM.format(Math.abs(v)) + "%</span> vs mês anterior"; }
  function ic(name) {
    var p = { ok: '<path d="M20 6 9 17l-5-5"/>', warn: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', crit: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', ext: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>', spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>' }[name] || "";
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  }
  function badge(kind, text) { var icon = { ok: "ok", warn: "warn", crit: "crit", info: "info", mut: "info" }[kind]; return '<span class="gs-badge ' + kind + '">' + ic(icon) + esc(text) + "</span>"; }

  function waitClaude(ms) {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function poll() {
        if (window.claude && typeof window.claude.use === "function") return res(window.claude);
        if (Date.now() - t0 > ms) return res(null);
        setTimeout(poll, 150);
      })();
    });
  }

  var TABS = [
    ["geral", "Visão geral"], ["destaques", "Banners da Home"], ["fin", "Financeiro"], ["pagar", "Contas a pagar"], ["receber", "Contas a receber"],
    ["inad", "Inadimplência"], ["estoque", "Estoque & produtos"], ["compras", "Compras & reposição"], ["margem", "Margem por produto"], ["pedidos", "Pedidos"], ["ranking", "Mais e menos vendidos"],
    ["calc", "Calculadora de margem"], ["analista", "Analista de resultados"]
  ];
  var CATS_PAGAR = ["Fornecedor de tintas", "Aluguel", "Folha de pagamento", "Impostos", "Energia e água", "Frete", "Marketing", "Manutenção", "Outros"];
  var CATS_RECEBER = ["Venda a prazo", "Cartão a receber", "Boleto", "Cheque", "Obra / empreiteira", "Outros"];

  function mount(root, api) {
    if (!document.getElementById("gs-css")) { var st = document.createElement("style"); st.id = "gs-css"; st.textContent = CSS; document.head.appendChild(st); }
    var store = api && api.store;
    var S = {
      tab: (location.hash || "").replace("#", "") || "geral",
      contas: [], meses: [], loaded: { contas: false, meses: false }, slow: false,
      fPagar: "abertas", fReceber: "abertas", rankBy: "qtd", estQ: "", cmpA: "", cmpB: "", editMes: null,
      ai: { busy: false, text: "", err: "" }, cv: {}, custos: {}, compras: [], cfgDoc: null, sel: {}, selInit: false, open: {}, mgQ: "", mgF: "todos", cpF: "repor", dq: [], dqEd: null
    };
    if (!TABS.some(function (t) { return t[0] === S.tab; })) S.tab = "geral";
    var db = null, sample = null, assets = null, pending = false;
    var box = document.createElement("div"); box.className = "gs"; root.innerHTML = ""; root.appendChild(box);
    var toastEl = document.createElement("div"); toastEl.className = "gs-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl);
    var tt;
    function toast(m) { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("on"); }, 2600); }
    function alive() { return document.body.contains(box); }

    function gate(title, text, spin) {
      box.innerHTML = '<div class="gs-gate">' + (spin ? '<div class="gs-spin" aria-hidden="true"></div>' : '<span class="gs-lock">' + ic("lock") + " Área restrita</span>") +
        "<h1 class=\"font-heading\">" + esc(title) + "</h1><p>" + esc(text) + "</p>" +
        (spin ? "" : '<a class="gs-btn" href="' + REL + '">Voltar para o site</a>') + "</div>";
    }

    window.addEventListener("hashchange", function () { var h = (location.hash || "").replace("#", ""); if (alive() && TABS.some(function (t) { return t[0] === h; }) && h !== S.tab) { S.tab = h; draw(true); } });
    gate("Verificando acesso…", "Confirmando que é o proprietário da loja.", true);

    (async function boot() {
      var cl = await waitClaude(12000);
      if (!alive()) return;
      if (!cl) return gate("Área exclusiva do proprietário", "Abra a plataforma pelo seu link no claude.ai, conectado com a sua conta, para acessar a gestão.");
      var user = await cl.use("user");
      var owner = false;
      try { owner = user ? !!(await user.isOwner()) : false; } catch (e) { owner = false; }
      if (!alive()) return;
      if (!owner) return gate("Área exclusiva do proprietário", "Esta parte da plataforma mostra dados financeiros da loja e só abre para a conta do proprietário.");
      db = await cl.use("db");
      try { sample = await cl.use("sample"); } catch (e) { sample = null; }
      try { assets = await cl.use("assets"); } catch (e) { assets = null; }
      if (!alive()) return;
      if (!db) return gate("Não foi possível abrir os dados", "O banco de dados da gestão não respondeu. Tente recarregar a página em instantes.");
      var timer = setTimeout(function () { S.slow = true; draw(); }, 10000);
      db.collection("contas").onSnapshot(function (snap) {
        if (!alive()) return;
        S.contas = snap.docs.map(function (d) { var o = Object.assign({}, d.data()); o.id = d.id; return o; });
        if (!snap.metadata || !snap.metadata.fromCache) { S.loaded.contas = true; }
        if (S.loaded.contas && S.loaded.meses) { clearTimeout(timer); S.slow = false; }
        draw();
      }, function () { S.loaded.contas = true; S.err = "Não foi possível ler as contas."; draw(); });
      db.collection("meses").onSnapshot(function (snap) {
        if (!alive()) return;
        S.meses = snap.docs.map(function (d) { var o = Object.assign({}, d.data()); o.id = d.id; return o; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
        if (!snap.metadata || !snap.metadata.fromCache) { S.loaded.meses = true; }
        if (S.loaded.contas && S.loaded.meses) { clearTimeout(timer); S.slow = false; }
        draw();
      }, function () { S.loaded.meses = true; S.err = "Não foi possível ler o financeiro."; draw(); });
      db.collection("custos").onSnapshot(function (snap) { if (!alive()) return; var m = {}; snap.docs.forEach(function (d) { m[d.id] = Object.assign({ id: d.id }, d.data()); }); S.custos = m; draw(); }, function () {});
      db.collection("compras").onSnapshot(function (snap) { if (!alive()) return; S.compras = snap.docs.map(function (d) { var o = Object.assign({}, d.data()); o.id = d.id; return o; }); draw(); }, function () {});
      db.collection("destaques").onSnapshot(function (snap) { if (!alive()) return; S.dqOn = true; try { var lcb = JSON.parse(localStorage.getItem("bt-banner-home") || "null"); if (lcb && lcb.ligado === false) S.dqOn = false; } catch (e) {} var hasCfg = false; S.dq = snap.docs.filter(function (d) { if (d.id === "cfg-home" || d.id === "__config") { if (!hasCfg || d.id === "cfg-home") { S.dqOn = d.data().ligado !== false; hasCfg = d.id === "cfg-home"; } return false; } return true; }).map(function (d) { var o = Object.assign({}, d.data()); o.id = d.id; return o; }).sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); }); if (S.ghState != null) S.dqOn = S.ghState; ghLoad(); draw(); }, function () {});
      db.doc("config/geral").onSnapshot(function (snap) { if (!alive()) return; S.cfgDoc = snap.exists ? snap.data() : null; draw(); }, function () {});
      if (store && store.subscribe) {
        var un = store.subscribe(function () { if (!alive()) { un(); return; } draw(); });
      }
      draw(true);
    })();

    /* ---------- data helpers ---------- */
    function products() { return (store && store.getState().products) || []; }
    function orders() { return (store && store.getState().orders) || []; }
    function vendas() { return orders().filter(function (o) { return o.type === "pedido" && o.status !== "Cancelado"; }); }
    function contaStatus(c) {
      if (c.pago) return { k: "ok", t: c.tipo === "pagar" ? "Paga" : "Recebida" };
      var d = daysBetween(today(), c.venc);
      if (d < 0) return { k: "crit", t: "Vencida há " + -d + (d === -1 ? " dia" : " dias"), late: -d };
      if (d === 0) return { k: "warn", t: "Vence hoje" };
      if (d <= 7) return { k: "warn", t: "Vence em " + d + (d === 1 ? " dia" : " dias") };
      return { k: "info", t: "A vencer" };
    }
    function abertas(tipo) { return S.contas.filter(function (c) { return c.tipo === tipo && !c.pago; }); }
    function sum(a, f) { return a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
    function mesCalc(m) {
      var fat = num(m.fat), cmv = num(m.cmv), desp = num(m.desp);
      var bruto = fat - cmv, liq = bruto - desp;
      return { id: m.id, fat: fat, cmv: cmv, desp: desp, bruto: bruto, liq: liq, margem: fat ? liq / fat * 100 : NaN, exemplo: !!m.exemplo };
    }
    function mesesCalc() { return S.meses.map(mesCalc); }
    function inad() { var t = today(); return S.contas.filter(function (c) { return c.tipo === "receber" && !c.pago && c.venc < t; }); }
    function stockRows() {
      var rows = [];
      products().forEach(function (p) { (p.variants || []).forEach(function (v) { rows.push({ p: p, v: v }); }); });
      return rows;
    }
    function ranking() {
      var map = {};
      products().forEach(function (p) { map[p.id] = { id: p.id, name: p.name, brand: p.brand, qtd: 0, fat: 0 }; });
      vendas().forEach(function (o) { (o.lines || []).forEach(function (l) { var r = map[l.productId] || (map[l.productId] = { id: l.productId, name: l.productName, brand: l.brand, qtd: 0, fat: 0 }); r.qtd += l.qty || 0; r.fat += (l.qty || 0) * (l.unitPrice || 0); }); });
      return Object.keys(map).map(function (k) { return map[k]; });
    }
    var hasExample = function () { return S.contas.some(function (c) { return c.exemplo; }) || S.meses.some(function (m) { return m.exemplo; }) || S.compras.some(function (c) { return c.exemplo; }) || Object.keys(S.custos).some(function (k) { return S.custos[k].exemplo; }); };
    function cfg() { var d = S.cfgDoc || {}; var g = function (k, def) { return d[k] != null && d[k] !== "" ? num(d[k]) : def; }; return { imp: g("imp", 6), cartao: g("cartao", 3.5), com: g("com", 0), alvo: g("alvo", 25), minimo: g("minimo", 5), cobertura: g("cobertura", 30) }; }
    function vkey(p, v) { return String(p.id) + "__" + String(v.id); }
    function findVar(k) { var a = k.split("__"), p = products().filter(function (x) { return x.id === a[0]; })[0]; var v = p && (p.variants || []).filter(function (x) { return String(x.id) === a[1]; })[0]; return p && v ? { p: p, v: v } : null; }
    function custoDe(p, v) { var c = S.custos[vkey(p, v)]; return c && c.custo != null && c.custo !== "" && num(c.custo) > 0 ? num(c.custo) : null; }
    function minimoDe(p, v) { var c = S.custos[vkey(p, v)]; return c && c.minimo != null && c.minimo !== "" ? Math.max(0, Math.round(num(c.minimo))) : cfg().minimo; }
    function vendas30(p, v) { var lim = addDays(today(), -30); return sum(vendas().filter(function (o) { return String(o.createdAt).slice(0, 10) >= lim; }), function (o) { return sum((o.lines || []).filter(function (l) { return l.productId === p.id && l.variantLabel === v.label; }), function (l) { return l.qty || 0; }); }); }
    function emPedido(p, v) { return sum(S.compras.filter(function (c) { return c.status !== "Recebido"; }), function (c) { return sum((c.itens || []).filter(function (l) { return l.pid === p.id && String(l.vid) === String(v.id); }), function (l) { return l.qtd || 0; }); }); }
    function repo(p, v) {
      var c = cfg(), est = v.stock || 0, min = minimoDe(p, v), v30 = vendas30(p, v), emp = emPedido(p, v), proj = est + emp;
      var porDia = v30 / 30, dias = porDia > 0 ? Math.floor(est / porDia) : 999;
      var alvo = min + Math.ceil(porDia * c.cobertura), sug = Math.max(0, alvo - proj);
      if (sug === 0 && proj <= min) sug = Math.max(1, min * 2 - proj);
      var sit = proj <= min ? "agora" : (porDia > 0 && (proj - min) / porDia < c.cobertura) ? "breve" : (emp > 0 && est <= min) ? "pedido" : "ok";
      if (emp > 0 && sit === "ok") sit = "pedido";
      return { est: est, min: min, v30: v30, emPed: emp, dias: dias, sug: sug, sit: sit };
    }
    function margemDe(p, v) {
      var c = cfg(), preco = num(v.price), custo = custoDe(p, v), tx = (c.imp + c.cartao + c.com) / 100;
      if (custo == null) return { preco: preco, custo: null, v30: vendas30(p, v) };
      var lucro = preco - custo - preco * tx, den = 1 - tx - c.alvo / 100;
      return { preco: preco, custo: custo, lucro: lucro, margem: preco ? lucro / preco * 100 : NaN, markup: custo ? preco / custo : NaN, sugerido: den > 0 ? custo / den : null, v30: vendas30(p, v) };
    }
    function precoRedondo(x) { return Math.max(0.9, Math.ceil(x) - 0.1); }
    function totalPC(p) { return sum(p.itens || [], function (l) { return (l.custo || 0) * (l.qtd || 0); }); }

    /* ---------- render ---------- */
    function draw(force) {
      if (!db || !alive()) return;
      var a = document.activeElement;
      if (!force && a && box.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) { pending = true; return; }
      pending = false;
      var y = window.scrollY;
      var loading = !(S.loaded.contas && S.loaded.meses);
      var body;
      try { body = loading && !S.slow ? '<div class="gs-card gs-empty"><div class="gs-spin" aria-hidden="true"></div><p>Carregando dados da gestão…</p></div>' : VIEWS[S.tab](); }
      catch (e) { body = '<div class="gs-card gs-empty">Algo deu errado ao montar esta aba.</div>'; if (window.console) console.error(e); }
      box.innerHTML =
        '<div class="gs-top"><div><h1 class="font-heading">Gestão &amp; Financeiro</h1><p>Números da loja em um só lugar: caixa, contas, estoque, pedidos e resultados.</p></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' + (hasExample() ? badge("warn", "Usando dados de exemplo") : "") + '<span class="gs-lock">' + ic("lock") + " Só você tem acesso</span></div></div>" +
        (S.slow ? '<div class="gs-banner"><p>Os dados ainda não chegaram. O que aparece pode estar desatualizado.</p></div>' : "") +
        (S.err ? '<div class="gs-banner"><p>' + esc(S.err) + "</p></div>" : "") +
        '<div class="gs-tabs" role="tablist" aria-label="Seções da gestão">' + TABS.map(function (t) { return '<button class="gs-tab" role="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>" +
        '<div role="tabpanel">' + body + "</div>";
      window.scrollTo(0, y);
      bindChart();
      if (S.tab === "calc") calc();
      if (S.tab === "destaques") dqPreview();
    }
    box.addEventListener("focusout", function () { setTimeout(function () { if (pending) { var a = document.activeElement; if (!(a && box.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) draw(); } }, 0); });

    function exampleBanner() {
      if (S.contas.length || S.meses.length || S.compras.length || Object.keys(S.custos).length) return "";
      return '<div class="gs-banner"><p><b>Tudo pronto para começar.</b> Cadastre os meses no Financeiro e as contas a pagar e a receber. Se quiser ver como fica antes, carregue dados de exemplo e apague depois com um clique.</p><button class="gs-btn" data-act="seed">Carregar dados de exemplo</button></div>';
    }

    /* ---------- chart ---------- */
    var chartData = [];
    function barChart(list) {
      chartData = list;
      if (!list.length) return '<div class="gs-empty">Cadastre pelo menos um mês no Financeiro para ver o gráfico.</div>';
      var W = 760, H = 280, L = 56, R = 12, T = 12, B = 30;
      var maxV = Math.max.apply(null, list.map(function (m) { return Math.max(m.fat, m.cmv + m.desp); }).concat([1]));
      var minV = Math.min(0, Math.min.apply(null, list.map(function (m) { return m.liq; })));
      var step = niceStep((maxV - minV) / 4); var top = Math.ceil(maxV / step) * step; var bot = Math.floor(minV / step) * step;
      function Y(v) { return T + (top - v) / (top - bot) * (H - T - B); }
      var n = list.length, gw = (W - L - R) / n, bw = Math.max(4, Math.min(22, (gw - 10) / 2));
      var g = "";
      for (var v = bot; v <= top + 1e-6; v += step) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? "#b8bec8" : "#eceef1") + '" stroke-width="1"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + esc(axisK(v)) + "</text>";
      var bars = "", pts = [], hits = "", labels = "";
      list.forEach(function (m, i) {
        var cx = L + gw * i + gw / 2;
        var x1 = cx - bw - 1, x2 = cx + 1;
        var tot = m.cmv + m.desp;
        bars += roundBar(x1, Y(m.fat), bw, Y(0) - Y(m.fat), "var(--fat)") + roundBar(x2, Y(tot), bw, Y(0) - Y(tot), "var(--desp)");
        pts.push([cx, Y(m.liq)]);
        if (n <= 12 || i % 2 === 0) labels += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(monthLabel(m.id)) + "</text>";
        hits += '<rect data-i="' + i + '" x="' + (L + gw * i) + '" y="' + T + '" width="' + gw + '" height="' + (H - T - B) + '" fill="transparent"/>';
      });
      var line = '<polyline points="' + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '" fill="none" stroke="#14161b" stroke-width="2" stroke-linejoin="round"/>' +
        pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="#14161b" stroke="#fff" stroke-width="2"/>'; }).join("");
      var desc = list.map(function (m) { return monthLabel(m.id, true) + ": faturamento " + money(m.fat) + ", despesas " + money(m.cmv + m.desp) + ", lucro " + money(m.liq); }).join("; ");
      return '<div class="gs-legend" style="margin-bottom:10px"><span><i style="background:var(--fat)"></i>Faturamento</span><span><i style="background:var(--desp)"></i>Custos + despesas</span><span><i class="ln" style="background:#14161b"></i>Lucro líquido</span></div>' +
        '<div class="gs-chart"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Gráfico mensal. ' + esc(desc) + '"><g>' + g + "</g>" + bars + line + labels + '<g class="gs-hits">' + hits + "</g></svg>" +
        '<div class="gs-tip" aria-hidden="true"></div></div>';
    }
    function roundBar(x, y, w, h, fill) {
      if (h <= 0) return "";
      var r = Math.min(4, h, w / 2);
      return '<path d="M' + x + "," + (y + h) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y + "H" + (x + w - r) + "Q" + (x + w) + "," + y + " " + (x + w) + "," + (y + r) + "V" + (y + h) + 'Z" fill="' + fill + '"/>';
    }
    function niceStep(raw) { var p = Math.pow(10, Math.floor(Math.log10(raw || 1))); var f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
    function axisK(v) { return v === 0 ? "0" : Math.abs(v) >= 1000 ? NUM.format(v / 1000) + " mil" : NUM.format(v); }
    function bindChart() {
      var svg = box.querySelector(".gs-chart svg"); if (!svg) return;
      var tip = box.querySelector(".gs-tip"), wrap = box.querySelector(".gs-chart");
      svg.addEventListener("mousemove", function (e) {
        var r = e.target.closest && e.target.closest("rect[data-i]"); if (!r) { tip.classList.remove("on"); return; }
        var m = chartData[+r.getAttribute("data-i")]; if (!m) return;
        tip.innerHTML = "<b>" + esc(monthLabel(m.id, true)) + '</b><br><i style="background:#6f9cf0"></i>Faturamento: ' + esc(money(m.fat)) + '<br><i style="background:#E5891A"></i>Custos + despesas: ' + esc(money(m.cmv + m.desp)) + '<br><i style="background:#fff"></i>Lucro líquido: ' + esc(money(m.liq)) + " (" + esc(pct(m.margem)) + ")";
        var wr = wrap.getBoundingClientRect(); var x = e.clientX - wr.left + 14, yy = e.clientY - wr.top - 10;
        if (x + 200 > wr.width) x = e.clientX - wr.left - 210;
        tip.style.left = x + "px"; tip.style.top = Math.max(0, yy - 60) + "px"; tip.classList.add("on");
      });
      svg.addEventListener("mouseleave", function () { tip.classList.remove("on"); });
    }

    /* ---------- views ---------- */
    var VIEWS = {};

    VIEWS.geral = function () {
      var ms = mesesCalc(); var cur = ym(new Date());
      var last = ms.filter(function (m) { return m.id <= cur; }); var m0 = last[last.length - 1], m1 = last[last.length - 2];
      var rec = abertas("receber"), pag = abertas("pagar"), t = today(), lim = addDays(t, 30);
      var pag30 = pag.filter(function (c) { return c.venc <= lim; });
      var ina = inad();
      var rows = stockRows(), low = rows.filter(function (r) { return repo(r.p, r.v).sit === "agora"; });
      var ped = orders(), novos = ped.filter(function (o) { return o.status === "Novo"; }).length;
      var k = "";
      k += kpi(m0 ? "Faturamento · " + monthLabel(m0.id, true) + (m0.id === cur ? " (parcial)" : "") : "Faturamento do mês", m0 ? money(m0.fat) : "—", m0 && m1 ? varHtml(variation(m0.fat, m1.fat)) : "Cadastre no Financeiro", true);
      k += kpi("Lucro líquido", m0 ? money(m0.liq) : "—", m0 ? "Margem de " + pct(m0.margem) : "—");
      k += kpi("A receber (em aberto)", money(sum(rec, function (c) { return num(c.valor); })), rec.length + (rec.length === 1 ? " título" : " títulos"));
      k += kpi("A pagar nos próximos 30 dias", money(sum(pag30, function (c) { return num(c.valor); })), pag30.length + (pag30.length === 1 ? " conta" : " contas"));
      k += kpi("Inadimplência", money(sum(ina, function (c) { return num(c.valor); })), ina.length ? '<span class="gs-down">' + ina.length + " título(s) vencido(s)</span>" : '<span class="gs-up">Nenhum atraso</span>');
      k += kpi("Estoque (valor de venda)", money(sum(rows, function (r) { return (r.v.stock || 0) * (r.v.price || 0); })), sum(rows, function (r) { return r.v.stock || 0; }) + " unidades");
      k += kpi("Precisa repor agora", String(low.length), low.length ? '<span class="gs-down">veja Compras &amp; reposição</span>' : '<span class="gs-up">Estoque em dia</span>');
      k += kpi("Pedidos novos", String(novos), ped.length + " pedidos e orçamentos no total");
      var ins = insights().slice(0, 4);
      return exampleBanner() + '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Comparação dos meses</h2><p>Faturamento, custos e lucro dos últimos 12 meses. Passe o mouse para ver os valores.</p></div><button class="gs-btn ghost sm" data-tab="fin">Ver tabela</button></div>' + barChart(ms.slice(-12)) + "</div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">O que merece sua atenção</h2><button class="gs-btn ghost sm" data-tab="analista">Ver análise completa</button></div>' + insHtml(ins) + "</div>";
    };
    function kpi(label, value, sub, dark) { return '<div class="gs-card gs-kpi' + (dark ? " dark" : "") + '"><small>' + esc(label) + "</small><b>" + esc(value) + "</b><span>" + sub + "</span></div>"; }

    VIEWS.fin = function () {
      var ms = mesesCalc(); var e = S.editMes ? S.meses.filter(function (m) { return m.id === S.editMes; })[0] : null;
      var form = '<form class="gs-form" data-form="mes">' +
        '<label class="gs-f">Mês<input type="month" name="id" required value="' + esc(e ? e.id : ym(new Date())) + '"></label>' +
        '<label class="gs-f">Faturamento (R$)<input name="fat" inputmode="decimal" required placeholder="0,00" value="' + esc(e ? String(e.fat).replace(".", ",") : "") + '"></label>' +
        '<label class="gs-f">Custo das mercadorias (R$)<input name="cmv" inputmode="decimal" placeholder="0,00" value="' + esc(e ? String(e.cmv).replace(".", ",") : "") + '"></label>' +
        '<label class="gs-f">Despesas da loja (R$)<input name="desp" inputmode="decimal" placeholder="aluguel, folha, energia…" value="' + esc(e ? String(e.desp).replace(".", ",") : "") + '"></label>' +
        '<div style="display:flex;gap:8px"><button class="gs-btn" type="submit">' + (e ? "Salvar alterações" : "Salvar mês") + "</button>" + (e ? '<button class="gs-btn ghost" type="button" data-act="cancelMes">Cancelar</button>' : "") + "</div></form>";
      var rows = ms.slice().reverse().map(function (m) {
        var prev = ms.filter(function (x) { return x.id === shiftMonth(m.id, -1); })[0];
        var v = prev ? variation(m.fat, prev.fat) : null;
        return "<tr><td><b>" + esc(monthLabel(m.id, true)) + "</b>" + (m.exemplo ? ' <span class="gs-badge mut">exemplo</span>' : "") + '</td><td class="r">' + money(m.fat) + '</td><td class="r">' + money(m.cmv) + '</td><td class="r">' + money(m.bruto) + '</td><td class="r">' + money(m.desp) + '</td><td class="r"><b>' + money(m.liq) + '</b></td><td class="r">' + pct(m.margem) + '</td><td class="r">' + (v == null ? "—" : '<span class="' + (v >= 0 ? "gs-up" : "gs-down") + '">' + (v >= 0 ? "▲ " : "▼ ") + NUM.format(Math.abs(v)) + "%</span>") +
          '</td><td class="act"><button class="gs-btn ghost sm" data-act="editMes" data-id="' + esc(m.id) + '">Editar</button> <button class="gs-btn danger sm" data-act="delMes" data-id="' + esc(m.id) + '" aria-label="Excluir ' + esc(monthLabel(m.id, true)) + '">Excluir</button></td></tr>';
      }).join("");
      var ids = ms.map(function (m) { return m.id; });
      var A = S.cmpA && ids.indexOf(S.cmpA) >= 0 ? S.cmpA : ids[ids.length - 1], B = S.cmpB && ids.indexOf(S.cmpB) >= 0 ? S.cmpB : ids[ids.length - 2] || ids[0];
      var cmp = "";
      if (ids.length >= 2) {
        var a = ms.filter(function (m) { return m.id === A; })[0], b = ms.filter(function (m) { return m.id === B; })[0];
        var opt = function (sel) { return ids.slice().reverse().map(function (id) { return '<option value="' + esc(id) + '"' + (id === sel ? " selected" : "") + ">" + esc(monthLabel(id, true)) + "</option>"; }).join(""); };
        var line = function (lab, ka, inv) { var d = a[ka] - b[ka], v = variation(a[ka], b[ka]); var good = inv ? d <= 0 : d >= 0; return "<tr><td>" + lab + '</td><td class="r">' + money(b[ka]) + '</td><td class="r">' + money(a[ka]) + '</td><td class="r"><span class="' + (good ? "gs-up" : "gs-down") + '">' + (d >= 0 ? "+" : "−") + money(Math.abs(d)).replace("-", "") + (v == null ? "" : " (" + (v >= 0 ? "+" : "") + NUM.format(v) + "%)") + "</span></td></tr>"; };
        cmp = '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Comparar dois meses</h2><p>Escolha os meses e veja a diferença em cada linha.</p></div></div>' +
          '<div class="gs-form" style="margin-bottom:14px"><label class="gs-f">Mês base<select data-cmp="B">' + opt(B) + '</select></label><label class="gs-f">Comparar com<select data-cmp="A">' + opt(A) + "</select></label></div>" +
          '<div class="gs-tw"><table class="gs-t"><thead><tr><th></th><th class="r">' + esc(monthLabel(B, true)) + '</th><th class="r">' + esc(monthLabel(A, true)) + '</th><th class="r">Diferença</th></tr></thead><tbody>' +
          line("Faturamento", "fat") + line("Custo das mercadorias", "cmv", true) + line("Lucro bruto", "bruto") + line("Despesas", "desp", true) + line("Lucro líquido", "liq") + "</tbody></table></div></div>";
      }
      return exampleBanner() + '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">' + (e ? "Editar " + esc(monthLabel(e.id, true)) : "Lançar resultado do mês") + "</h2><p>Lucro bruto = faturamento − custo das mercadorias. Lucro líquido = lucro bruto − despesas.</p></div></div>" + form + "</div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">Gráfico dos meses</h2></div>' + barChart(ms.slice(-12)) + "</div>" + cmp +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">Resultado mês a mês</h2>' + (hasExample() ? '<button class="gs-btn danger sm" data-act="unseed">Apagar dados de exemplo</button>' : "") + "</div>" +
        (rows ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Mês</th><th class="r">Faturamento</th><th class="r">Custo merc.</th><th class="r">Lucro bruto</th><th class="r">Despesas</th><th class="r">Lucro líquido</th><th class="r">Margem</th><th class="r">Var. fat.</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<div class="gs-empty">Nenhum mês lançado ainda.</div>') + "</div>";
    };

    function contasView(tipo) {
      var isP = tipo === "pagar", f = isP ? S.fPagar : S.fReceber, t = today();
      var all = S.contas.filter(function (c) { return c.tipo === tipo; });
      var ab = all.filter(function (c) { return !c.pago; }), venc = ab.filter(function (c) { return c.venc < t; }), sem = ab.filter(function (c) { return c.venc >= t && c.venc <= addDays(t, 7); });
      var mesAtual = ym(new Date()), quit = all.filter(function (c) { return c.pago && String(c.pagoEm || "").slice(0, 7) === mesAtual; });
      var list = all.filter(function (c) { return f === "todas" ? true : f === "pagas" ? c.pago : f === "vencidas" ? !c.pago && c.venc < t : !c.pago; })
        .sort(function (a, b) { return f === "pagas" ? String(b.pagoEm || "").localeCompare(String(a.pagoEm || "")) : a.venc.localeCompare(b.venc); });
      var cats = isP ? CATS_PAGAR : CATS_RECEBER;
      var k = kpi("Em aberto", money(sum(ab, function (c) { return num(c.valor); })), ab.length + " conta(s)", true) +
        kpi("Vencidas", money(sum(venc, function (c) { return num(c.valor); })), venc.length ? '<span class="gs-down">' + venc.length + " em atraso</span>" : '<span class="gs-up">Nada vencido</span>') +
        kpi("Vencem em 7 dias", money(sum(sem, function (c) { return num(c.valor); })), sem.length + " conta(s)") +
        kpi(isP ? "Pagas neste mês" : "Recebidas neste mês", money(sum(quit, function (c) { return num(c.valor); })), quit.length + " conta(s)");
      var form = '<form class="gs-form" data-form="conta" data-tipo="' + tipo + '">' +
        '<label class="gs-f">Descrição<input name="desc" required placeholder="' + (isP ? "Ex.: Nota Suvinil 0458" : "Ex.: Venda a prazo – obra Jardim Sumaré") + '"></label>' +
        '<label class="gs-f">' + (isP ? "Fornecedor / favorecido" : "Cliente") + '<input name="pessoa" required></label>' +
        (isP ? "" : '<label class="gs-f">WhatsApp do cliente<input name="tel" inputmode="tel" placeholder="(16) 99999-0000"></label>') +
        '<label class="gs-f">Categoria<select name="cat">' + cats.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + "</select></label>" +
        '<label class="gs-f">Valor (R$)<input name="valor" inputmode="decimal" required placeholder="0,00"></label>' +
        '<label class="gs-f">Vencimento<input type="date" name="venc" required value="' + t + '"></label>' +
        '<label class="gs-f">Parcelas<select name="parc">' + [1, 2, 3, 4, 5, 6, 10, 12].map(function (n) { return '<option value="' + n + '">' + (n === 1 ? "À vista / única" : n + "x mensais") + "</option>"; }).join("") + "</select></label>" +
        '<button class="gs-btn" type="submit">Adicionar</button></form>';
      var pills = [["abertas", "Em aberto"], ["vencidas", "Vencidas"], ["pagas", isP ? "Pagas" : "Recebidas"], ["todas", "Todas"]].map(function (p) { return '<button class="gs-pill" data-filter="' + tipo + ":" + p[0] + '" aria-pressed="' + (f === p[0]) + '">' + p[1] + "</button>"; }).join("");
      var rows = list.map(function (c) {
        var s = contaStatus(c);
        return "<tr><td>" + fmtDate(c.venc) + "</td><td><b>" + esc(c.desc) + "</b>" + (c.exemplo ? ' <span class="gs-badge mut">exemplo</span>' : "") + '<br><span style="color:var(--muted);font-size:12.5px">' + esc(c.pessoa) + " · " + esc(c.cat) + "</span></td>" +
          '<td class="r"><b>' + money(c.valor) + "</b></td><td>" + badge(s.k, s.t) + '</td><td class="act">' +
          (c.pago ? '<button class="gs-btn ghost sm" data-act="reabrir" data-id="' + esc(c.id) + '">Reabrir</button>' : '<button class="gs-btn sm" data-act="quitar" data-id="' + esc(c.id) + '">' + (isP ? "Marcar paga" : "Marcar recebida") + "</button>") +
          ' <button class="gs-btn danger sm" data-act="delConta" data-id="' + esc(c.id) + '" aria-label="Excluir ' + esc(c.desc) + '">Excluir</button></td></tr>';
      }).join("");
      return exampleBanner() + '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">Nova conta ' + (isP ? "a pagar" : "a receber") + "</h2></div>" + form + "</div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">' + (isP ? "Contas a pagar" : "Contas a receber") + '</h2><div class="gs-pills">' + pills + "</div></div>" +
        (rows ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Vencimento</th><th>Descrição</th><th class="r">Valor</th><th>Situação</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<div class="gs-empty">Nenhuma conta neste filtro.</div>') + "</div>";
    }

    /* ---------- destaques da semana (vitrine pública) ---------- */
    var DQ_TIPOS = [["produto", "Destaque de produto"], ["promocao", "Promoção"], ["lancamento", "Lançamento"], ["aviso", "Aviso da loja"]];
    var DQ_LINK = [["produto", "Página do produto"], ["loja", "Loja (todos os produtos)"], ["catalogo", "Catálogo de cores"], ["whats", "WhatsApp da loja"], ["url", "Outro link (https://)"]];
    var DQ_CORES = ["#183579", "#0e204c", "#1F4E5F", "#7A1F2B", "#1D6B45", "#C2410C", "#F7941D", "#14161B"];
    function dqNew() { return { tipo: "promocao", titulo: "", texto: "", selo: "", pid: "", vid: "", precoDe: "", precoPor: "", precoObs: "", cta: "", linkTipo: "loja", linkValor: "", cor: "#183579", layout: "cor", imagem: null, inicio: today(), fim: addDays(today(), 7), ativo: true }; }
    function dqImgUrl(im) { var u = im && im.url ? String(im.url) : im && im.id ? "/_blob/" + im.id : ""; return /^(\/_blob\/|https:\/\/|data:image\/)/.test(u) ? u : ""; }
    function shrink(file) {
      return new Promise(function (res) {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
        var url = URL.createObjectURL(file), im = new Image();
        im.onload = function () {
          var k = Math.min(1, 1920 / im.width); if (k >= 1 && file.size < 900000) { URL.revokeObjectURL(url); return res(file); }
          var c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
          c.toBlob(function (b) { res(b || file); }, "image/jpeg", 0.86);
        };
        im.onerror = function () { URL.revokeObjectURL(url); res(file); };
        im.src = url;
      });
    }
    box.addEventListener("change", async function (e) {
      if (!e.target.hasAttribute || !e.target.hasAttribute("data-dqfile")) return;
      var file = e.target.files && e.target.files[0]; if (!file || !S.dqEd || !assets) return;
      if (!/^image\//.test(file.type)) { toast("Escolha um arquivo de imagem."); return; }
      S.dqUp = true; draw(true);
      try { var blob = await shrink(file); var r = await assets.upload(blob); if (S.dqEd) { S.dqEd.imagem = { id: r.id, url: r.url }; S.dqEd.layout = "foto"; } toast("Imagem enviada"); }
      catch (x) { toast(x && x.message ? "Não foi possível enviar: " + x.message : "Não foi possível enviar a imagem."); }
      S.dqUp = false; draw(true);
    });
    function dqProd(pid) { return products().filter(function (p) { return p.id === pid; })[0] || null; }
    function dqDoc(f) {
      var p = dqProd(f.pid), v = p && (p.variants || []).filter(function (x) { return String(x.id) === String(f.vid); })[0];
      var foto = p && window.BarradoDestaque && window.BarradoDestaque.fotos[p.name];
      return {
        tipo: f.tipo, titulo: String(f.titulo || "").trim().slice(0, 80), texto: String(f.texto || "").trim().slice(0, 220), selo: String(f.selo || "").trim().slice(0, 24),
        produto: p ? { id: p.id, slug: p.slug || "", name: p.name, brand: p.brand || "", foto: foto || "", variante: v ? v.label : "" } : null,
        precoDe: f.precoDe === "" ? "" : num(f.precoDe), precoPor: f.precoPor === "" ? "" : num(f.precoPor), precoObs: String(f.precoObs || "").trim().slice(0, 40),
        cta: String(f.cta || "").trim().slice(0, 32), link: { tipo: f.linkTipo, valor: String(f.linkValor || "").trim().slice(0, 300) },
        cor: /^#[0-9a-fA-F]{6}$/.test(f.cor) ? f.cor : "#183579", layout: f.layout === "foto" && f.imagem ? "foto" : "cor", imagem: f.imagem && f.imagem.id ? { id: String(f.imagem.id), url: String(f.imagem.url || "") } : null, inicio: f.inicio || "", fim: f.fim || "", ativo: !!f.ativo
      };
    }
    function dqStatus(d) { var t = today(); if (d.ativo === false) return ["mut", "Pausado"]; if (d.inicio && d.inicio > t) return ["info", "Agendado para " + fmtDate(d.inicio)]; if (d.fim && d.fim < t) return ["warn", "Encerrado em " + fmtDate(d.fim)]; return ["ok", "No ar"]; }
    var GH_ON = /\.github\.io$/.test(location.hostname), GH_API = "https://api.github.com/repos/barradotrezetintas/barradotrezetintas.github.io/contents/destaque/estado.json";
    function ghTok() { try { return localStorage.getItem("bt-gh-token") || ""; } catch (e) { return ""; } }
    function ghLoad() {
      if (!GH_ON || S.ghLoaded) return; S.ghLoaded = true;
      fetch(REL + "destaque/estado.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { S.ghState = j.ligado !== false; S.dqOn = S.ghState; if (S.tab === "destaques") draw(true); } }).catch(function () {});
    }
    async function ghSync(on) {
      var tk = ghTok(); if (!tk) { S.ghNeed = true; return "token"; }
      var h = { Authorization: "Bearer " + tk, Accept: "application/vnd.github+json" }, sha = null;
      var g = await fetch(GH_API + "?ref=main&t=" + Date.now(), { headers: h, cache: "no-store" });
      if (g.status === 401 || g.status === 403) { S.ghNeed = true; return "auth"; }
      if (g.ok) sha = (await g.json()).sha;
      var body = { message: (on ? "Liga" : "Desliga") + " o banner da página inicial (pelo painel)", content: btoa(JSON.stringify({ ligado: on }) + "\n"), branch: "main" };
      if (sha) body.sha = sha;
      var p = await fetch(GH_API, { method: "PUT", headers: h, body: JSON.stringify(body) });
      if (p.status === 401 || p.status === 403 || p.status === 404) { S.ghNeed = true; return "auth"; }
      return p.ok ? "ok" : "erro";
    }
    VIEWS.destaques = function () {
      var f = S.dqEd, list = S.dq;
      var live = list.filter(function (d) { return dqStatus(d)[1] === "No ar"; }).length;
      var rows = list.map(function (d, i) {
        var st = dqStatus(d);
        return '<div class="gs-dqi"><span class="gs-dqsw" style="background:' + esc(d.cor || "#183579") + '"></span><div style="min-width:0;flex:1"><b>' + esc(d.titulo || (d.produto && d.produto.name) || "Sem título") + '</b><br><span style="color:var(--muted);font-size:12.5px">' + esc((DQ_TIPOS.filter(function (t) { return t[0] === d.tipo; })[0] || ["", ""])[1]) + (d.produto ? " · " + esc(d.produto.name) : "") + (d.fim ? " · até " + fmtDate(d.fim) : "") + "</span></div>" + badge(st[0], st[1]) +
          '<div class="act" style="display:flex;gap:6px;flex-wrap:wrap"><button class="gs-ib" data-dq="up" data-id="' + esc(d.id) + '" aria-label="Subir ' + esc(d.titulo) + '"' + (i ? "" : " disabled") + '>↑</button><button class="gs-ib" data-dq="down" data-id="' + esc(d.id) + '" aria-label="Descer ' + esc(d.titulo) + '"' + (i < list.length - 1 ? "" : " disabled") + '>↓</button>' +
          '<button class="gs-btn ghost sm" data-dq="toggle" data-id="' + esc(d.id) + '">' + (d.ativo === false ? "Ativar" : "Pausar") + '</button><button class="gs-btn ghost sm" data-dq="edit" data-id="' + esc(d.id) + '">Editar</button><button class="gs-btn danger sm" data-dq="del" data-id="' + esc(d.id) + '">Excluir</button></div></div>';
      }).join("");
      var head = '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Banners da Home</h2><p>O banner animado da página inicial. Troque imagem, textos, preço e botão. Com mais de um no ar, eles passam sozinhos um depois do outro.</p></div>' +
        (f ? "" : '<button class="gs-btn" data-dq="new">+ Novo banner</button>') + "</div>" +
        '<div class="gs-dqmaster" style="margin-bottom:12px;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:16px;background:' + (S.dqOn === false ? "#FFF4F2" : "#F1F8F3") + '"><span style="flex:1;min-width:200px"><b>Banner na página inicial: ' + (S.dqOn === false ? "Desligado" : "Ligado") + '</b><br><span style="color:var(--muted);font-size:12.5px">' + (S.dqOn === false ? "Nenhum banner aparece no site, nem o padrão." : "Os banners no ar aparecem na página inicial (ou o padrão “Semana da Fachada”, se não houver nenhum).") + '</span></span><button type="button" class="gs-btn' + (S.dqOn === false ? "" : " ghost") + '" data-dq="master" role="switch" aria-checked="' + (S.dqOn === false ? "false" : "true") + '">' + (S.dqOn === false ? "Ligar banner" : "Desligar banner") + '</button>' +
        (GH_ON && (S.ghNeed || !ghTok()) ? '<div style="flex-basis:100%;border-top:1px solid var(--line);padding-top:12px"><b>Ligar o painel ao site oficial (só uma vez)</b><ol style="list-style:decimal;margin:6px 0 10px 20px;font-size:13px;color:var(--muted);line-height:1.6"><li>Abra <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener" style="color:#183579;text-decoration:underline;font-weight:600">esta página do GitHub ↗</a> (entre na sua conta).</li><li>Em <i>Resource owner</i> escolha <b>barradotrezetintas</b>; em <i>Repository access</i>, <b>Only select repositories</b> → <b>barradotrezetintas.github.io</b>.</li><li>Em <i>Permissions</i> → <i>Contents</i>, escolha <b>Read and write</b>. Clique em <b>Generate token</b> e copie o código.</li><li>Cole aqui e clique em Conectar.</li></ol><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="password" data-gh="tk" autocomplete="off" placeholder="Cole o código (github_pat_...)" style="flex:1;min-width:220px;padding:10px 12px;border:1px solid var(--line);border-radius:12px"><button type="button" class="gs-btn" data-dq="ghsave">Conectar</button></div><p style="font-size:12px;color:var(--muted);margin:8px 0 0">O código fica guardado só neste navegador e só serve para atualizar este site.</p></div>' : (GH_ON ? '<span style="flex-basis:100%;font-size:12px;color:var(--muted)">✓ Ligado ao site oficial: a mudança aparece no site em cerca de 1 minuto.</span>' : '')) +
        '</div>' +
        (rows ? '<div class="gs-dql">' + rows + "</div>" : '<div class="gs-empty">Nenhum banner publicado ainda. ' + (S.dqOn === false ? "O banner está desligado: nada aparece na página inicial." : "O site mostra o banner padrão (“Semana da Fachada”) até você criar o primeiro.") + '</div>') +
        '<p class="gs-note">' + live + " no ar agora. Destaques com data de fim saem do site sozinhos no dia seguinte.</p></div>";
      if (!f) return head;
      var prods = products().slice().sort(function (a, b) { return (a.brand + a.name).localeCompare(b.brand + b.name); });
      var p = dqProd(f.pid);
      var opt = function (arr, cur) { return arr.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); };
      var form = '<form class="gs-dqf" data-form="dq" novalidate>' +
        '<div class="gs-form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">' +
        '<label class="gs-f">Tipo<select data-dqf="tipo">' + opt(DQ_TIPOS, f.tipo) + "</select></label>" +
        '<label class="gs-f">Produto (opcional)<select data-dqf="pid"><option value="">Sem produto</option>' + prods.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === f.pid ? " selected" : "") + ">" + esc(x.brand + " · " + x.name) + "</option>"; }).join("") + "</select></label>" +
        (p ? '<label class="gs-f">Embalagem<select data-dqf="vid">' + opt((p.variants || []).map(function (v) { return [v.id, v.label + " · " + money(v.price)]; }), f.vid) + "</select></label>" : "") +
        '<label class="gs-f" style="grid-column:1/-1">Título<input data-dqf="titulo" maxlength="80" value="' + esc(f.titulo) + '" placeholder="Ex.: Semana da Fachada"></label>' +
        '<label class="gs-f" style="grid-column:1/-1">Texto<textarea data-dqf="texto" maxlength="220" rows="2" placeholder="Ex.: Linha Fachada Protegida com condição especial e cor na hora.">' + esc(f.texto) + "</textarea></label>" +
        '<label class="gs-f">Preço “de” (R$)<input data-dqf="precoDe" inputmode="decimal" value="' + esc(f.precoDe) + '" placeholder="opcional"></label>' +
        '<label class="gs-f">Preço “por” (R$)<input data-dqf="precoPor" inputmode="decimal" value="' + esc(f.precoPor) + '" placeholder="opcional"></label>' +
        '<label class="gs-f">Observação do preço<input data-dqf="precoObs" maxlength="40" value="' + esc(f.precoObs) + '" placeholder="Ex.: ou 3x sem juros"></label>' +
        '<label class="gs-f">Selo<input data-dqf="selo" maxlength="24" value="' + esc(f.selo) + '" placeholder="Ex.: Oferta · vazio = % automático"></label>' +
        '<label class="gs-f">Botão leva para<select data-dqf="linkTipo">' + opt(DQ_LINK, f.linkTipo) + "</select></label>" +
        (f.linkTipo === "url" ? '<label class="gs-f">Endereço<input data-dqf="linkValor" value="' + esc(f.linkValor) + '" placeholder="https://"></label>' : f.linkTipo === "whats" ? '<label class="gs-f">Mensagem pronta<input data-dqf="linkValor" value="' + esc(f.linkValor) + '" placeholder="Olá! Quero a promoção…"></label>' : "") +
        '<label class="gs-f">Texto do botão<input data-dqf="cta" maxlength="32" value="' + esc(f.cta) + '" placeholder="Ex.: Aproveitar"></label>' +
        '<label class="gs-f">Começa em<input type="date" data-dqf="inicio" value="' + esc(f.inicio) + '"></label>' +
        '<label class="gs-f">Termina em<input type="date" data-dqf="fim" value="' + esc(f.fim) + '"></label>' +
        "</div>" +
        '<div class="gs-dqimg"><div><p class="gs-dqlab">Imagem do banner</p>' + (f.imagem ? '<div class="gs-dqth"><img src="' + esc(dqImgUrl(f.imagem)) + '" alt="Imagem escolhida"><button class="gs-btn danger sm" type="button" data-dq="rmimg">Remover imagem</button></div>' :
          (assets ? '<label class="gs-btn ghost" style="cursor:pointer">' + (S.dqUp ? "Enviando…" : "Enviar imagem") + '<input type="file" accept="image/*" data-dqfile class="gs-sr"' + (S.dqUp ? " disabled" : "") + '></label><p class="gs-note" style="margin:6px 0 0">Foto da loja, de uma obra ou arte da promoção. JPG ou PNG, de preferência deitada.</p>' : '<p class="gs-note" style="margin:0">Envio de imagens indisponível nesta visualização.</p>')) + '</div>' +
          (f.imagem ? '<label class="gs-f" style="min-width:220px">Estilo<select data-dqf="layout">' + opt([["foto", "Imagem ocupando o banner todo"], ["cor", "Cor de fundo com a imagem suave"]], f.layout) + '</select></label>' : '') + '</div>' +
        '<fieldset class="gs-dqc"><legend>' + (f.imagem && f.layout === "foto" ? "Cor da sombra sobre a imagem" : "Cor do fundo") + '</legend>' + DQ_CORES.map(function (c) { return '<label><input type="radio" name="dqcor" data-dqf="cor" value="' + c + '"' + (f.cor === c ? " checked" : "") + '><span style="background:' + c + '"></span><i class="gs-sr">' + c + "</i></label>"; }).join("") + "</fieldset>" +
        '<label class="gs-dqa"><input type="checkbox" data-dqf="ativo"' + (f.ativo ? " checked" : "") + "> Publicar no site</label>" +
        '<p class="gs-note" style="margin:14px 0 6px">Prévia</p><div data-dqprev></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="gs-btn" type="submit">' + (f.id ? "Salvar alterações" : "Publicar banner") + '</button><button class="gs-btn ghost" type="button" data-dq="cancel">Cancelar</button></div></form>';
      return '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">' + (f.id ? "Editar banner" : "Novo banner") + "</h2></div>" + form + "</div>" + head;
    };
    function dqPreview() {
      var el = box.querySelector("[data-dqprev]"); if (!el || !S.dqEd) return;
      var go = function () { if (window.BarradoDestaque) window.BarradoDestaque.preview(el, dqDoc(S.dqEd)); };
      if (window.BarradoDestaque) return go();
      if (!document.getElementById("bd-js")) { var sc = document.createElement("script"); sc.id = "bd-js"; sc.src = REL + "destaque/destaque-v5.js"; sc.onload = function () { var e2 = box.querySelector("[data-dqprev]"); if (e2 && S.dqEd) window.BarradoDestaque.preview(e2, dqDoc(S.dqEd)); }; document.head.appendChild(sc); }
    }
    function dqField(t) {
      var k = t.getAttribute("data-dqf"); if (!k || !S.dqEd) return false;
      var f = S.dqEd, v = t.type === "checkbox" ? t.checked : t.value;
      f[k] = v;
      if (k === "pid") {
        var p = dqProd(v); f.vid = p && p.variants && p.variants.length ? String(p.variants[p.variants.length > 1 ? 1 : 0].id) : "";
        if (p) { if (!f.titulo) f.titulo = p.name; f.linkTipo = "produto"; var vv = p.variants.filter(function (x) { return String(x.id) === f.vid; })[0]; if (vv && f.precoDe === "") f.precoDe = Number(vv.price).toFixed(2).replace(".", ","); if (f.tipo === "aviso") f.tipo = "produto"; }
        else if (f.linkTipo === "produto") f.linkTipo = "loja";
        draw(true); return true;
      }
      if (k === "vid") { var p2 = dqProd(f.pid), v2 = p2 && p2.variants.filter(function (x) { return String(x.id) === String(v); })[0]; if (v2) f.precoDe = Number(v2.price).toFixed(2).replace(".", ","); draw(true); return true; }
      if (k === "linkTipo") { f.linkValor = ""; draw(true); return true; }
      if (k === "layout") { draw(true); return true; }
      dqPreview(); return true;
    }
    box.addEventListener("input", function (e) { if (e.target.getAttribute && e.target.getAttribute("data-dqf") && !/SELECT/.test(e.target.tagName) && e.target.type !== "radio" && e.target.type !== "checkbox") dqField(e.target); });
    box.addEventListener("change", function (e) { if (e.target.getAttribute && e.target.getAttribute("data-dqf")) { var t = e.target; dqField(t); if (/SELECT/.test(t.tagName)) { var k = t.getAttribute("data-dqf"), n = box.querySelector('[data-dqf="' + k + '"]'); if (n) n.focus(); } } });
    box.addEventListener("submit", async function (e) {
      if (e.target.getAttribute("data-form") !== "dq") return;
      e.preventDefault(); e.stopImmediatePropagation();
      var f = S.dqEd; if (!f) return;
      var d = dqDoc(f);
      if (!d.titulo && !d.produto) { toast("Escreva um título ou escolha um produto."); var ti = box.querySelector('[data-dqf="titulo"]'); if (ti) ti.focus(); return; }
      if (d.link.tipo === "url" && !/^https:\/\//i.test(d.link.valor)) { toast("O link precisa começar com https://"); return; }
      if (d.inicio && d.fim && d.fim < d.inicio) { toast("A data de fim é antes do início."); return; }
      if (d.precoDe !== "" && d.precoPor !== "" && d.precoPor > d.precoDe) { toast("O preço “por” está maior que o “de”."); return; }
      var btn = e.target.querySelector('[type="submit"]'); if (btn) btn.disabled = true;
      try {
        d.atualizado = new Date().toISOString();
        if (f.id) { var old = S.dq.filter(function (x) { return x.id === f.id; })[0]; d.ordem = old ? old.ordem || 0 : 0; await db.collection("destaques").doc(f.id).set(d); }
        else { d.ordem = S.dq.length ? Math.min.apply(null, S.dq.map(function (x) { return x.ordem || 0; })) - 1 : 0; await db.collection("destaques").add(d); }
        S.dqEd = null; draw(true); toast(d.ativo ? "Destaque publicado no site" : "Destaque salvo (pausado)");
      } catch (x) { if (btn) btn.disabled = false; toast("Não foi possível salvar. Tente de novo."); }
    }, true);
    box.addEventListener("click", async function (e) {
      var b = e.target.closest("[data-dq]"); if (!b || !box.contains(b)) return;
      var a = b.getAttribute("data-dq"), id = b.getAttribute("data-id"), d = S.dq.filter(function (x) { return x.id === id; })[0];
      try {
        if (a === "ghsave") { var inp = box.querySelector('[data-gh="tk"]'), tk = inp ? inp.value.trim() : ""; if (!tk) { toast("Cole o código do GitHub primeiro"); return; }
          var tr = await fetch("https://api.github.com/repos/barradotrezetintas/barradotrezetintas.github.io", { headers: { Authorization: "Bearer " + tk, Accept: "application/vnd.github+json" } }).catch(function () { return null; });
          var tj = tr && tr.ok ? await tr.json() : null;
          if (!tj || !tj.permissions || !tj.permissions.push) { toast("Código recusado pelo GitHub. Confira o passo 2 e 3 e tente de novo."); return; }
          try { localStorage.setItem("bt-gh-token", tk); } catch (e) {} S.ghNeed = false;
          var r0 = await ghSync(S.dqOn !== false); draw(true); toast(r0 === "ok" ? "Painel ligado ao site oficial" : "Não consegui gravar no site. Tente de novo."); return; }
        if (a === "master") { var on = S.dqOn === false;
          if (GH_ON) { b.disabled = true; var r1 = await ghSync(on); b.disabled = false; if (r1 !== "ok") { draw(true); toast(r1 === "erro" ? "O GitHub não respondeu. Tente de novo." : "Ligue o painel ao site oficial (passo a passo abaixo do botão)."); return; } S.ghState = on; }
          await db.collection("destaques").doc("cfg-home").set({ config: true, ligado: on }); S.dqOn = on; try { localStorage.setItem("bt-banner-home", JSON.stringify({ ligado: on })); } catch (e) {} draw(true); toast(on ? (GH_ON ? "Banner ligado. Aparece no site em cerca de 1 minuto." : "Banner ligado na página inicial") : (GH_ON ? "Banner desligado. Some do site em cerca de 1 minuto." : "Banner desligado da página inicial")); return; }
        if (a === "rmimg") { if (S.dqEd) { S.dqEd.imagem = null; S.dqEd.layout = "cor"; } draw(true); return; }
        if (a === "new") { S.dqEd = dqNew(); draw(true); var t = box.querySelector('[data-dqf="tipo"]'); if (t) t.focus(); }
        else if (a === "cancel") { S.dqEd = null; draw(true); }
        else if (a === "edit" && d) {
          S.dqEd = { id: d.id, tipo: d.tipo || "produto", titulo: d.titulo || "", texto: d.texto || "", selo: d.selo || "", pid: d.produto ? d.produto.id : "", vid: "", precoDe: d.precoDe === "" || d.precoDe == null ? "" : String(d.precoDe).replace(".", ","), precoPor: d.precoPor === "" || d.precoPor == null ? "" : String(d.precoPor).replace(".", ","), precoObs: d.precoObs || "", cta: d.cta || "", linkTipo: (d.link && d.link.tipo) || "loja", linkValor: (d.link && d.link.valor) || "", cor: d.cor || "#183579", layout: d.layout || "cor", imagem: d.imagem || null, inicio: d.inicio || "", fim: d.fim || "", ativo: d.ativo !== false };
          var pp = dqProd(S.dqEd.pid); if (pp && d.produto.variante) { var vv = (pp.variants || []).filter(function (x) { return x.label === d.produto.variante; })[0]; if (vv) S.dqEd.vid = String(vv.id); }
          draw(true); window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
        }
        else if (a === "toggle" && d) { await db.collection("destaques").doc(id).update({ ativo: d.ativo === false }); toast(d.ativo === false ? "Destaque ativado" : "Destaque pausado"); }
        else if (a === "del" && d) { if (!confirm("Excluir o destaque “" + (d.titulo || "sem título") + "”?")) return; await db.collection("destaques").doc(id).delete(); if (S.dqEd && S.dqEd.id === id) S.dqEd = null; toast("Destaque excluído"); }
        else if ((a === "up" || a === "down") && d) {
          var i = S.dq.indexOf(d), j = a === "up" ? i - 1 : i + 1, o = S.dq[j]; if (!o) return;
          await db.collection("destaques").doc(d.id).update({ ordem: j }); await db.collection("destaques").doc(o.id).update({ ordem: i });
          S.dq.forEach(function (x, k) { if (x !== d && x !== o && (x.ordem || 0) !== k) db.collection("destaques").doc(x.id).update({ ordem: k }); });
        }
      } catch (x) { toast("Não foi possível concluir. Tente de novo."); }
    });
    VIEWS.pagar = function () { return contasView("pagar"); };
    VIEWS.receber = function () { return contasView("receber"); };

    VIEWS.inad = function () {
      var ina = inad(), t = today(), total = sum(ina, function (c) { return num(c.valor); });
      var rec = S.contas.filter(function (c) { return c.tipo === "receber" && !c.pago; }), totRec = sum(rec, function (c) { return num(c.valor); });
      var buckets = [["1 a 30 dias", 1, 30], ["31 a 60 dias", 31, 60], ["61 a 90 dias", 61, 90], ["Mais de 90 dias", 91, 1e9]].map(function (b) {
        var it = ina.filter(function (c) { var d = daysBetween(c.venc, t); return d >= b[1] && d <= b[2]; });
        return { l: b[0], v: sum(it, function (c) { return num(c.valor); }), n: it.length };
      });
      var maxB = Math.max.apply(null, buckets.map(function (b) { return b.v; }).concat([1]));
      var groups = {};
      ina.forEach(function (c) { var k = String(c.pessoa || "Sem nome").trim().toLowerCase(); var g = groups[k] || (groups[k] = { nome: c.pessoa, tel: "", itens: [], total: 0, dias: 0 }); g.itens.push(c); g.total += num(c.valor); g.dias = Math.max(g.dias, daysBetween(c.venc, t)); if (c.tel) g.tel = c.tel; });
      var gl = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return b.total - a.total; });
      var maxDias = Math.max.apply(null, gl.map(function (g) { return g.dias; }).concat([0]));
      var k = kpi("Total em atraso", money(total), ina.length + " título(s)", true) +
        kpi("Clientes em atraso", String(gl.length), gl.length ? "com pelo menos 1 título vencido" : '<span class="gs-up">Ninguém em atraso</span>') +
        kpi("Taxa de inadimplência", totRec ? pct(total / totRec * 100) : "—", "do total a receber em aberto") +
        kpi("Maior atraso", maxDias ? maxDias + " dias" : "—", maxDias > 60 ? '<span class="gs-down">Avalie cobrança formal</span>' : "—");
      var aging = buckets.map(function (b) { return '<div class="gs-hb"><span class="n">' + b.l + '</span><span class="bar" style="width:' + (b.v / maxB * 100).toFixed(1) + '%;background:#b42318;opacity:' + (b.v ? 1 : 0) + '"></span><span class="v">' + money(b.v) + " · " + b.n + "</span></div>"; }).join("");
      var rows = gl.map(function (g) {
        var tel = String(g.tel || "").replace(/\D/g, ""); if (tel && tel.length <= 11) tel = "55" + tel;
        var msg = "Olá, " + g.nome + "! Aqui é da Barrado Treze Tintas. Consta em aberto " + money(g.total) + " referente a " + g.itens.map(function (c) { return c.desc + " (venc. " + fmtDate(c.venc) + ")"; }).join(", ") + ". Podemos combinar o pagamento?";
        return "<tr><td><b>" + esc(g.nome) + "</b><br><span style=\"color:var(--muted);font-size:12.5px\">" + g.itens.length + " título(s)</span></td><td class=\"r\"><b>" + money(g.total) + "</b></td><td>" + badge(g.dias > 60 ? "crit" : "warn", g.dias + " dias") + '</td><td class="act">' +
          (tel ? '<a class="gs-btn wa sm" target="_blank" rel="noreferrer" href="https://wa.me/' + tel + "?text=" + encodeURIComponent(msg) + '">Cobrar no WhatsApp</a>' : '<span style="color:var(--muted);font-size:12.5px">sem WhatsApp cadastrado</span>') + "</td></tr>";
      }).join("");
      return '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-row" style="margin-top:16px"><div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Tempo de atraso</h2><p>Quanto mais antigo, mais difícil de receber.</p></div></div>' + aging + "</div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">Clientes em atraso</h2><button class="gs-btn ghost sm" data-tab="receber">Ver contas a receber</button></div>' + (rows ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Cliente</th><th class="r">Em atraso</th><th>Atraso</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<div class="gs-empty">Nenhum cliente em atraso. Ótimo!</div>') + "</div></div>";
    };

    VIEWS.estoque = function () {
      var rows = stockRows(), q = S.estQ.trim().toLowerCase();
      var low = rows.filter(function (r) { return (r.v.stock || 0) > 0 && (r.v.stock || 0) <= minimoDe(r.p, r.v); }), zero = rows.filter(function (r) { return !(r.v.stock > 0); });
      var k = kpi("Produtos no site", String(products().length), rows.length + " embalagens", true) +
        kpi("Unidades em estoque", String(sum(rows, function (r) { return r.v.stock || 0; })), "somando todas as embalagens") +
        kpi("Valor em estoque", money(sum(rows, function (r) { return (r.v.stock || 0) * (r.v.price || 0); })), "pelo preço de venda") +
        kpi("Atenção no estoque", String(low.length + zero.length), (zero.length ? '<span class="gs-down">' + zero.length + " zerado(s)</span> · " : "") + low.length + " baixo(s)");
      var list = rows.filter(function (r) { return !q || (r.p.name + " " + r.p.brand).toLowerCase().indexOf(q) >= 0; })
        .sort(function (a, b) { return (a.v.stock || 0) - (b.v.stock || 0); });
      var tr = list.map(function (r) {
        var s = r.v.stock || 0, st = s <= 0 ? badge("crit", "Zerado") : s <= minimoDe(r.p, r.v) ? badge("warn", "Baixo") : badge("ok", "Ok");
        var key = esc(r.p.id) + "|" + esc(r.v.id);
        return "<tr><td><b>" + esc(r.p.name) + '</b><br><span style="color:var(--muted);font-size:12.5px">' + esc(r.p.brand) + "</span></td><td>" + esc(r.v.label) + '</td><td class="r">' + money(r.v.price) + "</td><td>" + st + '</td><td class="r"><div style="display:inline-flex;gap:6px;align-items:center"><button class="gs-ib" data-act="stk" data-k="' + key + '" data-d="-1" aria-label="Tirar 1 de ' + esc(r.p.name + " " + r.v.label) + '">−</button><b style="min-width:36px;text-align:center">' + s + '</b><button class="gs-ib" data-act="stk" data-k="' + key + '" data-d="1" aria-label="Somar 1 em ' + esc(r.p.name + " " + r.v.label) + '">+</button><button class="gs-btn ghost sm" data-act="stkSet" data-k="' + key + '">Definir</button></div></td>' +
          '<td class="act"><button class="gs-btn danger sm" data-act="delProd" data-id="' + esc(r.p.id) + '" aria-label="Retirar ' + esc(r.p.name) + ' do site">Retirar</button></td></tr>';
      }).join("");
      var form = '<form class="gs-form" data-form="prod">' +
        '<label class="gs-f">Nome do produto<input name="name" required placeholder="Ex.: Coralar Econômica"></label>' +
        '<label class="gs-f">Marca<input name="brand" required list="gs-brands"></label><datalist id="gs-brands">' + uniq(products().map(function (p) { return p.brand; })).map(function (b) { return '<option value="' + esc(b) + '">'; }).join("") + "</datalist>" +
        '<label class="gs-f">Tipo<select name="kind"><option value="tinta">Tinta</option><option value="esmalte">Esmalte</option><option value="complemento">Complemento</option><option value="acessorio">Acessório</option></select></label>' +
        '<label class="gs-f">Embalagem<select name="emb"><option value="3.6">3,6 L</option><option value="18">18 L</option><option value="0.9">900 ml</option><option value="un">Unidade</option></select></label>' +
        '<label class="gs-f">Preço de venda (R$)<input name="price" inputmode="decimal" required placeholder="0,00"></label>' +
        '<label class="gs-f">Estoque inicial<input name="stock" inputmode="numeric" required value="0"></label>' +
        '<button class="gs-btn" type="submit">Adicionar ao site</button></form>';
      return '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Adicionar produto</h2><p>Entra direto na loja do site. Para fotos, descrição e várias embalagens use o editor completo.</p></div><a class="gs-btn ghost sm" href="' + REL + 'admin/produtos/">Editor completo ' + ic("ext") + "</a></div>" + form + "</div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">Estoque por embalagem</h2><label class="gs-f" style="min-width:240px"><span class="gs-sr">Buscar produto</span><input type="search" data-q="est" placeholder="Buscar produto ou marca" value="' + esc(S.estQ) + '"></label></div>' +
        (tr ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Produto</th><th>Embalagem</th><th class="r">Preço</th><th>Situação</th><th class="r">Estoque</th><th></th></tr></thead><tbody>' + tr + "</tbody></table></div>" : '<div class="gs-empty">Nenhum produto encontrado.</div>') + "</div>";
    };
    function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }


    /* ---------- margem por produto ---------- */
    VIEWS.margem = function () {
      var c = cfg(), rows = stockRows(), q = S.mgQ.trim().toLowerCase(), f = S.mgF;
      var calc = rows.map(function (r) { return Object.assign({ k: vkey(r.p, r.v) }, r, margemDe(r.p, r.v)); });
      var com = calc.filter(function (x) { return x.custo != null; }), sem = calc.filter(function (x) { return x.custo == null; });
      var baixa = com.filter(function (x) { return x.margem < 10; }), prej = com.filter(function (x) { return x.lucro < 0; });
      var pesoT = sum(com, function (x) { return Math.max(1, x.v30) * x.preco; });
      var media = pesoT ? sum(com, function (x) { return Math.max(1, x.v30) * x.preco * x.margem; }) / pesoT : NaN;
      var k = kpi("Margem média", com.length ? pct(media) : "—", "ponderada pelas vendas", true) +
        kpi("Sem custo cadastrado", String(sem.length), sem.length ? '<span class="gs-down">preencha para ver a margem</span>' : '<span class="gs-up">Todos com custo</span>') +
        kpi("Margem abaixo de 10%", String(baixa.length), baixa.length ? '<span class="gs-down">revise preço ou compra</span>' : '<span class="gs-up">Nenhum</span>') +
        kpi("Vendendo com prejuízo", String(prej.length), prej.length ? '<span class="gs-down">preço não cobre custo + taxas</span>' : '<span class="gs-up">Nenhum</span>');
      var cf = function (n, l, v) { return '<label class="gs-f">' + l + '<input name="' + n + '" inputmode="decimal" value="' + esc(String(v).replace(".", ",")) + '"></label>'; };
      var conf = '<form class="gs-form" data-form="cfg">' + cf("imp", "Impostos (%)", c.imp) + cf("cartao", "Taxa média de cartão (%)", c.cartao) + cf("com", "Comissão (%)", c.com) + cf("alvo", "Margem que você quer (%)", c.alvo) + '<button class="gs-btn" type="submit">Salvar parâmetros</button></form>';
      var list = calc.filter(function (x) { return (!q || (x.p.name + " " + x.p.brand).toLowerCase().indexOf(q) >= 0) && (f === "todos" || (f === "sem" ? x.custo == null : f === "baixa" ? x.custo != null && x.margem < 10 : true)); })
        .sort(function (a, b) { return (a.custo == null ? -1e9 : a.margem) - (b.custo == null ? -1e9 : b.margem); });
      var tr = list.map(function (x) {
        var st = x.custo == null ? badge("mut", "Sem custo") : x.lucro < 0 ? badge("crit", "Prejuízo") : x.margem < 10 ? badge("warn", "Baixa") : x.margem < c.alvo ? badge("info", "Ok") : badge("ok", "Boa");
        var sug = x.sugerido, sugTxt = sug ? money(sug) : "—", diff = sug && x.custo != null && x.margem < c.alvo - 0.5 && precoRedondo(sug) > x.preco;
        return "<tr><td><b>" + esc(x.p.name) + '</b><br><span style="color:var(--muted);font-size:12.5px">' + esc(x.p.brand) + " · " + esc(x.v.label) + '</span></td><td class="r">' + money(x.preco) + '</td><td class="r"><label class="gs-f" style="display:inline-flex;width:110px"><span class="gs-sr">Custo de ' + esc(x.p.name + " " + x.v.label) + '</span><input data-cost="' + esc(x.k) + '" inputmode="decimal" placeholder="R$ custo" value="' + (x.custo == null ? "" : esc(String(x.custo).replace(".", ","))) + '" style="min-height:36px;text-align:right"></label></td>' +
          '<td class="r">' + (x.custo == null ? "—" : money(x.lucro)) + '</td><td class="r"><b>' + (x.custo == null ? "—" : pct(x.margem)) + "</b></td><td>" + st + '</td><td class="r">' + (x.custo == null ? "—" : NUM.format(x.markup) + "x") + '</td><td class="r">' + sugTxt + '</td><td class="act">' + (x.custo != null && diff ? '<button class="gs-btn ghost sm" data-act="aplicarPreco" data-k="' + esc(x.k) + '" data-v="' + sug.toFixed(2) + '">Usar ' + money(precoRedondo(sug)) + "</button>" : "") + "</td></tr>";
      }).join("");
      var pills = [["todos", "Todos"], ["sem", "Sem custo"], ["baixa", "Margem baixa"]].map(function (p) { return '<button class="gs-pill" data-mgf="' + p[0] + '" aria-pressed="' + (f === p[0]) + '">' + p[1] + "</button>"; }).join("");
      return exampleBanner() + '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Parâmetros da margem</h2><p>Valem para todos os produtos. A margem líquida desconta custo, impostos, taxa de cartão e comissão.</p></div></div>' + conf + "</div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Margem de cada produto</h2><p>Digite o custo de compra de cada embalagem: salva sozinho. Ao receber uma compra, o custo é atualizado automaticamente.</p></div><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><div class="gs-pills">' + pills + '</div><label class="gs-f" style="min-width:200px"><span class="gs-sr">Buscar produto</span><input type="search" data-q="mg" placeholder="Buscar produto" value="' + esc(S.mgQ) + '"></label></div></div>' +
        (tr ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Produto</th><th class="r">Preço venda</th><th class="r">Custo</th><th class="r">Lucro / un.</th><th class="r">Margem líq.</th><th>Situação</th><th class="r">Markup</th><th class="r">Preço p/ ' + pct(c.alvo) + "</th><th></th></tr></thead><tbody>" + tr + "</tbody></table></div>" : '<div class="gs-empty">Nenhum produto neste filtro.</div>') + "</div>";
    };

    /* ---------- compras & reposição ---------- */
    VIEWS.compras = function () {
      var c = cfg(), rows = stockRows().map(function (r) { return Object.assign({ k: vkey(r.p, r.v) }, r, repo(r.p, r.v)); });
      var agora = rows.filter(function (x) { return x.sit === "agora"; }), breve = rows.filter(function (x) { return x.sit === "breve"; });
      var abertos = S.compras.filter(function (p) { return p.status !== "Recebido"; }), mes = ym(new Date());
      var recMes = S.compras.filter(function (p) { return p.status === "Recebido" && String(p.recebidoEm || "").slice(0, 7) === mes; });
      if (!S.selInit) { S.selInit = true; rows.forEach(function (x) { if ((x.sit === "agora" || x.sit === "breve") && x.sug > 0) S.sel[x.k] = x.sug; }); }
      var k = kpi("Pedir agora", String(agora.length), agora.length ? '<span class="gs-down">no mínimo ou abaixo</span>' : '<span class="gs-up">Nada urgente</span>', true) +
        kpi("Pedir em breve", String(breve.length), "acabam em menos de " + c.cobertura + " dias") +
        kpi("Compras a caminho", money(sum(abertos, function (p) { return totalPC(p); })), abertos.length + " pedido(s) em aberto") +
        kpi("Recebido neste mês", money(sum(recMes, function (p) { return totalPC(p); })), recMes.length + " pedido(s)");
      var f = S.cpF;
      var list = rows.filter(function (x) { return f === "todos" ? true : f === "repor" ? x.sit === "agora" || x.sit === "breve" : x.sit === f; })
        .sort(function (a, b) { var o = { agora: 0, breve: 1, pedido: 2, ok: 3 }; return o[a.sit] - o[b.sit] || a.dias - b.dias; });
      var nSel = Object.keys(S.sel).filter(function (k) { return S.sel[k] > 0; }).length;
      var tr = list.map(function (x) {
        var st = x.sit === "agora" ? badge("crit", "Pedir agora") : x.sit === "breve" ? badge("warn", "Pedir em breve") : x.sit === "pedido" ? badge("info", "Já pedido") : badge("ok", "Ok");
        var on = S.sel[x.k] > 0, lbl = esc(x.p.name + " " + x.v.label);
        return "<tr><td><label style=\"display:flex;gap:10px;align-items:center;cursor:pointer\"><input type=\"checkbox\" data-sel=\"" + esc(x.k) + '"' + (on ? " checked" : "") + ' style="width:18px;height:18px" aria-label="Incluir ' + lbl + ' no pedido"><span><b>' + esc(x.p.name) + '</b><br><span style="color:var(--muted);font-size:12.5px">' + esc(x.p.brand) + " · " + esc(x.v.label) + "</span></span></label></td>" +
          '<td class="r"><b>' + x.est + '</b></td><td class="r">' + (x.emPed || "—") + '</td><td class="r">' + x.v30 + '</td><td class="r">' + (x.dias >= 999 ? "—" : x.dias + " dias") + '</td><td class="r"><label class="gs-f" style="display:inline-flex;width:70px"><span class="gs-sr">Estoque mínimo de ' + lbl + '</span><input data-min="' + esc(x.k) + '" inputmode="numeric" value="' + x.min + '" style="min-height:36px;text-align:right"></label></td><td>' + st +
          '</td><td class="r"><label class="gs-f" style="display:inline-flex;width:76px"><span class="gs-sr">Quantidade a pedir de ' + lbl + '</span><input data-qtd="' + esc(x.k) + '" inputmode="numeric" value="' + (on ? S.sel[x.k] : x.sug || "") + '" placeholder="0" style="min-height:36px;text-align:right"></label></td></tr>';
      }).join("");
      var pills = [["repor", "Precisa repor"], ["pedido", "Já pedido"], ["todos", "Todos"]].map(function (p) { return '<button class="gs-pill" data-cpf="' + p[0] + '" aria-pressed="' + (f === p[0]) + '">' + p[1] + "</button>"; }).join("");
      var pcs = S.compras.slice().sort(function (a, b) { return String(b.numero).localeCompare(String(a.numero)); }).map(function (p) {
        var stb = p.status === "Recebido" ? badge("ok", "Recebido " + fmtDate(p.recebidoEm)) : p.status === "Enviado" ? badge("info", "Enviado ao fornecedor") : badge("warn", "Rascunho");
        var linhas = (p.itens || []).map(function (l) { return "<tr><td>" + esc(l.nome) + " · " + esc(l.emb) + '</td><td class="r">' + l.qtd + '</td><td class="r">' + (l.custo ? money(l.custo) : "—") + '</td><td class="r">' + (l.custo ? money(l.custo * l.qtd) : "—") + "</td></tr>"; }).join("");
        return '<details class="gs-pc" data-pc="' + esc(p.id) + '"' + (S.open[p.id] ? " open" : "") + '><summary><span><b>' + esc(p.numero) + "</b> · " + esc(p.fornecedor) + (p.exemplo ? ' <span class="gs-badge mut">exemplo</span>' : "") + '<br><span style="color:var(--muted);font-size:12.5px">' + fmtDate(p.criado) + " · " + (p.itens || []).length + " item(ns) · " + money(totalPC(p)) + "</span></span>" + stb + "</summary>" +
          '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Item</th><th class="r">Qtd.</th><th class="r">Custo un.</th><th class="r">Subtotal</th></tr></thead><tbody>' + linhas + "</tbody></table></div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' +
          (p.status !== "Recebido" ? '<button class="gs-btn sm" data-act="receber" data-id="' + esc(p.id) + '">Mercadoria chegou: dar entrada no estoque</button>' : "") +
          (p.status === "Rascunho" ? '<button class="gs-btn ghost sm" data-act="enviado" data-id="' + esc(p.id) + '">Marcar como enviado</button>' : "") +
          '<button class="gs-btn ghost sm" data-act="copiarPC" data-id="' + esc(p.id) + '">Copiar pedido</button>' +
          (p.status !== "Recebido" ? '<button class="gs-btn ghost sm" data-act="fornecedor" data-id="' + esc(p.id) + '">Trocar fornecedor</button>' : "") +
          '<button class="gs-btn danger sm" data-act="delPC" data-id="' + esc(p.id) + '">Excluir</button></div></details>';
      }).join("");
      return exampleBanner() + '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Reposição de estoque</h2><p>Cruza o estoque com as vendas dos últimos 30 dias e com o que já foi pedido. A quantidade sugerida cobre ' + c.cobertura + ' dias de venda acima do mínimo.</p></div><div class="gs-pills">' + pills + "</div></div>" +
        (tr ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Produto</th><th class="r">Estoque</th><th class="r">Já pedido</th><th class="r">Vendas 30d</th><th class="r">Dura</th><th class="r">Mínimo</th><th>Situação</th><th class="r">Pedir</th></tr></thead><tbody>' + tr + "</tbody></table></div>" : '<div class="gs-empty">Nada para repor agora.</div>') +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:14px"><p class="gs-note" style="margin:0"><span data-nsel>' + nSel + '</span> item(ns) marcado(s). Um pedido de compra é criado para cada marca.</p><button class="gs-btn" data-act="gerarPC"' + (nSel ? "" : " disabled") + ">Gerar pedido(s) de compra</button></div></div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Parâmetros de reposição</h2><p>O mínimo de cada item pode ser ajustado na tabela acima.</p></div></div><form class="gs-form" data-form="cfg"><label class="gs-f">Estoque mínimo padrão<input name="minimo" inputmode="numeric" value="' + c.minimo + '"></label><label class="gs-f">Comprar para quantos dias de venda<input name="cobertura" inputmode="numeric" value="' + c.cobertura + '"></label><button class="gs-btn" type="submit">Salvar parâmetros</button></form></div>' +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Pedidos de compra</h2><p>Quando a mercadoria chegar, dê entrada: o estoque da loja aumenta, o custo é atualizado e a conta vai para Contas a pagar.</p></div></div>' + (pcs || '<div class="gs-empty">Nenhum pedido de compra ainda.</div>') + "</div>";
    };

    VIEWS.pedidos = function () {
      var all = orders(), ped = all.filter(function (o) { return o.type === "pedido"; }), orc = all.filter(function (o) { return o.type !== "pedido"; });
      var v = vendas(), receita = sum(v, function (o) { return o.total || 0; });
      var byStatus = {}, byCanal = {};
      all.forEach(function (o) { byStatus[o.status] = (byStatus[o.status] || 0) + 1; byCanal[o.channel] = (byCanal[o.channel] || 0) + 1; });
      var k = kpi("Receita dos pedidos", money(receita), v.length + " pedido(s) válidos", true) +
        kpi("Ticket médio", v.length ? money(receita / v.length) : "—", "por pedido") +
        kpi("Orçamentos", String(orc.length), "WhatsApp, calculadora e simulador") +
        kpi("Aguardando atendimento", String(byStatus["Novo"] || 0), "com status Novo");
      var list = function (obj) { var mx = Math.max.apply(null, Object.keys(obj).map(function (k) { return obj[k]; }).concat([1])); return Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; }).map(function (k) { return '<div class="gs-hb"><span class="n">' + esc(k) + '</span><span class="bar" style="width:' + (obj[k] / mx * 100).toFixed(1) + '%"></span><span class="v">' + obj[k] + "</span></div>"; }).join(""); };
      var rec = all.slice(0, 10).map(function (o) { return "<tr><td><b>" + esc(o.number) + "</b></td><td>" + fmtDate(String(o.createdAt).slice(0, 10)) + "</td><td>" + esc(o.customer && o.customer.name) + "</td><td>" + esc(o.type === "pedido" ? "Pedido" : "Orçamento") + " · " + esc(o.channel) + '</td><td class="r">' + money(o.total) + "</td><td>" + badge(o.status === "Novo" ? "warn" : o.status === "Entregue" ? "ok" : "info", o.status) + "</td></tr>"; }).join("");
      return '<div class="gs-grid">' + k + "</div>" +
        '<div class="gs-row" style="margin-top:16px"><div class="gs-card"><div class="gs-h"><h2 class="font-heading">Por situação</h2></div>' + list(byStatus) + '</div><div class="gs-card"><div class="gs-h"><h2 class="font-heading">Por canal</h2></div>' + list(byCanal) + "</div></div>" +
        '<div class="gs-card"><div class="gs-h"><h2 class="font-heading">Últimos pedidos e orçamentos</h2><a class="gs-btn ghost sm" href="' + REL + 'admin/pedidos/">Abrir pedidos ' + ic("ext") + "</a></div>" +
        (rec ? '<div class="gs-tw"><table class="gs-t"><thead><tr><th>Nº</th><th>Data</th><th>Cliente</th><th>Tipo</th><th class="r">Total</th><th>Situação</th></tr></thead><tbody>' + rec + "</tbody></table></div>" : '<div class="gs-empty">Nenhum pedido ainda.</div>') + "</div>";
    };

    VIEWS.ranking = function () {
      var r = ranking(), by = S.rankBy;
      var sorted = r.slice().sort(function (a, b) { return b[by] - a[by]; });
      var vendidos = sorted.filter(function (x) { return x.qtd > 0; }), sem = sorted.filter(function (x) { return x.qtd === 0; });
      var top = vendidos.slice(0, 8), bottom = vendidos.slice(-5).reverse();
      var mx = Math.max.apply(null, top.map(function (x) { return x[by]; }).concat([1]));
      var fmt = function (x) { return by === "qtd" ? x.qtd + " un." : money(x.fat); };
      var bars = top.map(function (x) { return '<div class="gs-hb"><span class="n" title="' + esc(x.name) + '">' + esc(x.name) + '</span><span class="bar" style="width:' + (x[by] / mx * 100).toFixed(1) + '%"></span><span class="v">' + fmt(x) + "</span></div>"; }).join("");
      var botH = bottom.map(function (x) { return '<div class="gs-hb"><span class="n">' + esc(x.name) + '</span><span class="bar" style="width:' + (x[by] / mx * 100).toFixed(1) + '%;background:#E5891A"></span><span class="v">' + fmt(x) + "</span></div>"; }).join("");
      var pills = [["qtd", "Por quantidade"], ["fat", "Por faturamento"]].map(function (p) { return '<button class="gs-pill" data-rank="' + p[0] + '" aria-pressed="' + (by === p[0]) + '">' + p[1] + "</button>"; }).join("");
      var semH = sem.map(function (x) { return '<span class="gs-badge mut" style="margin:0 6px 6px 0">' + esc(x.name) + "</span>"; }).join("");
      var lead = top[0];
      return '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Mais vendidos</h2><p>Com base nos pedidos feitos pela plataforma (orçamentos e cancelados ficam de fora).</p></div><div class="gs-pills">' + pills + "</div></div>" +
        (bars || '<div class="gs-empty">Ainda não há vendas registradas.</div>') + (lead ? '<p class="gs-note">Campeão: <b>' + esc(lead.name) + "</b> (" + esc(lead.brand) + ") com " + fmt(lead) + ".</p>" : "") + "</div>" +
        '<div class="gs-row" style="margin-top:16px"><div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Menos vendidos</h2><p>Venderam, mas pouco. Bons candidatos a promoção ou vitrine.</p></div></div>' + (botH || '<div class="gs-empty">—</div>') + "</div>" +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Sem nenhuma venda</h2><p>Produtos parados no período: avalie mix e preço.</p></div></div>' + (semH || '<div class="gs-empty">Todos os produtos venderam.</div>') + "</div></div>";
    };

    VIEWS.calc = function () {
      var f = function (n, l, v, h) { if (S.cv[n] != null) v = esc(S.cv[n]); return '<label class="gs-f">' + l + '<input data-c="' + n + '" inputmode="decimal" value="' + v + '"' + (h ? ' aria-describedby="' + h + '"' : "") + "></label>"; };
      return '<div class="gs-calc"><div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Quanto eu ganho neste preço?</h2><p>Coloque o custo e o preço de venda.</p></div></div><div class="gs-form">' +
        f("custo", "Custo do produto (R$)", "180,00") + f("frete", "Frete e outros custos (R$)", "6,00") + f("imp", "Impostos (%)", "6") + f("cartao", "Taxa do cartão (%)", "3,5") + f("com", "Comissão (%)", "0") + f("preco", "Preço de venda (R$)", "289,90") +
        '</div><div class="gs-card" style="margin-top:16px;background:var(--bg);border:0"><div class="gs-out">' +
        '<span>Margem líquida</span><b class="big" data-o="margem">—</b><span>Lucro por unidade</span><b data-o="lucro">—</b><span>Custo total por unidade</span><b data-o="ctot">—</b><span>Markup sobre o custo</span><b data-o="markup">—</b></div><p class="gs-note" data-o="leitura"></p></div></div>' +
        '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Qual preço devo cobrar?</h2><p>Usa o custo, frete, impostos, taxa e comissão ao lado e a margem que você quer.</p></div></div><div class="gs-form">' + f("alvo", "Margem desejada (%)", "25") +
        '</div><div class="gs-card" style="margin-top:16px;background:var(--bg);border:0"><div class="gs-out"><span>Preço sugerido</span><b class="big" data-o="sug">—</b><span>Lucro por unidade</span><b data-o="sugl">—</b><span>Markup equivalente</span><b data-o="sugm">—</b></div><p class="gs-note">Fórmula: preço = custo total ÷ (1 − impostos − taxa − comissão − margem).</p></div></div></div>';
    };
    function calc() {
      var g = function (n) { var el = box.querySelector('[data-c="' + n + '"]'); return el ? num(el.value) : 0; };
      var o = function (n, v) { var el = box.querySelector('[data-o="' + n + '"]'); if (el) el.textContent = v; };
      var ctot = g("custo") + g("frete"), p = g("preco"), taxas = (g("imp") + g("cartao") + g("com")) / 100;
      var lucro = p - ctot - p * taxas, marg = p ? lucro / p * 100 : NaN;
      o("margem", pct(marg)); o("lucro", money(lucro)); o("ctot", money(ctot)); o("markup", ctot ? NUM.format(p / ctot) + "x (" + pct((p / ctot - 1) * 100) + ")" : "—");
      o("leitura", !p ? "" : marg < 0 ? "Atenção: neste preço você tem prejuízo." : marg < 10 ? "Margem apertada: cuidado com descontos." : marg < 25 ? "Margem dentro do comum para tintas." : "Margem boa.");
      var den = 1 - taxas - g("alvo") / 100;
      if (den <= 0 || !ctot) { o("sug", "—"); o("sugl", "—"); o("sugm", "—"); }
      else { var sp = ctot / den; o("sug", money(sp)); o("sugl", money(sp * g("alvo") / 100)); o("sugm", NUM.format(sp / ctot) + "x"); }
    }

    function insights() {
      var out = [], ms = mesesCalc(), cur = ym(new Date()), last = ms.filter(function (m) { return m.id < cur; });
      var m0 = last[last.length - 1], m1 = last[last.length - 2];
      if (m0 && m1) {
        var v = variation(m0.fat, m1.fat);
        out.push(v >= 0 ? { k: "ok", t: "Faturamento subiu " + NUM.format(v) + "% em " + monthLabel(m0.id, true), d: monthLabel(m0.id, true) + " fechou em " + money(m0.fat) + ", contra " + money(m1.fat) + " no mês anterior." } : { k: "warn", t: "Faturamento caiu " + NUM.format(-v) + "% em " + monthLabel(m0.id, true), d: monthLabel(m0.id, true) + " fechou em " + money(m0.fat) + ", contra " + money(m1.fat) + ". Vale reforçar vitrine e campanhas." });
        if (isFinite(m0.margem) && isFinite(m1.margem) && Math.abs(m0.margem - m1.margem) >= 1) out.push(m0.margem >= m1.margem ? { k: "ok", t: "Margem líquida melhorou", d: "Passou de " + pct(m1.margem) + " para " + pct(m0.margem) + "." } : { k: "warn", t: "Margem líquida caiu", d: "Passou de " + pct(m1.margem) + " para " + pct(m0.margem) + ". Revise custos de compra e descontos." });
        var dr0 = m0.fat ? m0.desp / m0.fat * 100 : 0;
        if (dr0 > 25) out.push({ k: "warn", t: "Despesas pesando " + pct(dr0) + " do faturamento", d: "Acima de 25% costuma apertar o caixa. Veja aluguel, folha e energia." });
      }
      if (ms.length >= 3) {
        var best = ms.reduce(function (a, b) { return b.fat > a.fat ? b : a; });
        out.push({ k: "info", t: "Melhor mês: " + monthLabel(best.id, true), d: "Faturou " + money(best.fat) + " com lucro de " + money(best.liq) + "." });
        var y = ms.slice(-12); var avg = sum(y, function (m) { return m.fat; }) / y.length;
        out.push({ k: "info", t: "Média mensal de " + money(avg), d: "Considerando os últimos " + y.length + " meses lançados." });
      }
      var ina = inad(), tina = sum(ina, function (c) { return num(c.valor); });
      if (ina.length) out.push({ k: tina > 3000 ? "crit" : "warn", t: money(tina) + " em atraso com clientes", d: ina.length + " título(s) vencido(s). Use a aba Inadimplência para cobrar pelo WhatsApp." });
      var t = today(), pv = S.contas.filter(function (c) { return c.tipo === "pagar" && !c.pago && c.venc < t; });
      if (pv.length) out.push({ k: "crit", t: pv.length + " conta(s) a pagar vencida(s)", d: "Total de " + money(sum(pv, function (c) { return num(c.valor); })) + ". Pague logo para evitar juros e multa." });
      var p7 = S.contas.filter(function (c) { return c.tipo === "pagar" && !c.pago && c.venc >= t && c.venc <= addDays(t, 7); }), r7 = S.contas.filter(function (c) { return c.tipo === "receber" && !c.pago && c.venc >= t && c.venc <= addDays(t, 7); });
      if (p7.length || r7.length) { var sp = sum(p7, function (c) { return num(c.valor); }), sr = sum(r7, function (c) { return num(c.valor); }); out.push({ k: sp > sr ? "warn" : "ok", t: "Próximos 7 dias: saem " + money(sp) + ", entram " + money(sr), d: sp > sr ? "Saldo negativo de " + money(sp - sr) + " na semana. Planeje o caixa." : "Semana com saldo positivo de " + money(sr - sp) + "." }); }
      var rows = stockRows(), zero = rows.filter(function (r) { return !(r.v.stock > 0) && repo(r.p, r.v).sit === "agora"; }), low = rows.filter(function (r) { return r.v.stock > 0 && repo(r.p, r.v).sit === "agora"; });
      var mg = rows.map(function (r) { return Object.assign({ p: r.p, v: r.v }, margemDe(r.p, r.v)); }), semC = mg.filter(function (x) { return x.custo == null; }), prj = mg.filter(function (x) { return x.custo != null && x.lucro < 0; }), bx = mg.filter(function (x) { return x.custo != null && x.lucro >= 0 && x.margem < 10; });
      if (prj.length) out.push({ k: "crit", t: prj.length + " produto(s) vendendo com prejuízo", d: prj.slice(0, 3).map(function (x) { return x.p.name + " " + x.v.label; }).join(", ") + ". Veja a aba Margem por produto." });
      if (bx.length) out.push({ k: "warn", t: bx.length + " produto(s) com margem abaixo de 10%", d: bx.slice(0, 3).map(function (x) { return x.p.name + " " + x.v.label + " (" + pct(x.margem) + ")"; }).join(", ") + "." });
      if (semC.length && semC.length < mg.length) out.push({ k: "info", t: semC.length + " embalagem(ns) sem custo cadastrado", d: "Cadastre o custo em Margem por produto para a análise ficar completa." });
      if (zero.length) out.push({ k: "crit", t: zero.length + " embalagem(ns) com estoque zerado", d: zero.slice(0, 3).map(function (r) { return r.p.name + " " + r.v.label; }).join(", ") + (zero.length > 3 ? "…" : "") + ". Gere o pedido de compra em Compras & reposição." });
      if (low.length) out.push({ k: "warn", t: low.length + " embalagem(ns) precisam ser pedidas agora", d: low.slice(0, 3).map(function (r) { return r.p.name + " " + r.v.label + " (" + r.v.stock + ")"; }).join(", ") + (low.length > 3 ? "…" : "") + "." });
      var rk = ranking().filter(function (x) { return x.qtd > 0; }).sort(function (a, b) { return b.qtd - a.qtd; });
      if (rk.length) out.push({ k: "info", t: "Mais vendido: " + rk[0].name, d: rk[0].qtd + " unidades e " + money(rk[0].fat) + " em pedidos pela plataforma." });
      var semV = ranking().filter(function (x) { return x.qtd === 0; });
      if (semV.length) out.push({ k: "info", t: semV.length + " produto(s) sem venda pelo site", d: "Ex.: " + semV.slice(0, 3).map(function (x) { return x.name; }).join(", ") + ". Considere destaque na vitrine ou promoção." });
      var rank = { crit: 0, warn: 1, ok: 2, info: 3 };
      return out.sort(function (a, b) { return rank[a.k] - rank[b.k]; });
    }
    function insHtml(list) {
      if (!list.length) return '<div class="gs-empty">Sem alertas por enquanto. Lance meses e contas para a análise ficar completa.</div>';
      var lab = { ok: "Bom", warn: "Atenção", crit: "Urgente", info: "Informação" };
      return list.map(function (i) { return '<div class="gs-ins">' + badge(i.k, lab[i.k]) + "<div><b>" + esc(i.t) + "</b><p>" + esc(i.d) + "</p></div></div>"; }).join("");
    }

    VIEWS.analista = function () {
      var ai = S.ai;
      return '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Análise automática</h2><p>Leitura dos seus números, do mais urgente ao informativo. Atualiza sozinha.</p></div></div>' + insHtml(insights()) + "</div>" +
        (sample ? '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Pergunte ao analista (IA)</h2><p>Gera um parecer com recomendações a partir do resumo dos seus números.</p></div><button class="gs-btn" data-act="ai"' + (ai.busy ? " disabled" : "") + ">" + ic("spark") + (ai.busy ? " Analisando…" : " Gerar parecer") + "</button></div>" +
          (ai.err ? '<p class="gs-note" style="color:var(--crit)">' + esc(ai.err) + "</p>" : "") + (ai.text ? '<div class="gs-ai" data-ai></div>' : '<p class="gs-note">Os dados enviados são só o resumo (totais por mês, contas, estoque e ranking), sem nomes de clientes.</p>') + "</div>" : "");
    }

    function resumo() {
      var ms = mesesCalc().slice(-12).map(function (m) { return { mes: m.id, faturamento: m.fat, custo_mercadorias: m.cmv, despesas: m.desp, lucro_liquido: m.liq, margem_pct: Math.round(m.margem * 10) / 10 }; });
      var t = today();
      return {
        hoje: t, meses: ms,
        a_receber_aberto: sum(abertas("receber"), function (c) { return num(c.valor); }),
        a_pagar_aberto: sum(abertas("pagar"), function (c) { return num(c.valor); }),
        inadimplencia: sum(inad(), function (c) { return num(c.valor); }),
        contas_pagar_vencidas: S.contas.filter(function (c) { return c.tipo === "pagar" && !c.pago && c.venc < t; }).length,
        estoque_zerado: stockRows().filter(function (r) { return !(r.v.stock > 0); }).map(function (r) { return r.p.name + " " + r.v.label; }),
        estoque_baixo: stockRows().filter(function (r) { return r.v.stock > 0 && r.v.stock <= 5; }).map(function (r) { return r.p.name + " " + r.v.label; }),
        mais_vendidos: ranking().sort(function (a, b) { return b.qtd - a.qtd; }).slice(0, 5).map(function (x) { return { produto: x.name, unidades: x.qtd, receita: Math.round(x.fat) }; }),
        repor_agora: stockRows().filter(function (r) { return repo(r.p, r.v).sit === "agora"; }).map(function (r) { return r.p.name + " " + r.v.label; }),
        margens: stockRows().map(function (r) { var m = margemDe(r.p, r.v); return m.custo == null ? null : { produto: r.p.name + " " + r.v.label, margem_pct: Math.round(m.margem * 10) / 10 }; }).filter(Boolean),
        sem_venda: ranking().filter(function (x) { return !x.qtd; }).map(function (x) { return x.name; })
      };
    }

    /* ---------- events ---------- */
    box.addEventListener("click", async function (e) {
      var b = e.target.closest("button,a"); if (!b || !box.contains(b)) return;
      var tab = b.getAttribute("data-tab");
      if (tab) { S.tab = tab; try { history.replaceState(null, "", "#" + tab); } catch (x) {} draw(true); var tl = box.querySelector(".gs-tabs"); if (tl) { var sel = tl.querySelector('[aria-selected="true"]'); if (sel) sel.scrollIntoView({ block: "nearest", inline: "center" }); } return; }
      var flt = b.getAttribute("data-filter"); if (flt) { var p = flt.split(":"); if (p[0] === "pagar") S.fPagar = p[1]; else S.fReceber = p[1]; draw(true); return; }
      var rk = b.getAttribute("data-rank"); if (rk) { S.rankBy = rk; draw(true); return; }
      var mf = b.getAttribute("data-mgf"); if (mf) { S.mgF = mf; draw(true); return; }
      var cf = b.getAttribute("data-cpf"); if (cf) { S.cpF = cf; draw(true); return; }
      var act = b.getAttribute("data-act"); if (!act) return;
      var id = b.getAttribute("data-id");
      try {
        if (act === "seed") { b.disabled = true; await seed(); toast("Dados de exemplo carregados"); }
        else if (act === "unseed") { if (!confirm("Apagar todos os dados de exemplo? Os dados que você lançou continuam.")) return; await unseed(); toast("Dados de exemplo apagados"); }
        else if (act === "editMes") { S.editMes = id; draw(true); window.scrollTo({ top: 0 }); }
        else if (act === "cancelMes") { S.editMes = null; draw(true); }
        else if (act === "delMes") { if (!confirm("Excluir o mês " + monthLabel(id, true) + "?")) return; await db.collection("meses").doc(id).delete(); toast("Mês excluído"); }
        else if (act === "quitar") { await db.collection("contas").doc(id).update({ pago: true, pagoEm: today() }); toast("Baixa registrada"); }
        else if (act === "reabrir") { await db.collection("contas").doc(id).update({ pago: false, pagoEm: "" }); toast("Conta reaberta"); }
        else if (act === "delConta") { if (!confirm("Excluir esta conta?")) return; await db.collection("contas").doc(id).delete(); toast("Conta excluída"); }
        else if (act === "stk" || act === "stkSet") {
          var k = b.getAttribute("data-k").split("|"), pr = products().filter(function (x) { return x.id === k[0]; })[0]; if (!pr) return;
          var cur = (pr.variants.filter(function (v) { return v.id === k[1]; })[0] || {}).stock || 0, nv;
          if (act === "stk") nv = Math.max(0, cur + Number(b.getAttribute("data-d")));
          else { var ans = prompt("Estoque de " + pr.name + ":", String(cur)); if (ans == null) return; nv = Math.max(0, Math.round(num(ans))); }
          store.getState().upsertProduct(Object.assign({}, pr, { variants: pr.variants.map(function (v) { return v.id === k[1] ? Object.assign({}, v, { stock: nv }) : v; }) }));
        }
        else if (act === "delProd") { var pp = products().filter(function (x) { return x.id === id; })[0]; if (!pp || !confirm("Retirar \"" + pp.name + "\" da loja do site?")) return; store.getState().deleteProduct(id); toast("Produto retirado do site"); }
        else if (act === "ai") { runAI(); }
        else if (act === "aplicarPreco") { var fv = findVar(b.getAttribute("data-k")); if (!fv) return; var np = precoRedondo(num(b.getAttribute("data-v"))); if (!confirm("Mudar o preço de " + fv.p.name + " " + fv.v.label + " de " + money(fv.v.price) + " para " + money(np) + " na loja?")) return; store.getState().upsertProduct(Object.assign({}, fv.p, { variants: fv.p.variants.map(function (v) { return v.id === fv.v.id ? Object.assign({}, v, { price: np }) : v; }) })); toast("Preço atualizado na loja"); }
        else if (act === "gerarPC") { await gerarPC(); }
        else if (act === "enviado") { await db.collection("compras").doc(id).update({ status: "Enviado" }); toast("Pedido marcado como enviado"); }
        else if (act === "fornecedor") { var pcf = S.compras.filter(function (x) { return x.id === id; })[0]; var nf = prompt("Nome do fornecedor:", pcf ? pcf.fornecedor : ""); if (nf && nf.trim()) await db.collection("compras").doc(id).update({ fornecedor: nf.trim() }); }
        else if (act === "delPC") { if (!confirm("Excluir este pedido de compra?")) return; await db.collection("compras").doc(id).delete(); toast("Pedido de compra excluído"); }
        else if (act === "copiarPC") { var pc = S.compras.filter(function (x) { return x.id === id; })[0]; if (!pc) return; var txt = "Pedido de compra " + pc.numero + " – Barrado Treze Tintas\nFornecedor: " + pc.fornecedor + "\n\n" + (pc.itens || []).map(function (l) { return "• " + l.qtd + "x " + l.nome + " " + l.emb; }).join("\n") + "\n\nTotal estimado: " + money(totalPC(pc)); try { await navigator.clipboard.writeText(txt); toast("Pedido copiado. Cole no WhatsApp ou e-mail do fornecedor."); } catch (x) { prompt("Copie o pedido:", txt); } }
        else if (act === "receber") { await receberPC(id); }
      } catch (err) { toast("Não foi possível salvar. Tente de novo."); if (window.console) console.error(err); }
    });
    box.addEventListener("change", function (e) {
      var c = e.target.getAttribute && e.target.getAttribute("data-cmp");
      if (c) { if (c === "A") S.cmpA = e.target.value; else S.cmpB = e.target.value; e.target.blur(); draw(true); return; }
      var t = e.target, kc = t.getAttribute("data-cost"), km = t.getAttribute("data-min"), ks = t.getAttribute("data-sel"), kq = t.getAttribute("data-qtd");
      if (kc || km) { var key = kc || km, cur = S.custos[key] || {}; var doc = { custo: cur.custo != null ? cur.custo : "", minimo: cur.minimo != null ? cur.minimo : "", exemplo: false }; if (kc) doc.custo = t.value.trim() ? num(t.value) : ""; else doc.minimo = t.value.trim() ? Math.max(0, Math.round(num(t.value))) : ""; db.collection("custos").doc(key).set(doc).then(function () { toast(kc ? "Custo salvo" : "Mínimo salvo"); }, function () { toast("Não foi possível salvar."); }); return; }
      if (ks) { var qi = box.querySelector('[data-qtd="' + ks + '"]'); if (t.checked) S.sel[ks] = Math.max(1, Math.round(num(qi && qi.value) || 1)); else delete S.sel[ks]; selCount(); return; }
      if (kq) { var n = Math.max(0, Math.round(num(t.value))); var cb = box.querySelector('[data-sel="' + kq + '"]'); if (n > 0) { S.sel[kq] = n; if (cb) cb.checked = true; } else { delete S.sel[kq]; if (cb) cb.checked = false; } selCount(); }
    });
    function selCount() { var n = Object.keys(S.sel).filter(function (k) { return S.sel[k] > 0; }).length; var el = box.querySelector("[data-nsel]"); if (el) el.textContent = n; var bt = box.querySelector('[data-act="gerarPC"]'); if (bt) bt.disabled = !n; }
    box.addEventListener("toggle", function (e) { var d = e.target; if (d && d.getAttribute && d.getAttribute("data-pc")) S.open[d.getAttribute("data-pc")] = d.open; }, true);
    box.addEventListener("input", function (e) {
      if (e.target.getAttribute("data-c")) { S.cv[e.target.getAttribute("data-c")] = e.target.value; calc(); }
      if (e.target.getAttribute("data-q") === "mg") { S.mgQ = e.target.value; var pm = e.target.selectionStart; draw(true); var nm = box.querySelector('[data-q="mg"]'); if (nm) { nm.focus(); try { nm.setSelectionRange(pm, pm); } catch (x) {} } return; }
      if (e.target.getAttribute("data-q") === "est") { S.estQ = e.target.value; var pos = e.target.selectionStart; draw(true); var n = box.querySelector('[data-q="est"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
    });
    box.addEventListener("submit", async function (e) {
      e.preventDefault();
      var f = e.target, t = f.getAttribute("data-form"), fd = new FormData(f), btn = f.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        if (t === "mes") {
          var mid = String(fd.get("id") || ""); if (!/^\d{4}-\d{2}$/.test(mid)) throw new Error("mes");
          await db.collection("meses").doc(mid).set({ fat: num(fd.get("fat")), cmv: num(fd.get("cmv")), desp: num(fd.get("desp")), exemplo: false });
          if (S.editMes && S.editMes !== mid) await db.collection("meses").doc(S.editMes).delete();
          S.editMes = null; toast("Mês salvo"); f.reset(); document.activeElement && document.activeElement.blur(); draw(true);
        } else if (t === "conta") {
          var tipo = f.getAttribute("data-tipo"), parc = Math.max(1, Number(fd.get("parc")) || 1), total = num(fd.get("valor")), venc = String(fd.get("venc"));
          if (!total || !venc) throw new Error("val");
          var base = Math.floor(total / parc * 100) / 100;
          for (var i = 0; i < parc; i++) {
            var d = new Date(venc + "T12:00:00"); d.setMonth(d.getMonth() + i);
            var val = i === parc - 1 ? Math.round((total - base * (parc - 1)) * 100) / 100 : base;
            await db.collection("contas").add({ tipo: tipo, desc: String(fd.get("desc")).trim() + (parc > 1 ? " (" + (i + 1) + "/" + parc + ")" : ""), pessoa: String(fd.get("pessoa")).trim(), tel: String(fd.get("tel") || "").trim(), cat: String(fd.get("cat")), valor: val, venc: ymd(d), pago: false, pagoEm: "", exemplo: false, criado: new Date().toISOString() });
          }
          toast(parc > 1 ? parc + " parcelas adicionadas" : "Conta adicionada"); f.reset(); document.activeElement && document.activeElement.blur(); draw(true);
        } else if (t === "cfg") {
          var cur = Object.assign({}, cfg()); ["imp", "cartao", "com", "alvo", "minimo", "cobertura"].forEach(function (k) { if (fd.has(k)) cur[k] = Math.max(0, num(fd.get(k))); });
          cur.cobertura = Math.max(1, Math.round(cur.cobertura)); cur.minimo = Math.round(cur.minimo);
          await db.doc("config/geral").set(cur); toast("Parâmetros salvos"); document.activeElement && document.activeElement.blur();
        } else if (t === "prod") {
          var name = String(fd.get("name")).trim(), brand = String(fd.get("brand")).trim(), kind = String(fd.get("kind")), emb = String(fd.get("emb"));
          var slug = (brand + "-" + name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          var variant = emb === "un" ? { id: "un", label: "Unidade", liters: 0, price: num(fd.get("price")), stock: Math.max(0, Math.round(num(fd.get("stock")))) } : { id: emb, label: emb === "0.9" ? "900ml" : emb === "3.6" ? "3,6L" : "18L", liters: Number(emb), price: num(fd.get("price")), stock: Math.max(0, Math.round(num(fd.get("stock")))) };
          var tint = kind === "tinta" || kind === "esmalte";
          store.getState().upsertProduct({ id: "p-" + slug + "-" + Date.now().toString(36), slug: slug, name: name, brand: brand, line: name.split(" ")[0], kind: kind, description: name + " " + brand + ".", environment: "Interno/Externo", finish: tint ? "Fosco" : "—", surfaces: tint ? ["Alvenaria"] : [], coverage: tint ? 10 : 0, variants: [variant], tintable: tint, featured: false, rating: 4.8, createdAt: new Date().toISOString() });
          toast("Produto adicionado ao site"); f.reset(); document.activeElement && document.activeElement.blur(); draw(true);
        }
      } catch (err) { toast("Confira os campos e tente de novo."); if (window.console) console.error(err); }
      finally { if (btn) btn.disabled = false; }
    });

    async function runAI() {
      if (!sample || S.ai.busy) return;
      S.ai = { busy: true, text: "", err: "" }; draw(true);
      var prompt = "Você é um analista financeiro de varejo que assessora uma loja de tintas familiar em Ribeirão Preto (Barrado Treze Tintas). " +
        "Com base APENAS nos dados abaixo (JSON), escreva em português do Brasil um parecer curto e prático para o dono da loja: " +
        "1) Situação geral em 2 frases; 2) Três pontos de atenção com números; 3) Três ações recomendadas para os próximos 30 dias; 4) Uma oportunidade de venda. " +
        "Use títulos simples, frases curtas, sem markdown de tabela, sem inventar dados que não estão no JSON.\n\nDADOS:\n" + JSON.stringify(resumo());
      try {
        var r = await sample(prompt, { modelTier: "default", onText: function (x) { S.ai.text = x.text; var el = box.querySelector("[data-ai]"); if (el) el.textContent = x.text; else { draw(true); var e2 = box.querySelector("[data-ai]"); if (e2) e2.textContent = x.text; } } });
        S.ai = { busy: false, text: r.text, err: "" };
      } catch (err) { S.ai = { busy: false, text: S.ai.text, err: err && err.code === "rate_limited" ? "Muitas análises seguidas. Tente de novo em alguns minutos." : "Não foi possível gerar o parecer agora." }; }
      draw(true); var el = box.querySelector("[data-ai]"); if (el) el.textContent = S.ai.text;
    }

    async function gerarPC() {
      var keys = Object.keys(S.sel).filter(function (k) { return S.sel[k] > 0 && findVar(k); }); if (!keys.length) return;
      var grupos = {};
      keys.forEach(function (k) { var fv = findVar(k); (grupos[fv.p.brand] = grupos[fv.p.brand] || []).push({ pid: fv.p.id, vid: String(fv.v.id), nome: fv.p.name, emb: fv.v.label, marca: fv.p.brand, qtd: S.sel[k], custo: custoDe(fv.p, fv.v) || 0 }); });
      var n = Math.max.apply(null, S.compras.map(function (c) { return parseInt(String(c.numero || "").replace(/\D/g, ""), 10) || 0; }).concat([0]));
      var marcas = Object.keys(grupos);
      for (var i = 0; i < marcas.length; i++) { n++; await db.collection("compras").add({ numero: "PC-" + ("000" + n).slice(-4), fornecedor: marcas[i], itens: grupos[marcas[i]], status: "Rascunho", criado: today(), recebidoEm: "", exemplo: false }); }
      S.sel = {}; S.cpF = "pedido"; toast(marcas.length + " pedido(s) de compra criado(s)"); draw(true);
    }
    async function receberPC(id) {
      var pc = S.compras.filter(function (x) { return x.id === id; })[0]; if (!pc) return;
      var itens = pc.itens || [], tot = sum(itens, function (l) { return l.qtd || 0; });
      if (!confirm("Dar entrada de " + tot + " unidade(s) do pedido " + pc.numero + " no estoque da loja?")) return;
      itens.forEach(function (l) { var pr = products().filter(function (x) { return x.id === l.pid; })[0]; if (!pr) return; store.getState().upsertProduct(Object.assign({}, pr, { variants: pr.variants.map(function (v) { return String(v.id) === String(l.vid) ? Object.assign({}, v, { stock: (v.stock || 0) + (l.qtd || 0) }) : v; }) })); });
      for (var i = 0; i < itens.length; i++) { var l = itens[i]; if (l.custo > 0) { var key = l.pid + "__" + l.vid, cur = S.custos[key] || {}; await db.collection("custos").doc(key).set({ custo: l.custo, minimo: cur.minimo != null ? cur.minimo : "", exemplo: false }); } }
      await db.collection("compras").doc(id).update({ status: "Recebido", recebidoEm: today() });
      var total = totalPC(pc);
      if (total > 0 && confirm("Estoque atualizado. Lançar " + money(total) + " em Contas a pagar, com vencimento em 30 dias?")) {
        await db.collection("contas").add({ tipo: "pagar", desc: "Compra " + pc.numero, pessoa: pc.fornecedor, tel: "", cat: "Fornecedor de tintas", valor: Math.round(total * 100) / 100, venc: addDays(today(), 30), pago: false, pagoEm: "", exemplo: !!pc.exemplo, criado: new Date().toISOString() });
      }
      toast("Mercadoria recebida e estoque atualizado");
    }
    async function seed() {
      var now = new Date(), cur = ym(now);
      var saz = [0.82, 0.8, 0.9, 0.93, 0.95, 0.9, 0.92, 1.0, 1.04, 1.12, 1.22, 1.3];
      for (var i = 11; i >= 0; i--) {
        var id = shiftMonth(cur, -i), m = +id.split("-")[1] - 1;
        var fat = Math.round(118000 * saz[m] * (1 + ((i * 37) % 9 - 4) / 100));
        var cmv = Math.round(fat * (0.57 + ((i * 13) % 5) / 100));
        var desp = Math.round(23500 + ((i * 53) % 7) * 650);
        if (id === cur) { fat = Math.round(fat * 0.62); cmv = Math.round(fat * 0.58); desp = Math.round(desp * 0.7); }
        await db.collection("meses").doc(id).set({ fat: fat, cmv: cmv, desp: desp, exemplo: true });
      }
      var rows = stockRows();
      for (var r = 0; r < rows.length; r++) { var rr = rows[r]; await db.collection("custos").doc(vkey(rr.p, rr.v)).set({ custo: Math.round(num(rr.v.price) * (0.54 + ((r * 7) % 29) / 100) * 100) / 100, minimo: "", exemplo: true }); }
      var sv = rows.filter(function (x) { return x.p.brand === "Suvinil" && x.v.id !== "un"; }).slice(0, 2);
      if (sv.length) await db.collection("compras").add({ numero: "PC-0001", fornecedor: "Suvinil (distribuidor)", itens: sv.map(function (x) { return { pid: x.p.id, vid: String(x.v.id), nome: x.p.name, emb: x.v.label, marca: x.p.brand, qtd: 12, custo: Math.round(num(x.v.price) * 0.6 * 100) / 100 }; }), status: "Enviado", criado: addDays(today(), -3), recebidoEm: "", exemplo: true });
      var t = today();
      var C = [
        ["pagar", "Nota Suvinil – reposição de látex", "Suvinil (distribuidor)", "", "Fornecedor de tintas", 18450, 5],
        ["pagar", "Nota Sherwin-Williams – NovaCor", "Sherwin-Williams", "", "Fornecedor de tintas", 12680, 12],
        ["pagar", "Aluguel da filial", "Imobiliária", "", "Aluguel", 6800, 2],
        ["pagar", "Energia elétrica – matriz", "CPFL", "", "Energia e água", 1460, -3],
        ["pagar", "Folha de pagamento", "Funcionários", "", "Folha de pagamento", 14200, 13],
        ["pagar", "Simples Nacional", "Receita Federal", "", "Impostos", 7300, 20],
        ["pagar", "Anúncios Instagram", "Meta", "", "Marketing", 900, -18, true],
        ["receber", "Venda a prazo – obra Jd. Sumaré", "Construtora Alvorada", "16999990001", "Obra / empreiteira", 9850, -45],
        ["receber", "Fachada residencial (2/3)", "Carlos Menezes", "16999990002", "Venda a prazo", 2140, -12],
        ["receber", "Pintura condomínio", "Condomínio Vila Rica", "16999990003", "Boleto", 7400, 9],
        ["receber", "Cartão parcelado – dezembro", "Operadora de cartão", "", "Cartão a receber", 15800, 3],
        ["receber", "Reforma loja centro", "Pintor Rogério", "16999990004", "Venda a prazo", 1280, -73],
        ["receber", "Cheque pré-datado", "Ana Paula Souza", "16999990005", "Cheque", 860, 21],
        ["receber", "Kit pintura apartamento", "Marcos Lima", "16999990006", "Venda a prazo", 640, -30, true]
      ];
      for (var j = 0; j < C.length; j++) {
        var c = C[j], v = addDays(t, c[6]);
        await db.collection("contas").add({ tipo: c[0], desc: c[1], pessoa: c[2], tel: c[3], cat: c[4], valor: c[5], venc: v, pago: !!c[7], pagoEm: c[7] ? v : "", exemplo: true, criado: new Date().toISOString() });
      }
    }
    async function unseed() {
      var ms = S.meses.filter(function (m) { return m.exemplo; }), cs = S.contas.filter(function (c) { return c.exemplo; });
      for (var i = 0; i < ms.length; i++) await db.collection("meses").doc(ms[i].id).delete();
      for (var j = 0; j < cs.length; j++) await db.collection("contas").doc(cs[j].id).delete();
      var ks = Object.keys(S.custos).filter(function (k) { return S.custos[k].exemplo; });
      for (var a = 0; a < ks.length; a++) await db.collection("custos").doc(ks[a]).delete();
      var pcs = S.compras.filter(function (c) { return c.exemplo; });
      for (var b2 = 0; b2 < pcs.length; b2++) await db.collection("compras").doc(pcs[b2].id).delete();
    }
  }

  window.BarradoGestao = { mount: mount };
})();
