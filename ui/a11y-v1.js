/* Skip-link "Pular para o conteúdo": inserido após a hidratação do React (inserir antes quebraria o hydrate do <body>). */
(function(){function main(){return document.querySelector("main")}
function add(){if(document.querySelector(".bt-skip"))return;var m=main();if(!m)return;
if(!m.id)m.id="conteudo";if(!m.hasAttribute("tabindex"))m.setAttribute("tabindex","-1");
var a=document.createElement("a");a.className="bt-skip";a.href="#"+m.id;a.textContent="Pular para o conteúdo";
a.addEventListener("click",function(e){var t=main();if(!t)return;e.preventDefault();if(!t.hasAttribute("tabindex"))t.setAttribute("tabindex","-1");t.focus({preventScroll:true});t.scrollIntoView({block:"start",behavior:"auto"})});
document.body.insertBefore(a,document.body.firstChild)}
function hyd(m){for(var k in m)if(k.indexOf("__reactFiber$")===0)return true;return false}
var n=0;function later(){var m=main();if(m&&hyd(m)){requestAnimationFrame(function(){setTimeout(add,0)})}else if(n++<100)setTimeout(later,100)}
if(document.readyState==="complete")later();else addEventListener("load",later)})();
