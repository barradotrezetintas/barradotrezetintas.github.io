/* Celular: menu e barra de navegação próprios. Não dependem do resto do site carregar: funcionam desde o primeiro toque. */
(function () {
  if (window.__btMovel || /\/admin\//.test(location.pathname)) return; window.__btMovel = 1;
  var MQ = matchMedia('(max-width:1023px)');
  if (MQ.matches) window.__waDock = 1;                       // o botão flutuante do WhatsApp vira item da barra
  var R = window.__REL || './', H = document.documentElement;
  var path = location.pathname.replace(/index\.html$/, '');
  var aqui = /\/loja\//.test(path) ? 'loja' : /\/encomenda\//.test(path) ? 'enc' : /\/color-studio\//.test(path) ? 'cor' : /\/checkout\//.test(path) ? 'chk' : 'ini';
  var I = {
    ini: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    loja: '<path d="M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0"/>',
    enc: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
    cor: '<path d="M12 4a8 8 0 1 0 0 16c1.5 0 2-1 1.5-2.2-.6-1.5.4-2.8 2-2.800H18a2 2 0 0 0 2-2c0-5-3.6-9-8-9z"/><path d="M8 11h.01M11 8h.01M15 9h.01"/>',
    par: '<path d="M5 5h13v5H5zM18 7h2v5h-8v3M10.5 15h3v5h-3z"/>',
    his: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    loc: '<path d="M12 20s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="10" r="2"/>',
    zap: '<path d="M4.5 19.500l1.2-3.600A7.8 7.8 0 1 1 8.5 18.500z"/><path d="M9.2 9.500c.2 2.6 2.3 4.9 5.2 5.300l1-1.6-1.9-1-.9.800c-.9-.4-1.6-1.1-2-2l.8-.9-.9-1.900z"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>'; }
  function wa() { var a = document.querySelector('header a[href*="wa.me"],a[href*="wa.me"]'); return a ? a.href : 'https://wa.me/'; }
  var home = R + 'index.html';
  var ITENS = [['ini', 'Início', home], ['loja', 'Loja', R + 'loja/index.html'], ['enc', 'Sob encomenda', R + 'encomenda/index.html'], ['cor', 'Catálogo de cores', R + 'color-studio/index.html'],
    ['par', 'Pinte sua parede', home + '#mexa-a-tinta'], ['his', 'Nossa história', home + '#historia'], ['loc', 'Localização', home + '#lojas']];
  var barra = document.createElement('nav'); barra.className = 'mv-bar'; barra.setAttribute('aria-label', 'Navegação rápida');
  barra.innerHTML = [['ini', 'Início'], ['loja', 'Loja'], ['enc', 'Encomenda'], ['cor', 'Cores']].map(function (b) {
    var h = ITENS.filter(function (x) { return x[0] === b[0]; })[0][2];
    return '<a href="' + h + '"' + (aqui === b[0] ? ' aria-current="page"' : '') + '>' + ic(b[0]) + '<span>' + b[1] + '</span></a>';
  }).join('') + '<a href="#" data-zap target="_blank" rel="noreferrer">' + ic('zap') + '<span>WhatsApp</span></a>';
  var menu = document.createElement('div'); menu.className = 'mv-menu'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Menu'); menu.hidden = true;
  menu.innerHTML = '<div class="mv-top"><b>Menu</b><button type="button" class="mv-x" aria-label="Fechar menu">×</button></div><nav>' + ITENS.map(function (x) {
    return '<a href="' + x[2] + '"' + (aqui === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[0]) + '<span>' + x[1] + '</span></a>';
  }).join('') + '</nav><a class="mv-zap" href="#" data-zap target="_blank" rel="noreferrer">' + ic('zap') + ' Falar no WhatsApp</a>';
  var topo = document.createElement('button'); topo.type = 'button'; topo.className = 'mv-topo'; topo.setAttribute('aria-label', 'Voltar ao topo');
  topo.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  var foco = null;
  function abrir(b) { foco = b; menu.hidden = false; H.classList.add('mv-aberto'); menu.querySelector('.mv-x').focus({ preventScroll: true }); }
  function fechar() { if (menu.hidden) return; menu.hidden = true; H.classList.remove('mv-aberto'); if (foco) foco.focus({ preventScroll: true }); }
  function cima() { window.scrollTo({ top: 0, behavior: window.scrollY < 4000 ? 'smooth' : 'instant' }); }
  // na captura da janela: chega antes de qualquer outro código e vale mesmo com o site ainda carregando
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('button[aria-label="Menu"]');
    if (b && MQ.matches) { e.preventDefault(); e.stopImmediatePropagation(); abrir(b); return; }
    if (t.closest('.mv-topo')) { cima(); return; }
    if (t.closest('.mv-x')) { fechar(); return; }
    var a = t.closest('.mv-bar a,.mv-menu a'); if (!a) return;
    if (a.hasAttribute('data-zap')) { a.href = wa(); return; }
    var k = a.getAttribute('href').split('#')[1];
    if (aqui === 'ini' && (k || a.getAttribute('href') === home)) {
      e.preventDefault(); fechar(); var alvo = k && document.getElementById(k);
      if (alvo) window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - 70, behavior: 'instant' }); else cima();
    } else fechar();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  window.addEventListener('pagehide', fechar);
  // teclado aberto: a barra sai da frente
  function campo(x) { return x && x.matches && x.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea'); }
  document.addEventListener('focusin', function (e) { if (campo(e.target)) H.classList.add('mv-tecl'); });
  document.addEventListener('focusout', function () { H.classList.remove('mv-tecl'); });
  var y0 = 0;
  window.addEventListener('scroll', function () { var y = window.scrollY; if (Math.abs(y - y0) < 8) return; topo.classList.toggle('on', y > 1200 && y < y0); y0 = y; }, { passive: true });
  // carrossel de destaques: arrastar com o dedo troca o destaque, e ele volta a andar sozinho depois do toque
  var tx = 0, ty = 0, bd = null;
  document.addEventListener('touchstart', function (e) { bd = e.target.closest && e.target.closest('.bd'); tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    var c = bd; bd = null; if (!c) return; var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { var s = c.querySelector('.bd-arr[data-d="' + (dx < 0 ? 1 : -1) + '"]'); if (s) s.click(); }
    setTimeout(function () { c.dispatchEvent(new MouseEvent('mouseleave')); }, 700);
  }, { passive: true });
  // animação fora da tela fica parada
  function parar() {
    if (!MQ.matches || !window.IntersectionObserver) return;
    var o = new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.classList.toggle('mv-fora', !x.isIntersecting); }); });
    document.querySelectorAll('.animate-marquee,.animate-marquee-rev,img.bt-fb,.bt-lbl').forEach(function (x) { o.observe(x); });
  }
  window.addEventListener('load', function () { setTimeout(parar, 1200); });
  function por() {
    H.appendChild(barra); H.appendChild(topo); H.appendChild(menu);
    // deixa as próximas telas prontas, para a troca ser imediata
    var n = navigator.connection; if (!MQ.matches || (n && n.saveData)) return;
    window.addEventListener('load', function () { setTimeout(function () {
      ['loja/index.html', 'encomenda/index.html', 'color-studio/index.html', 'encomenda/encomenda-v3.js', 'catalogo/catalogo-v3.js'].forEach(function (u) { fetch(R + u).catch(function () {}); });
    }, 2500); });
  }
  // proteção: se um erro apagar a tela, a página pronta volta (textos, fotos, links, barra e menu continuam valendo)
  var copia = document.readyState !== 'complete' ? H.innerHTML : '', volta = 0;
  function salvar() {
    if (volta || !copia || document.querySelector('main')) return; volta = 1;
    H.innerHTML = copia; copia = ''; H.classList.add('mv-salvo'); por();
    var en = document.querySelector('.bt-enc-root'), ct = document.getElementById('catalogo-root');
    if (en && window.BarradoEncomenda) window.BarradoEncomenda.mount(en);
    if (ct && window.BarradoCatalogo) window.BarradoCatalogo.mount(ct);
    H.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a) return; e.preventDefault();
      var u = a.getAttribute('href').slice(1).split('#'), c = u[0].split('?'); location.href = R + (c[0] ? c[0].replace(/\/?$/, '/') : '') + 'index.html' + (c[1] ? '#' + c[1] : u[1] ? '#' + u[1] : '');
    });
  }
  window.addEventListener('error', function () { setTimeout(salvar, 60); });
  [2000, 5000, 9000].forEach(function (t) { setTimeout(salvar, t); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', por); else por();
})();
