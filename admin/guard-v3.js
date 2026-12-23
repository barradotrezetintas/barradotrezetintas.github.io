/* Barrado Treze — bloqueio da área administrativa: só o proprietário entra.
   A identidade vem do runtime do artefato (claude.use("user").isOwner()); não há senha nem atalho de desenvolvimento.
   v3: abre a página pedida (não só o painel) quando o link é aberto direto; "Sair" realmente sai. */
(function () {
  if (window.__btGuard) return; window.__btGuard = 1;
  var REL = window.__REL || "../";
  var loginUrl = new URL(REL + "admin/", location.href);
  var loginPath = loginUrl.pathname;
  var here = location.pathname.replace(/index\.html$/, "");
  var isLogin = here === loginPath || here + "/" === loginPath;
  var KEY = "barrado-auth-v1", NEXT = "bt-admin-next", OUT = "bt-admin-saiu";
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function hasSession() { return /"user":\{/.test(ss(KEY) || ""); }
  function safeTarget(u) {
    if (!u || typeof u !== "string") return null;
    try { var x = new URL(u, location.href); if (x.origin !== location.origin || x.pathname.indexOf(loginPath) !== 0 || x.pathname === loginPath || x.pathname === loginPath + "index.html") return null; return x.href; } catch (e) { return null; }
  }
  // O layout do admin manda para o login quando ainda não há sessão: guardamos a página pedida antes disso.
  if (!isLogin && !hasSession()) ss(NEXT, location.href);

  var ov = document.createElement("div");
  ov.id = "bt-guard";
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "bt-guard-t");
  ov.style.cssText = "position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:#0e204c;color:#fff;font-family:Inter,system-ui,sans-serif;text-align:center";
  var BTN = "display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 22px;border-radius:99px;font-weight:700;text-decoration:none;font-size:15px;cursor:pointer;border:0;font-family:inherit";
  function paint(title, text, spin, extra) {
    ov.innerHTML = '<div style="max-width:440px">' +
      (spin ? '<div style="width:38px;height:38px;margin:0 auto 18px;border-radius:50%;border:3px solid rgba(255,255,255,.2);border-top-color:#F7941D;animation:btg .8s linear infinite"></div><style>@keyframes btg{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){#bt-guard div{animation:none!important}}</style>'
        : '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#F7941D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:0 auto 14px"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>') +
      '<h1 id="bt-guard-t" style="margin:0 0 10px;font-size:24px;font-weight:800">' + title + '</h1><p style="margin:0 0 22px;line-height:1.6;color:rgba(255,255,255,.75)">' + text + "</p>" +
      (spin ? "" : '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + (extra || "") + '<a href="' + REL + '" style="' + BTN + ';background:#F7941D;color:#0e204c">Voltar para a loja</a></div>') + "</div>";
  }
  paint("Verificando acesso…", "Área administrativa da Barrado Treze Tintas.", true);
  (document.body || document.documentElement).appendChild(ov);

  // "Sair": o botão do menu limpa a sessão e volta ao login; marcamos a saída para o login não reabrir o painel sozinho.
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("aside button, [role=dialog] button");
    if (b && /^\s*Sair\s*$/.test(b.textContent || "")) { ss(OUT, "1"); ss(NEXT, null); }
  }, true);

  function deny() {
    ss(KEY, null); ss(NEXT, null);
    paint("Área exclusiva do proprietário", "A administração da loja só abre para a conta do proprietário, conectada pelo claude.ai.", false);
  }
  function waitClaude(ms) {
    return new Promise(function (res) { var t0 = Date.now(); (function p() { if (window.claude && typeof window.claude.use === "function") return res(window.claude); if (Date.now() - t0 > ms) return res(null); setTimeout(p, 150); })(); });
  }
  function enter() {
    ss(OUT, null);
    try { sessionStorage.setItem(KEY, JSON.stringify({ state: { user: { email: "proprietario@barradotreze", name: "Proprietário" } }, version: 0 })); } catch (e) {}
    var t = safeTarget(ss(NEXT)) || new URL(REL + "admin/painel/", location.href).href; ss(NEXT, null);
    location.replace(t);
  }
  (async function () {
    var cl = await waitClaude(12000);
    if (!cl) return deny();
    var owner = false;
    try { var user = await cl.use("user"); owner = user ? !!(await user.isOwner()) : false; } catch (e) { owner = false; }
    if (!owner) return deny();
    if (isLogin) {
      if (ss(OUT)) {
        ss(KEY, null);
        paint("Você saiu da administração", "Para voltar, entre de novo. O acesso continua exclusivo da conta do proprietário.", false,
          '<button type="button" id="bt-guard-in" style="' + BTN + ';background:#fff;color:#0e204c">Entrar de novo</button>');
        var b = document.getElementById("bt-guard-in"); if (b) { b.addEventListener("click", enter); b.focus(); }
        return;
      }
      return enter();
    }
    if (!hasSession()) {
      try { sessionStorage.setItem(KEY, JSON.stringify({ state: { user: { email: "proprietario@barradotreze", name: "Proprietário" } }, version: 0 })); } catch (e) {}
      location.reload(); return;
    }
    ss(NEXT, null);
    ov.remove();
  })();
})();
