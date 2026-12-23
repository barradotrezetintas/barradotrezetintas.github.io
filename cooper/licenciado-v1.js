/* Barrado Treze Tintas — chamada "Seja licenciado" do Grupo Coopertintas */
(function () {
  "use strict";
  if (window.BarradoLicenciado) return;
  var REL = window.__REL || "./";
  var URL_LIC = "https://www.coopertintas.com.br/#licenciado";
  var CSS = "\
.bl{position:relative;overflow:hidden;isolation:isolate;border-radius:2.5rem;background:linear-gradient(120deg,#0b1a3f 0%,#0e204c 45%,#183579 100%);color:#fff;padding:44px 52px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:40px}\
.bl::before{content:'';position:absolute;z-index:-1;right:-120px;bottom:-160px;width:420px;height:420px;border-radius:50%;background:#F7941D;opacity:.18;filter:blur(70px)}\
.bl-logo{position:relative;width:168px;height:168px;display:grid;place-items:center;flex:none}\
.bl-ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#f5c400,#f7941d,#e4002b,#c2185b,#7b2a8c,#3949ab,#1e88e5,#00a99d,#7cb342,#f5c400);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 6px),#000 calc(100% - 5px));mask:radial-gradient(farthest-side,transparent calc(100% - 6px),#000 calc(100% - 5px));animation:blspin 14s linear infinite;opacity:.95}\
.bl-ring2{position:absolute;inset:14px;border-radius:50%;border:1px dashed rgba(255,255,255,.18)}\
.bl-logo img{position:relative;width:112px;height:112px;border-radius:26px;box-shadow:0 18px 36px -16px rgba(0,0,0,.7);display:block}\
.bl-eye{margin:0;display:flex;align-items:center;gap:10px;font-size:11.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.7)}\
.bl-eye::before{content:'';width:28px;height:1px;background:#F7941D}\
.bl-tit{margin:12px 0 0;font-size:clamp(30px,4vw,50px);line-height:1.02;font-weight:800;letter-spacing:-.03em}\
.bl-tit em{font-style:normal;background:linear-gradient(90deg,#f5c400,#f7941d 40%,#e4002b 75%,#c2185b);-webkit-background-clip:text;background-clip:text;color:transparent}\
.bl-tx{margin:14px 0 0;max-width:36rem;font-size:16px;line-height:1.6;color:rgba(255,255,255,.75)}\
.bl-act{display:flex;flex-direction:column;align-items:flex-start;gap:10px}\
.bl-cta{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 26px;border-radius:99px;background:#fff;color:#14161B;font-weight:600;font-size:15px;text-decoration:none;white-space:nowrap;transition:transform .2s,box-shadow .2s}\
.bl-cta:hover{transform:translateY(-2px);box-shadow:0 12px 28px -12px rgba(0,0,0,.6)}\
.bl-cta:focus-visible{outline:3px solid #F7941D;outline-offset:3px}\
.bl-cta span{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#F7941D;color:#0e204c;font-size:14px}\
.bl-note{margin:0;font-size:12px;color:rgba(255,255,255,.5)}\
@keyframes blspin{to{transform:rotate(360deg)}}\
@media (max-width:1023px){.bl{grid-template-columns:auto 1fr;gap:28px}.bl-act{grid-column:1/-1}}\
@media (max-width:640px){.bl{grid-template-columns:1fr;padding:30px 24px;border-radius:2rem;gap:22px}.bl-logo{width:120px;height:120px}.bl-logo img{width:80px;height:80px;border-radius:18px}.bl-cta{width:100%;justify-content:center}}\
@media (prefers-reduced-motion:reduce){.bl-ring{animation:none}.bl-cta{transition:none}}\
";
  function mount(el) {
    if (!el || el.__bl) return; el.__bl = 1;
    if (!document.getElementById("bl-css")) { var s = document.createElement("style"); s.id = "bl-css"; s.textContent = CSS; document.head.appendChild(s); }
    el.innerHTML = '<div class="bl">' +
      '<a class="bl-logo" href="https://www.coopertintas.com.br/" target="_blank" rel="noreferrer" aria-label="Site do Grupo Coopertintas (abre em nova aba)"><span class="bl-ring" aria-hidden="true"></span><span class="bl-ring2" aria-hidden="true"></span><img src="' + REL + 'images/cooper-tintas.webp" alt="Cooper Tintas" width="112" height="112"></a>' +
      '<div><p class="bl-eye">Grupo Coopertintas</p><h3 class="bl-tit font-display">Seja <em>licenciado</em> você também</h3>' +
      '<p class="bl-tx">A Barrado Treze faz parte do Grupo Coopertintas. Quer ter a sua loja de tintas com a força de uma rede? Conheça o programa de licenciamento.</p></div>' +
      '<div class="bl-act"><a class="bl-cta" href="' + URL_LIC + '" target="_blank" rel="noreferrer">Quero ser licenciado <span aria-hidden="true">↗</span></a><p class="bl-note">Abre o site da Coopertintas em nova aba.</p></div>' +
      "</div>";
  }
  window.BarradoLicenciado = { mount: mount };
})();
