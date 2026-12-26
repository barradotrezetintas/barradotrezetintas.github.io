/* Barrado Treze — portal da administração no site público.
   A entrada exige a senha do proprietário (PBKDF2-SHA256, 600 mil iterações; a senha não fica no código).
   Bloqueio crescente após 5 erros (1, 5, 15 e 60 min, persiste ao recarregar); sessão expira ao fechar o navegador,
   após 30 min sem uso ou após 8 h.
   v3: o caminho principal do dono é o painel da plataforma (claude.ai); este portão é o acesso secundário.
   Pedidos, financeiro e clientes ficam guardados neste navegador. O que o visitante vê (produtos, vitrine, cores, banners)
   é publicado no site por ui/dados-v5.js. */

(function(){
  "use strict";
  var SALT="7a6897e02701f373faca85e58f6ac399",ITER=600000,HASHES=["6b221bd8a00e96994922251a54c5721328839e3ad1313b9c6e1b3a80b2248904","77c26e559c60bcea9793f5d8b7f949ac1222476ca2ce33de59ffab2475e703c9"],KEY="bt-portal-v2",LK="bt-portal-lock-v2",IDLE=30*60*1000,MAXS=8*3600*1000;
  try{ localStorage.removeItem("bt-portal-v1"); if(sessionStorage.getItem("bt-admin-saiu")) sessionStorage.removeItem(KEY); }catch(e){}
  var done; window.__btPortalOk=new Promise(function(r){done=r;});
  function valid(){ try{ var v=JSON.parse(sessionStorage.getItem(KEY)||"null"), n=Date.now(); return !!(v&&HASHES.indexOf(v.h)>=0&&n-v.t<IDLE&&n-v.s<MAXS); }catch(e){ return false; } }
  function touch(){ try{ var v=JSON.parse(sessionStorage.getItem(KEY)||"null"); if(v){ v.t=Date.now(); sessionStorage.setItem(KEY,JSON.stringify(v)); } }catch(e){} }
  function lock(){ try{ return JSON.parse(localStorage.getItem(LK)||"null")||{f:0,u:0,r:0}; }catch(e){ return {f:0,u:0,r:0}; } }
  function setLock(l){ try{ localStorage.setItem(LK,JSON.stringify(l)); }catch(e){} }
  var STEPS=[60e3,300e3,900e3,3600e3];
  function hex(b){ return Array.prototype.map.call(new Uint8Array(b),function(x){return ("0"+x.toString(16)).slice(-2);}).join(""); }
  async function check(pw){
    var enc=new TextEncoder(), k=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveBits"]);
    var salt=new Uint8Array(SALT.match(/../g).map(function(x){return parseInt(x,16);}));
    var bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:salt,iterations:ITER},k,256);
    var h=hex(bits); return HASHES.indexOf(h)>=0?h:null;
  }
  function guardIdle(){ ["click","keydown","scroll","touchstart"].forEach(function(t){ addEventListener(t,touch,{passive:true}); });
    setInterval(function(){ if(!valid()){ try{ sessionStorage.removeItem(KEY); }catch(e){} location.reload(); } },60000); }
  if(valid()){ touch(); guardIdle(); done(); return; }
  var css="#btp{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:1.5rem;background:radial-gradient(1200px 600px at 50% -10%,#24408f 0%,#0f2150 55%,#0a1838 100%);font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff}"+
   "#btp .c{width:100%;max-width:400px;text-align:center;background:rgba(255,255,255,.06);border:1px solid rgba(233,185,73,.35);border-radius:28px;padding:2.2rem 1.6rem 1.8rem;box-shadow:0 30px 70px -30px rgba(0,0,0,.6)}"+
   "#btp .k{font-size:.7rem;letter-spacing:.3em;text-transform:uppercase;color:#e9b949;font-weight:700}#btp h1{font-size:1.6rem;letter-spacing:-.03em;margin:.5rem 0 .4rem}"+
   "#btp p{color:#c9d2ea;line-height:1.5;margin:0 0 1.3rem;font-size:.92rem}#btp label{display:block;text-align:left;font-size:.8rem;color:#c9d2ea;margin-bottom:.4rem}"+
   "#btp input{width:100%;padding:.95rem 1rem;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:1rem;outline:none}"+
   "#btp input:focus{border-color:#e9b949;box-shadow:0 0 0 3px rgba(233,185,73,.3)}#btp button{margin-top:1rem;width:100%;padding:.95rem;border:0;border-radius:999px;background:#e9b949;color:#0f2150;font-weight:800;font-size:1rem;cursor:pointer}"+
   "#btp button[disabled]{opacity:.6;cursor:wait}#btp .e{min-height:1.3em;margin-top:.7rem;color:#fca5a5;font-size:.85rem}#btp a{display:inline-block;margin-top:1rem;color:#c9d2ea;font-size:.85rem}#btp a.pl{color:#e9b949;font-weight:700}";
  function mount(){
    var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
    var d=document.createElement("div"); d.id="btp"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-labelledby","btp-t");
    var home=new URL((window.__REL||"../")+"",location.href).href;
    d.innerHTML='<form class="c" novalidate><div class="k">Área administrativa</div><h1 id="btp-t">Portal da loja</h1><p>Digite a senha da administração para entrar.</p>'+
      '<label for="btp-pw">Senha</label><input id="btp-pw" type="password" autocomplete="current-password" required>'+
      '<button type="submit">Entrar</button><div class="e" role="alert" aria-live="assertive"></div>'+
      '<a href="'+home+'">← Voltar para a loja</a></form>';
    document.body.appendChild(d);
    var f=d.querySelector("form"), i=d.querySelector("input"), b=d.querySelector("button"), e=d.querySelector(".e");
    i.focus();
    f.addEventListener("submit",async function(ev){
      ev.preventDefault();
      var L=lock(); if(Date.now()<L.u){ var m=Math.ceil((L.u-Date.now())/60000); e.textContent="Muitas tentativas erradas. Tente de novo em "+m+" min."; return; }
      if(!i.value){ e.textContent="Digite a senha."; i.focus(); return; }
      b.disabled=true; b.textContent="Verificando…"; e.textContent="";
      var ok=null; try{ ok=await check(i.value); }catch(x){ ok=null; }
      if(ok){ var n=Date.now(); try{ sessionStorage.setItem(KEY,JSON.stringify({h:ok,s:n,t:n})); sessionStorage.removeItem("bt-admin-saiu"); }catch(x){} setLock({f:0,u:0,r:0}); i.value=""; d.remove(); st.remove(); guardIdle(); done(); return; }
      L.f++; if(L.f>=5){ L.u=Date.now()+STEPS[Math.min(L.r,STEPS.length-1)]; L.r++; L.f=0; } setLock(L);
      b.disabled=false; b.textContent="Entrar"; e.textContent="Senha incorreta."; i.select();
    });
  }
  if(document.body) mount(); else document.addEventListener("DOMContentLoaded",mount);
})();
(function(){
var OWNER=true,NODB=false,K='bt-portal-db-v1';
function load(){try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return {}}}
function save(s){localStorage.setItem(K,JSON.stringify(s))}
var subs=[];window.__mockWrites=[];
function deep(o){return Object.freeze(JSON.parse(JSON.stringify(o)))}
function dsnap(p,d){return Object.freeze({id:p.split('/').pop(),ref:{path:p},exists:d!==undefined,data:function(){return d===undefined?undefined:deep(d)},metadata:{fromCache:false,hasPendingWrites:false}})}
function segs(p){return p.split('/').filter(Boolean).length}
function csnap(path){var s=load();var docs=Object.keys(s).filter(function(k){return k.split('/').slice(0,-1).join('/')===path}).sort().map(function(k){return dsnap(k,s[k])});return Object.freeze({docs:docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false,hasPendingWrites:false},docChanges:function(){return[]},forEach:function(f){docs.forEach(f)}})}
function canW(p){return OWNER}
function emit(){setTimeout(function(){subs.slice().forEach(function(x){try{x.doc?x.fn(dsnap(x.path,load()[x.path])):x.fn(csnap(x.path))}catch(e){console.error('mock sub',e)}})},5)}
function chk(p,doc){if(segs(p)%2!==(doc?0:1))throw new Error('invalid path '+p)}
function deny(){var e=new Error('permission-denied');e.code='permission_denied';return e}
function docRef(p){chk(p,1);return {id:p.split('/').pop(),path:p,
 get:async function(){if(!OWNER&&p.indexOf('destaques/')!==0)throw deny();return dsnap(p,load()[p])},
 set:async function(d,o){if(!canW(p))throw deny();var s=load();s[p]=(o&&o.merge)?Object.assign({},s[p],d):JSON.parse(JSON.stringify(d));save(s);window.__mockWrites.push(['set',p]);emit()},
 update:async function(d){if(!canW(p))throw deny();var s=load();if(!s[p]){var e=new Error('not found');e.code='not_found';throw e}s[p]=Object.assign({},s[p],d);save(s);window.__mockWrites.push(['update',p]);emit()},
 delete:async function(){if(!canW(p))throw deny();var s=load();delete s[p];save(s);window.__mockWrites.push(['delete',p]);emit()},
 onSnapshot:function(fn,err){if(!OWNER&&p.indexOf('destaques/')!==0){setTimeout(function(){err&&err(deny())},20);return function(){}}var x={doc:1,path:p,fn:fn};subs.push(x);setTimeout(function(){fn(dsnap(p,load()[p]))},30);return function(){var i=subs.indexOf(x);if(i>=0)subs.splice(i,1)}}}}
function col(path){chk(path,0);var q={path:path,doc:function(id){return docRef(path+'/'+(id||Math.random().toString(36).slice(2,12)))},
 add:async function(d){var r=docRef(path+'/'+Math.random().toString(36).slice(2,12));await r.set(d);return r},
 where:function(){return q},orderBy:function(){return q},limit:function(){return q},
 get:async function(){if(!OWNER&&path!=='destaques')throw deny();return csnap(path)},
 onSnapshot:function(fn,err){if(!OWNER&&path!=='destaques'){setTimeout(function(){err&&err(deny())},20);return function(){}}var x={path:path,fn:fn};subs.push(x);setTimeout(function(){fn(csnap(path))},30);return function(){var i=subs.indexOf(x);if(i>=0)subs.splice(i,1)}}};return q}
var db=Object.freeze({doc:docRef,collection:col});
var user=Object.freeze({isOwner:async function(){await window.__btPortalOk;return OWNER},canEdit:async function(){return OWNER},can:async function(){return OWNER},id:async function(){return OWNER?'u-owner':'u-guest'},me:async function(){return {id:OWNER?'u-owner':'u-guest',name:''}},profiles:async function(){return {}}});
var assets=Object.freeze({upload:async function(b){return {id:'a'+Date.now(),url:'/_blob/a'+Date.now(),sizeBytes:b.size,contentType:b.type}}});
var sample=async function(p,o){var t='Situação geral: teste.';o&&o.onText&&o.onText({text:t});return {text:t}};
var M={user:user,db:db,assets:null,sample:null};
var cl=Object.freeze({use:function(n){return new Promise(function(r){setTimeout(function(){r(Object.prototype.hasOwnProperty.call(M,n)?M[n]:null)},250)})}});
window.claude=cl;
})();