/* Barrado Treze — dados publicados da loja (o que o visitante vê).
   Visitante (qualquer página): lê dados/loja.json do próprio site e aplica sobre os padrões do código
   no momento em que a loja carrega os dados (antes de mostrar a vitrine), sem pulo de layout.
   Proprietário (páginas /admin/): cada mudança em produtos, preços, estoque, cores, textos e contatos da vitrine
   e banners da página inicial é publicada sozinha:
     - site oficial com o painel conectado (token do GitHub em bt-gh-token): grava dados/loja.json no repositório;
     - plataforma (claude.ai): grava no banco do artefato (site/vitrine, site/produtos, site/cores, destaques/*,
       imagens/*); a sincronização (deploy/sincronizar.sh) leva esses dados para o site oficial;
     - sem conexão: guarda neste navegador e publica assim que houver conexão.
   Pedidos, financeiro e clientes NUNCA passam por aqui: ficam só no navegador / banco privado do dono. */
(function () {
  "use strict";
  if (window.BTDados) return;
  var REL = window.__REL || "./";
  var REPO = "barradotrezetintas/barradotrezetintas.github.io", API = "https://api.github.com/repos/" + REPO;
  var ARQ = "dados/loja.json", PLATAFORMA = "https://claude.ai/artifact/399UhDMRt2GFUvostJaXRs#admin";
  var OFICIAL = /(^|\.)barradotrezetintas\.github\.io$/.test(location.hostname);
  var ADMIN = /\/admin(\/|$)/.test(location.pathname);
  var PORTAL = !!window.__btPortalOk;           // portão com senha do site oficial (banco simulado no navegador)
  var SECS = ["cms", "products", "colors"];      // partes do store do site que o visitante vê
  var K_CACHE = "bt-dados-cache-v1", K_BASE = "bt-dados-base-v1", K_PEND = "bt-dados-pend-v1", K_TOK = "bt-gh-token", K_VISTO = "bt-dados-conectar-visto";

  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function hash(o) { var s = JSON.stringify(o === undefined ? null : o), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + "." + s.length; }
  function tok() { try { return localStorage.getItem(K_TOK) || ""; } catch (e) { return ""; } }

  /* ---------- 1) leitura dos dados publicados (começa já, no <head>) ---------- */
  var pub = null;
  // Barra de anúncio desligada: some desde o primeiro quadro (sem pulo de layout quando a loja carrega os dados).
  try { var bs = document.createElement("style"); bs.textContent = "html.bt-sem-barra div.relative.z-50.bg-ink.py-2.text-center{display:none!important}"; (document.head || document.documentElement).appendChild(bs); } catch (e) {}
  function barra(j) { var off = !!(j && j.cms && j.cms.announcementOn === false) && !(ADMIN && (ls(K_PEND) || {}).cms); document.documentElement.classList.toggle("bt-sem-barra", off); document.documentElement.classList.toggle("bt-novo", !!(j && j.products)); }   // bt-novo: preços mudaram no painel, a lista pronta da página não vale
  barra(ls(K_CACHE));
  var P = (async function () {
    var j = null;
    try {
      var ac = typeof AbortController === "function" ? new AbortController() : null, t = setTimeout(function () { if (ac) ac.abort(); }, 4000);
      var r = await fetch(REL + ARQ + "?t=" + Date.now(), { cache: "no-store", signal: ac ? ac.signal : undefined });
      clearTimeout(t);
      if (r.ok) { j = await r.json(); ls(K_CACHE, j); }
    } catch (e) { j = null; }
    if (OFICIAL && ADMIN && tok()) try { var g = await Promise.race([ghGet(ARQ), sleep(5000)]); if (g && g.json) { j = g.json; ls(K_CACHE, j); } } catch (e) {}   // o Pages demora ~1 min: o dono lê direto do repositório
    if (!j) j = ls(K_CACHE);                      // sem rede: a última versão vista
    pub = j && typeof j === "object" ? j : {};
    barra(pub);
    return pub;
  })();

  /* ---------- 2) aplica no store do site antes de ele mostrar os dados ---------- */
  function wreq() {
    var r = null, q = self.webpackChunk_N_E;
    if (!q || q.push === Array.prototype.push) return null;
    try { q.push([["bt-dados-" + Date.now() + Math.random()], {}, function (x) { r = x; }]); } catch (e) { return null; }
    return r;
  }
  var store = null, req = null, applying = false;
  function pend() { return ls(K_PEND) || {}; }
  // o painel só mostra dados reais: pedidos e contagens de exemplo que vinham de fábrica saem sempre
  function semExemplo(o) {
    if (!ADMIN || !o) return o;
    if ((o.orders || []).some(function (x) { return /^o-seed-/.test(x.id); })) o.orders = o.orders.filter(function (x) { return !/^o-seed-/.test(x.id); });
    if (o.colorStats && Object.keys(o.colorStats).length) o.colorStats = {};
    return o;
  }
  function overlay(st) {
    if (!st) return st; if (!pub) return semExemplo(Object.assign({}, st));
    var pd = pend(), o = Object.assign({}, st);
    SECS.forEach(function (k) {
      if (pd[k] || pub[k] == null) return;        // mudança local ainda não publicada: vale a daqui
      o[k] = k === "cms" ? Object.assign({}, st.cms, pub.cms) : pub[k];
    });
    return semExemplo(o);
  }
  var hooked = false, hydr = null, hydrRes;
  hydr = new Promise(function (r) { hydrRes = r; });
  function hook() {
    if (hooked) return true;
    var r = wreq(); if (!r || !r.m || !r.m[68683] || !r.m[59625] || !r.m[89134] || !r.m[2265]) return false;
    var s = r(68683).s; if (!s || !s.persist) return false;
    hooked = true; req = r; store = s;
    if (ADMIN) {                                  // vale também quando "Restaurar" recria os exemplos
      var limpa = function () { var g = s.getState(); if ((g.orders || []).some(function (x) { return /^o-seed-/.test(x.id); })) { var l = semExemplo({ orders: g.orders, colorStats: g.colorStats }); s.setState({ orders: l.orders, colorStats: {} }); } };
      hydr.then(function () { limpa(); s.subscribe(function () { setTimeout(limpa, 0); }); });
    }
    var opt = s.persist.getOptions(), om = opt.merge;
    s.persist.setOptions({ merge: function (p, c) { return overlay(om(p, c)); } });
    if (s.persist.hasHydrated()) {                // já carregou (não deveria): aplica agora
      P.then(function () { applying = true; try { s.setState(overlay(s.getState())); } finally { applying = false; } hydrRes(); });
    } else {
      var orig = s.persist.rehydrate;
      s.persist.rehydrate = function () { var tarde = false, pronto = P.then(function () { if (tarde) { applying = true; try { s.setState(overlay(s.getState())); } finally { applying = false; } } });
        return (ADMIN ? P : Promise.race([pronto, sleep(1200).then(function () { if (!pub) { tarde = true; pub = ls(K_CACHE); } })])).then(function () { return orig(); }).then(function (x) { hydrRes(); return x; }); };
    }
    return true;
  }
  // Nosso "load" é registrado antes do da loja: o gancho entra antes de a loja carregar os dados.
  window.__btHook = hook;                         // o site chama logo antes de carregar os dados
  addEventListener("load", hook);
  document.addEventListener("DOMContentLoaded", hook);

  /* ---------- utilidades: base64, imagens ---------- */
  function b64(bytes) { var s = ""; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(str) { var bin = atob(String(str || "").replace(/\s/g, "")), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  async function sha(bytes) { var d = await crypto.subtle.digest("SHA-256", bytes); return Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").slice(0, 20); }
  function dataBytes(u) { var m = /^data:(image\/[a-z+.-]+);base64,(.*)$/.exec(u || ""); return m ? { tipo: m[1], bytes: unb64(m[2]) } : null; }
  // Comprime a imagem enviada (até 1600 px, WebP ~82%). Devolve data URL.
  async function comprimir(file, max, q) {
    max = max || 1600; q = q || 0.82;
    var bmp = await createImageBitmap(file), k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    var w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
    var c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    var u = c.toDataURL("image/webp", q); if (!/^data:image\/webp/.test(u)) u = c.toDataURL("image/jpeg", q);
    return u;
  }
  async function imgNome(dataUrl) { var d = dataBytes(dataUrl); if (!d) return null; return { nome: "dados/img/" + (await sha(d.bytes)) + (/webp/.test(d.tipo) ? ".webp" : /png/.test(d.tipo) ? ".png" : ".jpg"), bytes: d.bytes }; }

  /* ---------- avisos (usa o mesmo aviso do site) ---------- */
  var toastFb = null;
  function aviso(tipo, msg, desc) { var hc = document.documentElement.classList; hc.add("btd-av"); clearTimeout(aviso.t); aviso.t = setTimeout(function () { hc.remove("btd-av"); }, 5500);
    var t = null; try { t = req && req.m[14438] ? req(14438).Am : null; } catch (e) { t = null; }
    if (t) { try { (t[tipo] || t)(msg, { id: "bt-dados", description: desc, duration: tipo === "loading" ? Infinity : 5000 }); return; } catch (e) {} }
    if (!toastFb) { toastFb = document.createElement("div"); toastFb.setAttribute("role", "status"); toastFb.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147482000;max-width:min(92vw,420px);padding:12px 18px;border-radius:16px;background:#0e204c;color:#fff;font:600 14px/1.4 Inter,system-ui,sans-serif;box-shadow:0 20px 40px -18px rgba(0,0,0,.5)"; document.body.appendChild(toastFb); }
    toastFb.textContent = msg + (desc ? " — " + desc : ""); toastFb.hidden = false; clearTimeout(toastFb.t); if (tipo !== "loading") toastFb.t = setTimeout(function () { toastFb.hidden = true; }, 5000);
  }

  /* ---------- 3) proprietário: publicar mudanças ---------- */
  var mode = null, db = null, assets = null, readyRes, ready = new Promise(function (r) { readyRes = r; });
  var dq = null;                                   // banners: valor atual (lido do banco)
  async function waitClaude(ms) { var t0 = Date.now(); while (Date.now() - t0 < ms) { if (window.claude && typeof window.claude.use === "function") return window.claude; await sleep(150); } return null; }

  function base() { return ls(K_BASE) || {}; }
  function setBase(k, v) { var b = base(); b[k] = hash(v); ls(K_BASE, b); }
  function setPend(k, on) { var p = pend(); if (on) p[k] = 1; else delete p[k]; ls(K_PEND, p); paint(); }
  function nPend() { return Object.keys(pend()).length; }

  function dqValor(docs) {
    var ligado = true, cfgH = false, itens = [];
    docs.forEach(function (d) {
      if (d.id === "cfg-home" || d.id === "__config") { if (!cfgH || d.id === "cfg-home") { ligado = d.data.ligado !== false; cfgH = d.id === "cfg-home"; } return; }
      var o = Object.assign({}, d.data); o.id = d.id; itens.push(o);
    });
    itens.sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0) || (a.id < b.id ? -1 : 1); });
    return { ligado: ligado, itens: itens };
  }
  function atual(k) { return k === "destaques" ? dq : store.getState()[k]; }

  async function ghFetch(path, init) {
    init = init || {}; init.headers = Object.assign({ Authorization: "Bearer " + tok(), Accept: "application/vnd.github+json" }, init.headers || {});
    init.cache = "no-store";
    return fetch(API + path, init);
  }
  async function ghGet(arq) {
    var r = await ghFetch("/contents/" + arq + "?ref=main&t=" + Date.now());
    if (r.status === 404) return { sha: null, json: null };
    if (r.status === 401 || r.status === 403) throw { auth: 1 };
    if (!r.ok) throw { rede: 1 };
    var j = await r.json(), txt = new TextDecoder().decode(unb64(j.content || ""));
    var o = null; try { o = txt ? JSON.parse(txt) : null; } catch (e) { o = null; }
    return { sha: j.sha, json: o };
  }
  async function ghPut(arq, bytes, sha1, msg) {
    var body = { message: msg, content: b64(bytes), branch: "main" }; if (sha1) body.sha = sha1;
    var r = await ghFetch("/contents/" + arq, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.status === 401 || r.status === 403 || r.status === 404) throw { auth: 1 };
    if (r.status === 409 || r.status === 422) return "conflito";
    if (!r.ok) throw { rede: 1 };
    return "ok";
  }
  // banners: imagens enviadas (data URL) viram arquivos dados/img/<hash>.webp
  async function dqPublico(v, enviar) {
    var out = { ligado: v.ligado, itens: [] };
    for (var i = 0; i < v.itens.length; i++) {
      var d = JSON.parse(JSON.stringify(v.itens[i])), im = d.imagem;
      if (im && /^data:image\//.test(im.url || "")) {
        var n = await imgNome(im.url);
        if (n) { if (enviar) await enviar(n); d.imagem = { id: im.id || n.nome, url: n.nome }; }
      } else if (im && im.pub) d.imagem = { id: im.id, url: im.pub };
      out.itens.push(d);
    }
    return out;
  }
  var NOMES = { cms: "textos e contatos da vitrine", products: "produtos", colors: "cores", destaques: "banners" };

  async function publicarGh(secs) {
    var vals = {}, enviados = {};
    for (var i = 0; i < secs.length; i++) {
      var k = secs[i];
      if (k === "destaques") {
        vals[k] = await dqPublico(dq, async function (n) {
          if (enviados[n.nome] || (ls("bt-dados-img-v1") || {})[n.nome]) return;     // já enviada antes (o nome é o hash do conteúdo)
          var r = await ghPut(n.nome, n.bytes, null, "Imagem de banner (pelo painel)");  // "conflito" = o arquivo já existe: serve igual
          enviados[n.nome] = 1; var im = ls("bt-dados-img-v1") || {}; im[n.nome] = 1; ls("bt-dados-img-v1", im);
        });
      } else vals[k] = JSON.parse(JSON.stringify(atual(k)));
    }
    for (var t = 0; t < 6; t++) {
      var cur = await ghGet(ARQ), j = cur.json && typeof cur.json === "object" ? cur.json : {};
      j.v = 1; j.atualizado = new Date().toISOString();
      secs.forEach(function (k) { j[k] = vals[k]; });
      var res = await ghPut(ARQ, new TextEncoder().encode(JSON.stringify(j) + "\n"), cur.sha, "Atualiza " + secs.map(function (k) { return NOMES[k]; }).join(", ") + " (pelo painel)");
      if (res === "ok") { pub = j; ls(K_CACHE, j); return; }
      await sleep(400 + 600 * t);                 // outro aparelho gravou junto: lê de novo e refaz
    }
    throw { rede: 1 };
  }
  async function publicarPlat(secs) {
    for (var i = 0; i < secs.length; i++) {
      var k = secs[i]; if (k === "destaques") continue;                       // banners já vivem no banco
      await db.doc("site/" + { cms: "vitrine", products: "produtos", colors: "cores" }[k]).set({ dados: JSON.parse(JSON.stringify(atual(k))), atualizado: new Date().toISOString() });
    }
  }

  var busy = false, again = false, timer = null, tries = 0;
  function agendar(ms) { clearTimeout(timer); timer = setTimeout(flush, ms == null ? 700 : ms); }
  async function flush() {
    if (busy) { again = true; return; }
    var secs = Object.keys(pend()); if (!secs.length || !mode) return;
    if (secs.indexOf("destaques") >= 0 && !dq) return;
    if (mode === "gh" && !tok()) { paint(); conectar(false); aviso("info", "Mudança guardada neste navegador", "Para ela ir ao site, conecte este navegador (uma vez só)."); return; }
    if (mode === "gh" && navigator.onLine === false) { paint("off"); aviso("warning", "Sem internet", "A mudança ficou guardada e será publicada sozinha quando a conexão voltar."); return; }
    busy = true; paint("pub"); aviso("loading", "Publicando no site…");
    try {
      var raw = {}; secs.forEach(function (k) { raw[k] = hash(atual(k)); });
      if (mode === "gh") await publicarGh(secs); else await publicarPlat(secs);
      var b0 = base(); secs.forEach(function (k) { b0[k] = raw[k]; }); ls(K_BASE, b0);
      secs.forEach(function (k) { if (hash(atual(k)) === raw[k]) setPend(k, false); });   // mudou de novo durante o envio: continua na fila
      tries = 0;
      if (mode === "gh") { aviso("success", "Mudança publicada, aparece no site em cerca de 1 minuto"); conferir(pub && pub.atualizado); }
      else aviso("success", "Mudança salva nesta prévia", "Para mudar o site oficial, use o painel em barradotrezetintas.github.io/admin.");
    } catch (e) {
      if (e && e.auth) { try { localStorage.removeItem(K_TOK); } catch (x) {} aviso("error", "O GitHub recusou a conexão", "O código de acesso expirou ou foi revogado. Conecte de novo; a mudança continua guardada."); conectar(true); }
      else { tries++; var w = Math.min(60000, 2000 * Math.pow(2, tries - 1)); aviso("warning", "Não deu para publicar agora", "A mudança ficou guardada. Nova tentativa sozinha em " + Math.round(w / 1000) + " s."); agendar(w); }
    } finally { busy = false; paint(); if (again) { again = false; agendar(300); } }
  }
  // só diz "já está no site" depois de ler a mudança no próprio site
  var esperando = null;
  async function conferir(marca) {
    if (!marca) return; esperando = marca; paint();
    for (var t0 = Date.now(); Date.now() - t0 < 300000 && esperando === marca;) {
      await sleep(5000);
      try { var r = await fetch(REL + ARQ + "?t=" + Date.now(), { cache: "no-store" }), j = r.ok ? await r.json() : null; if (j && j.atualizado >= marca) { if (esperando === marca) { esperando = null; paint(); aviso("success", "Pronto: a mudança já está no site"); } return; } } catch (e) {}
    }
    if (esperando === marca) { esperando = null; paint(); }
  }
  addEventListener("online", function () { if (mode) agendar(200); });

  function marcar(k, v) {
    if (applying) return;
    var b = base()[k];
    if (!busy && b === hash(v)) { if (pend()[k]) setPend(k, false); return; }
    setPend(k, true); agendar();
  }

  async function iniciarDono() {
    var cl = await waitClaude(15000); if (!cl) { readyRes(); return; }
    var owner = false; try { var u = await cl.use("user"); owner = u ? !!(await u.isOwner()) : false; } catch (e) { owner = false; }
    if (!owner) { readyRes(); return; }
    try { db = await cl.use("db"); } catch (e) { db = null; }
    try { assets = await cl.use("assets"); } catch (e) { assets = null; }
    mode = PORTAL ? "gh" : (db ? "plat" : null);
    await P; await hydr;
    if (!mode || !store) { readyRes(); return; }
    var st = store.getState(), pd = pend();
    // plataforma: traz o que já está no banco (outro aparelho) antes de comparar
    if (mode === "plat") {
      var map = { cms: "vitrine", products: "produtos", colors: "cores" }, novo = {};
      for (var i = 0; i < SECS.length; i++) { var k = SECS[i]; if (pd[k]) continue; try { var s = await db.doc("site/" + map[k]).get(); if (s.exists && s.data() && s.data().dados != null) novo[k] = k === "cms" ? Object.assign({}, st.cms, s.data().dados) : s.data().dados; } catch (e) {} }
      if (Object.keys(novo).length) { applying = true; try { store.setState(novo); } finally { applying = false; } st = store.getState(); }
    }
    // defaults do código: o que difere deles e nunca foi publicado é do dono -> publica
    var def = null; try { var m = req(58597); def = { products: m.Kd, colors: m.PB, cms: m.x }; } catch (e) { def = null; }
    var b = base();
    SECS.forEach(function (k) {
      if (pd[k]) return;
      var tem = mode === "gh" ? pub && pub[k] != null : !!b[k];
      if (!tem && def && def[k] && hash(st[k]) !== hash(def[k]) && b[k] === undefined) { setPend(k, true); return; }
      setBase(k, st[k]);
    });
    var prev = {}; SECS.forEach(function (k) { prev[k] = st[k]; });
    store.subscribe(function (s2) { SECS.forEach(function (k) { if (s2[k] !== prev[k]) { prev[k] = s2[k]; marcar(k, s2[k]); } }); });

    // banners: no site oficial o banco é deste navegador -> traz os publicados antes de a gestão abrir
    if (db) {
      if (mode === "gh" && !pend().destaques && pub && pub.destaques && Array.isArray(pub.destaques.itens)) {
        try {
          var K = "bt-portal-db-v1", all = JSON.parse(localStorage.getItem(K) || "{}");
          Object.keys(all).forEach(function (p) { if (p.indexOf("destaques/") === 0) delete all[p]; });
          all["destaques/cfg-home"] = { config: true, ligado: pub.destaques.ligado !== false };
          pub.destaques.itens.forEach(function (d) { var o = Object.assign({}, d); var id = String(o.id || Math.random().toString(36).slice(2, 12)); delete o.id; all["destaques/" + id] = o; });
          localStorage.setItem(K, JSON.stringify(all));
        } catch (e) {}
      }
      var legado = null;                         // antes do dados/loja.json o liga/desliga ficava em destaque/estado.json
      if (mode === "gh" && !pend().destaques && !(pub && pub.destaques)) {
        try { var re = await fetch(REL + "destaque/estado.json?t=" + Date.now(), { cache: "no-store" }); legado = re.ok ? await re.json() : null; } catch (e) { legado = null; }
        if (legado && typeof legado.ligado === "boolean") try {
          var K2 = "bt-portal-db-v1", all2 = JSON.parse(localStorage.getItem(K2) || "{}");
          all2["destaques/cfg-home"] = { config: true, ligado: legado.ligado }; localStorage.setItem(K2, JSON.stringify(all2));
        } catch (e) {}
      }
      // o banner que já está no ar (textos da vitrine) entra na lista: dá para editar, pausar e excluir
      if (mode === "gh" && !(pub && pub.destaques)) try {
        var K3 = "bt-portal-db-v1", all3 = JSON.parse(localStorage.getItem(K3) || "{}"), c3 = store.getState().cms || {};
        if (!ls("bt-banner-semente") && c3.promoOn && !Object.keys(all3).some(function (p) { return p.indexOf("destaques/") === 0 && !/cfg-home|__config/.test(p); })) {
          all3["destaques/semana-da-fachada"] = { tipo: "produto", titulo: c3.promoTitle || "", texto: c3.promoText || "", selo: "", produto: null, precoDe: "", precoPor: "", precoObs: "", cta: c3.promoCta || "", link: { tipo: "loja", valor: "ambiente=Externo" }, cor: c3.promoColor || "#183579", layout: "cor", imagem: null, inicio: "", fim: "", ativo: true, ordem: 0 };
          localStorage.setItem(K3, JSON.stringify(all3));
        }
        ls("bt-banner-semente", 1);
      } catch (e) {}
      var first = true, dtm = null;
      db.collection("destaques").onSnapshot(function (snap) {
        dq = dqValor(snap.docs.map(function (d) { return { id: d.id, data: d.data() }; }));
        if (first) {
          first = false;
          if (mode === "plat") setBase("destaques", dq);                      // na plataforma os banners já estão no banco
          else if (pend().destaques) agendar();
          else if (pub && pub.destaques) setBase("destaques", dq);            // acabou de vir do site
          else if (base().destaques === undefined && (dq.itens.some(function (x) { return x.id !== "semana-da-fachada"; }) || dq.ligado !== (!legado || legado.ligado !== false))) marcar("destaques", dq); // banners feitos só neste navegador
          else setBase("destaques", dq);
          readyRes(); return;
        }
        clearTimeout(dtm); dtm = setTimeout(function () { if (mode === "plat") { setBase("destaques", dq); return; } marcar("destaques", dq); }, 250);
      }, function () { readyRes(); });
    } else readyRes();
    paint();
    if (nPend()) agendar(500);
  }
  if (ADMIN) iniciarDono(); else readyRes();

  /* ---------- 4) conexão do site oficial (uma vez só) + selo de estado ---------- */
  var CSS = "#btd-pill{position:fixed;right:16px;bottom:16px;z-index:2147481000;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px 0 12px;border-radius:999px;border:1px solid rgba(14,32,76,.14);background:#fff;color:#0e204c;font:600 13px/1 Inter,system-ui,sans-serif;box-shadow:0 12px 30px -16px rgba(14,32,76,.55);cursor:pointer}" +
    "#btd-pill i{width:9px;height:9px;border-radius:50%;background:#1d7a4f;flex:none}#btd-pill.w i{background:#E5891A}#btd-pill.e i{background:#b42318}#btd-pill.p i{background:#183579;animation:btdp 1s ease-in-out infinite alternate}" +
    "#btd-pill:focus-visible{outline:3px solid #e9b949;outline-offset:2px}@keyframes btdp{to{opacity:.3}}html.bt-wi-pad #btd-pill{bottom:78px}@media (max-width:640px){#btd-pill{right:12px;bottom:12px}html.bt-wi-pad #btd-pill{bottom:66px}html.btd-av #btd-pill{visibility:hidden}}@media (prefers-reduced-motion:reduce){#btd-pill.p i{animation:none}}" +
    "#btd-dlg{border:0;border-radius:24px;padding:0;width:min(560px,calc(100vw - 24px));max-height:calc(100vh - 24px);box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font-family:Inter,system-ui,sans-serif;color:#14161b}" +
    "#btd-dlg::backdrop{background:rgba(14,32,76,.5)}#btd-dlg .in{padding:26px 24px 22px;display:grid;gap:14px}" +
    "#btd-dlg h2{margin:0;font-size:21px;font-weight:800;letter-spacing:-.02em;color:#0e204c}#btd-dlg p{margin:0;font-size:14px;line-height:1.55;color:#575b63}" +
    "#btd-dlg .op{border:1px solid rgba(14,32,76,.12);border-radius:18px;padding:14px 16px;display:grid;gap:10px}#btd-dlg .op b{color:#0e204c}" +
    "#btd-dlg .tag{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:99px;background:#e5f4ec;color:#1d7a4f;font-size:11px;font-weight:700;vertical-align:middle}" +
    "#btd-dlg ol{margin:0;padding-left:22px;list-style:decimal;font-size:13.5px;line-height:1.65;color:#3d424b}#btd-dlg ol q{quotes:'“' '”';font-weight:700;color:#0e204c}" +
    "#btd-dlg input{width:100%;box-sizing:border-box;min-height:46px;padding:0 14px;border-radius:12px;border:1px solid rgba(20,22,27,.18);font:14px ui-monospace,monospace}#btd-dlg input:focus{outline:2px solid #183579;outline-offset:1px}" +
    "#btd-dlg .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}#btd-dlg .b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:999px;border:0;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;text-decoration:none}" +
    "#btd-dlg .b1{background:#0e204c;color:#fff}#btd-dlg .b2{background:#fff;color:#0e204c;box-shadow:inset 0 0 0 1px rgba(14,32,76,.22)}#btd-dlg .b3{background:#e9b949;color:#0e204c}#btd-dlg .b[disabled]{opacity:.55;cursor:wait}" +
    "#btd-dlg .er{min-height:1.2em;color:#b42318;font-size:13px;margin:0}#btd-dlg a.lk{color:#183579;font-weight:700}";
  function css() { if (document.getElementById("btd-css")) return; var s = document.createElement("style"); s.id = "btd-css"; s.textContent = CSS; document.head.appendChild(s); }
  var pill = null;
  function paint(st) {
    if (!mode || !document.body) return; css();
    if (!pill) { pill = document.createElement("button"); pill.type = "button"; pill.id = "btd-pill"; pill.addEventListener("click", function () { if (mode === "gh") conectar(true); }); document.body.appendChild(pill); }
    var n = nPend(), cls = "", txt;
    if (st === "pub" || busy) { cls = "p"; txt = "Publicando no site…"; }
    else if (mode === "plat") { cls = n ? "w" : ""; txt = n ? "Salvando…" : "Salvo nesta prévia"; }
    else if (!tok()) { cls = n ? "e" : "w"; txt = n ? n + (n > 1 ? " mudanças aguardando" : " mudança aguardando") + " · Conectar" : "Site oficial: conectar"; }
    else if (st === "off" || n) { cls = "w"; txt = n + (n > 1 ? " mudanças aguardando conexão" : " mudança aguardando conexão"); }
    else if (esperando) { cls = "p"; txt = "Atualizando o site…"; }
    else txt = "Site oficial conectado";
    pill.className = cls; pill.innerHTML = "<i aria-hidden=\"true\"></i>" + txt; pill.setAttribute("aria-label", txt + (mode === "gh" ? ". Abrir a conexão com o site oficial" : ""));
  }
  function conectar(forcar) {
    if (mode !== "gh") return;
    if (!forcar) { try { if (conectar.visto) return; conectar.visto = 1; } catch (e) {} }
    css();
    var d = document.getElementById("btd-dlg");
    if (!d) { d = document.createElement("dialog"); d.id = "btd-dlg"; d.setAttribute("aria-labelledby", "btd-t"); document.body.appendChild(d); }
    var ok = !!tok();
    d.innerHTML = '<div class="in"><h2 id="btd-t">' + (ok ? "Site oficial conectado" : "Falta conectar para mudar o site") + '</h2>' +
      (ok ? '<p>Este navegador publica sozinho cada mudança do painel. Para desligar a conexão deste aparelho, use o botão abaixo.</p><div class="row"><button type="button" class="b b2" data-x="sair">Desconectar este navegador</button><button type="button" class="b b1" data-x="fechar">Fechar</button></div>' :
      '<p>Conecte este navegador uma única vez. Depois, cada mudança do painel vai sozinha para o site.</p>' +
      '<label for="btd-tk" style="font-size:13px;font-weight:700;color:#0e204c">Código do GitHub</label><input id="btd-tk" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"><p class="er" role="alert"></p>' +
      '<div class="row"><button type="button" class="b b2" data-x="fechar">Agora não</button><button type="button" class="b b1" data-x="ok">Conectar</button></div>' +
      '<details' + (innerWidth > 640 ? " open" : "") + '><summary style="cursor:pointer;font-weight:700;font-size:14px;color:#183579;min-height:32px">Como pegar o código</summary>' +
      '<ol><li>Abra <a class="lk" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">a página de token do GitHub ↗</a> e entre na sua conta.</li>' +
      '<li>Em <q>Nome do token</q> escreva <b>Painel da loja</b> e, em <q>Validade</q>, escolha o prazo mais longo.</li>' +
      '<li>Em <q>Proprietário do recurso</q> escolha <b>barradotrezetintas</b>.</li>' +
      '<li>Em <q>Acesso ao repositório</q> → <q>Selecionar somente repositórios</q> escolha <b>barradotrezetintas.github.io</b>.</li>' +
      '<li>Em <q>Permissões</q> → <q>Adicionar permissões</q> → <q>Contents</q> escolha <b>Read and write</b>.</li>' +
      '<li>Clique em <q>Gerar token</q> e copie o código (começa com <b>github_pat_</b>).</li></ol></details>') + "</div>";
    var er = d.querySelector(".er"), inp = d.querySelector("#btd-tk");
    d.onclick = async function (e) {
      var b = e.target.closest("[data-x]"); if (!b) { if (e.target === d) d.close(); return; }
      var x = b.getAttribute("data-x");
      if (x === "fechar") { d.close(); return; }
      if (x === "sair") { try { localStorage.removeItem(K_TOK); } catch (y) {} d.close(); paint(); aviso("info", "Navegador desconectado do site oficial"); return; }
      if (x === "ok") {
        var tk = inp.value.trim(); if (!tk) { er.textContent = "Cole o código do GitHub."; inp.focus(); return; }
        b.disabled = true; b.textContent = "Conferindo…"; er.textContent = "";
        var j = null; try { var r = await fetch(API, { headers: { Authorization: "Bearer " + tk, Accept: "application/vnd.github+json" }, cache: "no-store" }); j = r.ok ? await r.json() : null; } catch (y) { j = "rede"; }
        b.disabled = false; b.textContent = "Conectar";
        if (j === "rede") { er.textContent = "Sem conexão com o GitHub. Confira a internet e tente de novo."; return; }
        if (!j || !j.permissions || !j.permissions.push) { er.textContent = "O GitHub recusou este código. Confira os passos 3 a 5 e gere outro."; inp.select(); return; }
        try { localStorage.setItem(K_TOK, tk); } catch (y) {}
        d.close(); paint(); aviso("success", "Painel conectado ao site oficial");
        if (nPend()) agendar(100);
      }
    };
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
    if (inp) inp.focus();
  }

  /* ---------- 5) cópia de segurança de pedidos e financeiro (só no site oficial: lá eles ficam neste navegador) ---------- */
  var K_DB = "bt-portal-db-v1", K_COPIA = "bt-copia-em";
  function copiaHtml() {
    if (!PORTAL) return "";
    var q = ls(K_COPIA), d = q ? Math.floor((Date.now() - q) / 864e5) : null;
    return '<div class="gs-card"><div class="gs-h"><div><h2 class="font-heading">Cópia de segurança</h2><p>Pedidos e financeiro ficam guardados neste navegador. Baixe uma cópia toda semana. Para usar em outro aparelho, abra a cópia lá.</p></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="gs-btn" data-copia="baixar">Baixar cópia</button><button type="button" class="gs-btn ghost" data-copia="abrir">Abrir uma cópia</button><span class="gs-note" style="margin:0">' + (d === null ? "Nenhuma cópia baixada neste navegador." : "Última cópia: " + (d === 0 ? "hoje" : d === 1 ? "ontem" : "há " + d + " dias") + ".") + "</span></div></div>";
  }
  function interno(p) { return /^[a-z][\w-]*\/[\w-]+(\/[\w-]+\/[\w-]+)*$/i.test(p) && !/^(destaques|site)\//.test(p); }   // banners e vitrine já ficam no site
  function baixarCopia() {
    var all = ls(K_DB) || {}, out = {}; Object.keys(all).forEach(function (p) { if (interno(p)) out[p] = all[p]; });
    var peds = ((store && store.getState().orders) || []).filter(function (o) { return !/^o-seed-/.test(o.id); });
    var h = new Date(), n = "barrado-treze-copia-" + h.getFullYear() + "-" + ("0" + (h.getMonth() + 1)).slice(-2) + "-" + ("0" + h.getDate()).slice(-2) + ".json";
    var u = URL.createObjectURL(new Blob([JSON.stringify({ tipo: "barrado-treze-copia", v: 1, em: h.toISOString(), dados: out, pedidos: peds })], { type: "application/json" }));
    var a = document.createElement("a"); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000);
    ls(K_COPIA, Date.now()); aviso("success", "Cópia baixada", "Guarde o arquivo em lugar seguro: ele tem dados de clientes.");
  }
  function abrirCopia() {
    var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.id = "btd-copia"; i.style.display = "none"; document.body.appendChild(i);
    i.onchange = async function () {
      var f = i.files && i.files[0], j = null; i.remove(); if (!f) return;
      try { j = JSON.parse(await f.text()); } catch (e) { j = null; }
      if (!j || j.tipo !== "barrado-treze-copia" || !j.dados || typeof j.dados !== "object" || !Array.isArray(j.pedidos)) { aviso("error", "Este arquivo não é uma cópia do painel"); return; }
      var peds = j.pedidos.filter(function (o) { return o && typeof o.id === "string" && Array.isArray(o.lines) && o.customer; }), ks = Object.keys(j.dados).filter(function (p) { return interno(p) && j.dados[p] && typeof j.dados[p] === "object"; });
      if (!confirm("Abrir a cópia de " + new Date(j.em).toLocaleString("pt-BR") + "?\n\nO que existir nos dois lugares fica como está na cópia. O que só existe aqui continua.")) return;
      var all = ls(K_DB) || {}; ks.forEach(function (p) { all[p] = j.dados[p]; });
      try { localStorage.setItem(K_DB, JSON.stringify(all)); } catch (e) { aviso("error", "Sem espaço neste navegador para abrir a cópia"); return; }
      if (store && peds.length) { var ids = {}; peds.forEach(function (o) { ids[o.id] = 1; }); store.setState({ orders: peds.concat((store.getState().orders || []).filter(function (o) { return !ids[o.id]; })).sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); }) }); }
      aviso("success", "Cópia aberta", "Atualizando o painel…"); setTimeout(function () { location.reload(); }, 900);
    };
    i.click();
  }
  if (ADMIN) {
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-copia]"); if (!b) return; if (b.getAttribute("data-copia") === "baixar") baixarCopia(); else abrirCopia(); });
    // pedidos no celular: cada linha vira um cartão com número, cliente, status e total à vista
    if (/\/admin\/pedidos\//.test(location.pathname)) { var cp = document.createElement("style"); cp.textContent = "@media (max-width:640px){main table{min-width:0!important;width:100%;display:block}main table thead{display:none}main table tbody{display:block}main table tr{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:14px 16px;align-items:center}main table td{padding:0!important;font-size:13.5px}main table td:nth-child(1){order:1}main table td:nth-child(6){order:2;font-size:15px}main table td:nth-child(3){order:3;grid-column:1/-1;font-size:15px}main table td:nth-child(2){order:4;color:#575b63}main table td:nth-child(4){order:5;color:#575b63;text-align:right}main table td:nth-child(5){order:6;grid-column:1/-1;margin-top:6px}main table td:nth-child(5) select{min-height:40px;width:100%}main table td[colspan]{grid-column:1/-1;padding:28px 0!important}}"; (document.head || document.documentElement).appendChild(cp); }
  }

  window.BTDados = {
    copiaHtml: copiaHtml,
    pronto: function () { return ready; },
    dados: function () { return P; },
    modo: function () { return mode; },
    conectado: function () { return mode !== "gh" || !!tok(); },
    comprimir: comprimir,
    imgNome: imgNome,
    conectar: function () { conectar(true); },
    publicarAgora: function () { agendar(0); }
  };
})();
