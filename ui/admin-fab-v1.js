/* Barrado Treze — atalho da administração.
   Dentro da plataforma (claude.ai), quando o runtime confirma que é o proprietário, mostra um botão
   "Administração" fixo no canto inferior esquerdo. Para qualquer outra pessoa, e no site público, não faz nada.
   Abrir a plataforma com #admin no endereço leva o proprietário direto ao painel. */
(function () {
  "use strict";
  if (window.__btAdminFab || /\/admin(\/|$)/.test(location.pathname)) return;
  window.__btAdminFab = 1;
  var REL = window.__REL || "./";
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function run() {
    var cl = null;
    for (var i = 0; i < 60 && !cl; i++) { cl = window.claude && typeof window.claude.use === "function" ? window.claude : null; if (!cl) await sleep(200); }
    if (!cl) return;
    var owner = false;
    try { var u = await cl.use("user"); owner = u ? !!(await u.isOwner()) : false; } catch (e) { owner = false; }
    if (!owner) return;
    var href = new URL(REL + "admin/", location.href).href;
    if (location.hash === "#admin") { location.replace(href); return; }
    var st = document.createElement("style");
    st.textContent = ".bt-admfab{position:fixed;left:20px;bottom:20px;z-index:45;display:inline-flex;align-items:center;gap:.5rem;" +
      "padding:.7rem 1.05rem .7rem .85rem;border-radius:999px;background:#0f2150;color:#fff;font:600 .85rem/1 Inter,system-ui,sans-serif;" +
      "text-decoration:none;box-shadow:0 12px 28px -12px rgba(15,33,80,.65),0 0 0 1px rgba(233,185,73,.55)}" +
      ".bt-admfab:hover{background:#183579}.bt-admfab:focus-visible{outline:3px solid #e9b949;outline-offset:3px}" +
      ".bt-admfab svg{flex:none}@media (max-width:639px){.bt-admfab{left:12px;bottom:12px;padding:.62rem .8rem}.bt-admfab span{display:none}}";
    document.head.appendChild(st);
    var a = document.createElement("a");
    a.className = "bt-admfab"; a.href = href; a.setAttribute("aria-label", "Abrir a administração da loja");
    a.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e9b949" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>Administração</span>';
    document.body.appendChild(a);
  }
  if (document.readyState === "complete") run(); else window.addEventListener("load", run);
})();
