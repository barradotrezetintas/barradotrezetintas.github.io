/* Barrado Treze — pedidos no banco do artefato (claude.ai).
   - Dentro do artefato, com a conta do proprietário: cada pedido/orçamento criado no site (checkout, simulador,
     calculadora) é gravado em db "pedidos/<id>", e o admin recebe os pedidos do banco em qualquer aparelho.
     Mudança de status/exclusão no admin volta para o banco (sincronização em 3 vias, sem sobrescrever o que é mais novo).
   - Em /admin/pedidos/: "Registrar pedido do WhatsApp" (cola a mensagem que o cliente enviou pelo checkout do site público)
     e "Remover pedidos de exemplo".
   - Fora do artefato (site público) ou sem ser proprietário: não faz nada. Nenhuma senha, nenhum atalho de desenvolvimento. */
(function () {
  "use strict";
  if (window.__btLojaDb) return; window.__btLojaDb = 1;
  var SEED = /^o-seed-/;
  var SYNC_KEY = "bt-pedidos-sync-v1";
  var isAdminPedidos = /\/admin\/pedidos\/?(index\.html)?$/.test(location.pathname);

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function waitFor(fn, ms, step) { var t0 = Date.now(); for (;;) { var v; try { v = fn(); } catch (e) { v = null; } if (v) return v; if (Date.now() - t0 > ms) return null; await sleep(step || 200); } }
  function webpackRequire() {
    var r = null, q = self.webpackChunk_N_E;
    if (!q || q.push === Array.prototype.push) return null; // runtime do webpack ainda não carregou
    try { q.push([["bt-db-" + Date.now() + Math.random()], {}, function (x) { r = x; }]); } catch (e) { return null; }
    return r;
  }
  function plain(o) { return JSON.parse(JSON.stringify(o)); }
  function readMap() { try { return JSON.parse(localStorage.getItem(SYNC_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function writeMap(m) { try { localStorage.setItem(SYNC_KEY, JSON.stringify(m)); } catch (e) {} }
  function sig(o) { return (o.status || "") + "|" + (o.total || 0) + "|" + ((o.lines || []).length); }

  (async function boot() {
    var req = await waitFor(function () { var r = webpackRequire(); return r && r.m && r.m[68683] && r.m[59625] && r.m[89134] && r.m[2265] && r(68683) ? r : null; }, 20000, 250);
    if (!req) return;
    var mod = req(68683), store = mod && mod.s;
    if (!store || !store.getState || !store.persist) return;
    if (!store.persist.hasHydrated()) await new Promise(function (res) { var un = store.persist.onFinishHydration(function () { un(); res(); }); setTimeout(res, 15000); });
    var util = null; try { util = req(93448); } catch (e) {}

    var cl = await waitFor(function () { return window.claude && typeof window.claude.use === "function" ? window.claude : null; }, 20000, 250);
    if (!cl) return; // site público: sem runtime do artefato
    var user = null, owner = false;
    try { user = await cl.use("user"); owner = user ? !!(await user.isOwner()) : false; } catch (e) { owner = false; }
    if (!owner) return; // só o proprietário lê e grava no banco (regras do artefato)
    var db = null; try { db = await cl.use("db"); } catch (e) { db = null; }

    if (isAdminPedidos) mountTools(store, util, !!db);
    if (!db) return;
    sync(store, db);
  })();

  /* ---------- sincronização de pedidos ---------- */
  function sync(store, db) {
    var map = readMap();            // id -> assinatura do último estado comum (local = banco)
    var remote = null;              // id -> pedido no banco (só depois da 1ª leitura do servidor)
    var applying = false, queue = [], busy = false;

    function enqueue(job) { queue.push(job); pump(); }
    async function pump() {
      if (busy) return; busy = true;
      while (queue.length) {
        var job = queue.shift();
        try { await job(); } catch (e) { console.warn("[pedidos] falha ao gravar no banco:", e && (e.code || e.message)); }
      }
      busy = false;
    }
    function push(o) {
      var data = plain(o); data.syncedAt = new Date().toISOString();
      enqueue(async function () { await db.doc("pedidos/" + o.id).set(data); map[o.id] = sig(o); writeMap(map); });
    }
    function del(id) { enqueue(async function () { await db.doc("pedidos/" + id).delete(); delete map[id]; writeMap(map); }); }

    function reconcile() {
      if (!remote) return;
      var local = store.getState().orders || [], byId = {}, changed = false, out = [];
      local.forEach(function (o) { byId[o.id] = o; });
      // 1) pedidos locais
      local.forEach(function (o) {
        if (SEED.test(o.id)) { out.push(o); return; }
        var r = remote[o.id], base = map[o.id];
        if (!r) {
          if (base !== undefined) { changed = true; delete map[o.id]; return; } // apagado em outro aparelho
          out.push(o); push(o); return;                                          // novo aqui
        }
        var ls = sig(o), rs = sig(r);
        if (ls === rs) { map[o.id] = ls; out.push(o); return; }
        if (base === ls) { changed = true; out.push(strip(r)); map[o.id] = rs; return; } // mudou só no banco
        out.push(o); push(o);                                                             // mudou aqui (ou nos dois: vale o daqui)
      });
      // 2) pedidos que só existem no banco
      Object.keys(remote).forEach(function (id) {
        if (byId[id]) return;
        if (deletedHere[id]) return; // exclusão daqui ainda a caminho do banco
        out.push(strip(remote[id])); map[id] = sig(remote[id]); changed = true;
      });
      writeMap(map);
      if (changed) {
        out.sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
        applying = true; try { store.setState({ orders: out }); } finally { applying = false; }
      }
    }
    function strip(r) { var o = Object.assign({}, r); delete o.syncedAt; return o; }

    var deletedHere = {};
    var prev = (store.getState().orders || []).slice();
    store.subscribe(function (st) {
      var cur = st.orders || [];
      if (cur === prev) return;
      var before = prev; prev = cur;
      if (applying || !remote) return;
      var had = {}; before.forEach(function (o) { had[o.id] = 1; });
      // "Restaurar padrão" troca a lista inteira pelos exemplos: isso nunca apaga pedidos reais do banco.
      if (cur.some(function (o) { return SEED.test(o.id) && !had[o.id]; })) { reconcile(); return; }
      var ids = {}; cur.forEach(function (o) { ids[o.id] = 1; });
      before.forEach(function (o) { if (!ids[o.id] && !SEED.test(o.id) && map[o.id] !== undefined) { deletedHere[o.id] = 1; del(o.id); } });
      cur.forEach(function (o) { if (!SEED.test(o.id) && map[o.id] !== sig(o)) push(o); });
    });

    var timer = setTimeout(function () { if (!remote) console.warn("[pedidos] o banco não respondeu em 10 s; os pedidos seguem salvos neste aparelho."); }, 10000);
    db.collection("pedidos").onSnapshot(function (snap) {
      if (snap.metadata && snap.metadata.fromCache && !remote) return; // espera a resposta do servidor antes de reconciliar
      clearTimeout(timer);
      var m = {}; snap.docs.forEach(function (d) { var o = Object.assign({}, d.data()); o.id = d.id; m[d.id] = o; });
      remote = m; reconcile();
    }, function (e) { clearTimeout(timer); console.warn("[pedidos] leitura do banco recusada:", e && (e.code || e.message)); });
  }

  /* ---------- /admin/pedidos/: registrar pedido do WhatsApp ---------- */
  function money(s) { var m = String(s || "").match(/R\$\s*([\d.]+,\d{2})/); return m ? Math.round(parseFloat(m[1].replace(/\./g, "").replace(",", ".")) * 100) / 100 : 0; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

  function parseMessage(text, st, util) {
    var t = String(text || "").replace(/\r/g, "").replace(/\*/g, "");
    var lines = t.split("\n").map(function (l) { return l.trim(); });
    var get = function (re) { for (var i = 0; i < lines.length; i++) { var m = lines[i].match(re); if (m) return m[1].trim(); } return ""; };
    var protocolo = get(/^Protocolo:\s*(BT-\d+)/i);
    var items = [], cur = null;
    lines.forEach(function (l) {
      var m = l.match(/^(\d+)\.\s+(.+)$/);
      if (m) { cur = { title: m[2].trim(), qty: 1, variantLabel: "", finish: "", subtotal: 0 }; items.push(cur); return; }
      if (!cur) return;
      var q = l.match(/(\d+)\s*x\s+(.+?)(?:\s+·\s+(.+))?$/);
      if (/^\S*\s*Cor:/.test(l) || /Cor:\s/.test(l)) {
        var c = l.replace(/^.*?Cor:\s*/, "").match(/^(.+?)\s+—\s+(.+?)\s+\((#[0-9a-fA-F]{6})\)/);
        if (c) { cur.colorName = c[1]; cur.colorCode = c[2]; cur.colorHex = c[3]; }
        return;
      }
      if (/R\$\s*[\d.]+,\d{2}/.test(l) && !/Total|Litragem/i.test(l)) { cur.subtotal = money(l); return; }
      if (q && !cur.variantLabel) { cur.qty = parseInt(q[1], 10) || 1; cur.variantLabel = q[2].trim(); cur.finish = (q[3] || "").trim(); }
    });
    var cliente = get(/^Cliente:\s*(.+)$/i), nome = cliente, fone = "";
    if (cliente.indexOf("·") >= 0) { nome = cliente.split("·")[0].trim(); fone = cliente.split("·").slice(1).join("·").trim(); }
    var entregaTxt = get(/Entrega:\s*(.+)$/i), cep = "";
    var mc = entregaTxt.match(/\(CEP\s*([^)]+)\)/); if (mc) { cep = mc[1].trim(); entregaTxt = entregaTxt.replace(mc[0], "").trim(); }
    var labels = (util && util.rK) || {}, delivery = "entrega-rp";
    Object.keys(labels).forEach(function (k) { if (labels[k] === entregaTxt) delivery = k; });
    var total = money(get(/Total estimado:\s*(.+)$/i));
    var products = st.products || [];
    var outLines = items.map(function (it) {
      var p = products.find(function (p) { return (p.brand + " " + p.name) === it.title || p.name === it.title; });
      var v = p && (p.variants || []).find(function (v) { return v.label === it.variantLabel; });
      return {
        productId: p ? p.id : "", productName: p ? p.name : it.title, brand: p ? p.brand : "",
        variantLabel: it.variantLabel || "—", liters: v ? v.liters : 0,
        colorName: it.colorName, colorCode: it.colorCode, colorHex: it.colorHex,
        qty: it.qty, unitPrice: it.qty ? Math.round(it.subtotal / it.qty * 100) / 100 : it.subtotal
      };
    });
    if (!total) total = Math.round(outLines.reduce(function (s, l) { return s + l.qty * l.unitPrice; }, 0) * 100) / 100;
    return {
      ok: !!(protocolo && outLines.length),
      order: {
        id: "o-wa-" + hash(t), number: protocolo || "", type: "pedido", channel: "WhatsApp", status: "Novo",
        customer: { name: nome || "Cliente via WhatsApp", phone: fone || "—", address: get(/^Endereço:\s*(.+)$/i) || undefined },
        delivery: delivery, shipping: 0, payment: get(/^Pagamento:\s*(.+)$/i) || undefined,
        notes: cep ? "CEP " + cep : undefined, lines: outLines, total: total, createdAt: new Date().toISOString()
      }
    };
  }

  function mountTools(store, util, hasDb) {
    if (document.getElementById("bt-wa-imp")) return;
    var css = document.createElement("style");
    css.textContent =
      "#bt-wa-imp{position:fixed;right:20px;bottom:20px;z-index:30;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}" +
      "#bt-wa-imp button{min-height:44px;padding:0 18px;border-radius:999px;border:0;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px -12px rgba(14,32,76,.55)}" +
      ".bt-wi-p{background:#0e204c;color:#fff}.bt-wi-s{background:#fff;color:#0e204c;box-shadow:inset 0 0 0 1px rgba(14,32,76,.2),0 10px 30px -12px rgba(14,32,76,.35)!important}" +
      "#bt-wi-dlg{border:0;border-radius:24px;padding:0;width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 24px);box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font-family:Inter,system-ui,sans-serif;color:#14161b}" +
      "#bt-wi-dlg::backdrop{background:rgba(14,32,76,.45)}#bt-wi-dlg form{padding:24px;display:grid;gap:14px}" +
      "#bt-wi-dlg h2{margin:0;font-size:20px;font-weight:800}#bt-wi-dlg p{margin:0;font-size:14px;line-height:1.5;color:#575b63}" +
      "#bt-wi-dlg textarea{width:100%;min-height:180px;padding:12px 14px;border-radius:12px;border:1px solid rgba(20,22,27,.15);font:13px/1.5 ui-monospace,monospace;resize:vertical;box-sizing:border-box}" +
      "#bt-wi-dlg textarea:focus{outline:2px solid #0e204c;outline-offset:1px}" +
      "#bt-wi-pv{font-size:13px;line-height:1.55;background:#f6f5f2;border-radius:12px;padding:12px 14px;white-space:pre-wrap}" +
      "#bt-wi-pv.err{background:#fef2f2;color:#b91c1c}#bt-wi-dlg .row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}" +
      "#bt-wi-dlg .row button{min-height:44px;padding:0 18px;border-radius:999px;border:0;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}" +
      "#bt-wi-dlg .row button[disabled]{opacity:.45;cursor:not-allowed}" +
      "html.bt-wi-pad body{padding-bottom:96px}" +
      "@media (max-width:640px){#bt-wa-imp{left:12px;right:12px;bottom:12px;flex-wrap:nowrap}#bt-wa-imp button{flex:1 1 0;min-width:0;padding:0 10px;font-size:13px;line-height:1.15}html.bt-wi-pad body{padding-bottom:84px}}";
    document.head.appendChild(css);

    var bar = document.createElement("div"); bar.id = "bt-wa-imp";
    var bSeed = document.createElement("button"); bSeed.type = "button"; bSeed.className = "bt-wi-s";
    var bImp = document.createElement("button"); bImp.type = "button"; bImp.className = "bt-wi-p"; bImp.textContent = "+ Registrar pedido do WhatsApp";
    bar.appendChild(bSeed); bar.appendChild(bImp); document.body.appendChild(bar); document.documentElement.classList.add("bt-wi-pad");

    function seeds() { return (store.getState().orders || []).filter(function (o) { return SEED.test(o.id); }).length; }
    function paintSeed() { var n = seeds(); bSeed.hidden = !n; bSeed.textContent = "Remover " + n + " pedido" + (n > 1 ? "s" : "") + " de exemplo"; }
    paintSeed(); store.subscribe(paintSeed);
    bSeed.addEventListener("click", function () {
      var n = seeds(); if (!n) return;
      if (!window.confirm("Remover os " + n + " pedidos de exemplo? Os pedidos reais não são afetados.")) return;
      store.setState({ orders: (store.getState().orders || []).filter(function (o) { return !SEED.test(o.id); }) });
    });

    var dlg = document.createElement("dialog"); dlg.id = "bt-wi-dlg"; dlg.setAttribute("aria-labelledby", "bt-wi-t");
    dlg.innerHTML = '<form method="dialog"><h2 id="bt-wi-t">Registrar pedido do WhatsApp</h2>' +
      '<p>Cole a mensagem que o cliente enviou pelo site (ela começa com "Olá, Barrado Treze Tintas!" e traz o protocolo BT-…). O pedido entra na lista com status Novo' + (hasDb ? " e fica salvo no banco da plataforma." : ".") + '</p>' +
      '<label for="bt-wi-tx" style="font-size:13px;font-weight:600">Mensagem do cliente</label><textarea id="bt-wi-tx" spellcheck="false"></textarea>' +
      '<div id="bt-wi-pv" role="status" aria-live="polite">Cole a mensagem para ver o resumo.</div>' +
      '<div class="row"><button type="button" class="bt-wi-s" value="cancel" id="bt-wi-c">Cancelar</button><button type="button" class="bt-wi-p" id="bt-wi-ok" disabled>Registrar pedido</button></div></form>';
    document.body.appendChild(dlg);
    var tx = dlg.querySelector("#bt-wi-tx"), pv = dlg.querySelector("#bt-wi-pv"), ok = dlg.querySelector("#bt-wi-ok"), parsed = null;
    var fmt = (util && util.xO) || function (v) { return "R$ " + Number(v).toFixed(2).replace(".", ","); };
    function preview() {
      var v = tx.value.trim();
      if (!v) { parsed = null; ok.disabled = true; pv.className = ""; pv.textContent = "Cole a mensagem para ver o resumo."; return; }
      parsed = parseMessage(v, store.getState(), util);
      if (!parsed.ok) { ok.disabled = true; pv.className = "err"; pv.textContent = "Não reconheci um pedido nesta mensagem: falta o protocolo (BT-…) ou a lista de produtos."; return; }
      var o = parsed.order, dup = (store.getState().orders || []).some(function (x) { return x.id === o.id; });
      pv.className = dup ? "err" : "";
      pv.textContent = (dup ? "Este pedido já foi registrado.\n\n" : "") +
        o.number + " · " + o.customer.name + (o.customer.phone !== "—" ? " · " + o.customer.phone : "") + "\n" +
        o.lines.map(function (l) { return l.qty + "x " + (l.brand ? l.brand + " " : "") + l.productName + " " + l.variantLabel + (l.colorName ? " · " + l.colorName : "") + (l.productId ? "" : "  (produto não encontrado no catálogo)"); }).join("\n") +
        "\nTotal: " + fmt(o.total) + (o.payment ? " · " + o.payment : "");
      ok.disabled = dup;
    }
    tx.addEventListener("input", preview);
    dlg.querySelector("#bt-wi-c").addEventListener("click", function () { dlg.close(); });
    ok.addEventListener("click", function () {
      if (!parsed || !parsed.ok) return;
      var o = JSON.parse(JSON.stringify(parsed.order));
      if ((store.getState().orders || []).some(function (x) { return x.id === o.id; })) return preview();
      store.getState().addOrder(o);
      dlg.close(); tx.value = ""; preview();
    });
    bImp.addEventListener("click", function () { preview(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); tx.focus(); });
  }
})();
