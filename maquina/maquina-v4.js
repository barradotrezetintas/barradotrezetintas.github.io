/* Barrado Treze Tintas — simulador de tintometria (v4): marca → base → cor → dosar → bater */
(function () {
  "use strict";
  if (window.BarradoMaquina && window.BarradoMaquina.v === 4) return;
  var NS = "http://www.w3.org/2000/svg";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "https://wa.me/551636336330?text=";

  var COL = {
    AX: { n: "Amarelo Óxido", hex: "#C68A1E" }, AY: { n: "Amarelo Orgânico", hex: "#F2C200" },
    RX: { n: "Vermelho Óxido", hex: "#8A2B1C" }, RR: { n: "Vermelho Orgânico", hex: "#C8102E" },
    BL: { n: "Azul Ftalo", hex: "#0B2E86" }, GR: { n: "Verde Ftalo", hex: "#00664A" },
    VI: { n: "Violeta", hex: "#3F1F72" }, KX: { n: "Preto", hex: "#1B1B1D" }
  };
  var RING = ["AX", "AY", "RX", "RR", "VI", "BL", "GR", "KX"];
  /* tom: 0 claras, 1 médias, 2 fortes · r = ml de corante por galão (3,6 L) */
  var COLORS = [
    { n: "Branco Gelo", hex: "#EDEFEA", t: 0, r: { KX: 0.4, BL: 0.2 } },
    { n: "Palha", hex: "#EEE1BE", t: 0, r: { AX: 3, AY: 2 } },
    { n: "Rosa Chá", hex: "#EFD3C9", t: 0, r: { RX: 2.5, AX: 1 } },
    { n: "Azul Céu", hex: "#CFDFEC", t: 0, r: { BL: 1.8, KX: 0.3 } },
    { n: "Verde Água", hex: "#CDE6DA", t: 0, r: { GR: 2, AY: 1 } },
    { n: "Linho", hex: "#E0D9C4", t: 0, r: { AX: 2.4, KX: 0.8 } },
    { n: "Pêssego", hex: "#EFA982", t: 1, r: { RR: 9, AY: 14, AX: 5 } },
    { n: "Areia", hex: "#D2C19A", t: 1, r: { AX: 10, RX: 3, KX: 2 } },
    { n: "Lavanda", hex: "#B3A8D5", t: 1, r: { VI: 9, BL: 2, KX: 0.6 } },
    { n: "Azul Sereno", hex: "#7FA5C5", t: 1, r: { BL: 12, KX: 4, VI: 2 } },
    { n: "Verde Sálvia", hex: "#97AD8E", t: 1, r: { AX: 16, GR: 4, KX: 7 } },
    { n: "Cinza Concreto", hex: "#9A9A97", t: 1, r: { KX: 18, AX: 2 } },
    { n: "Terracota", hex: "#B85A3A", t: 2, r: { RX: 70, AX: 40 } },
    { n: "Coral Vivo", hex: "#E04346", t: 2, r: { RR: 60, AY: 35, AX: 4 } },
    { n: "Mostarda", hex: "#C9A02E", t: 2, r: { AX: 70, AY: 30, KX: 3 } },
    { n: "Verde Oliva", hex: "#5B6B3F", t: 2, r: { AX: 60, KX: 18, GR: 7 } },
    { n: "Azul Petróleo", hex: "#255065", t: 2, r: { BL: 55, GR: 20, KX: 25 } },
    { n: "Azul Barrado", hex: "#1D4484", t: 2, r: { BL: 90, VI: 12, KX: 6 } }
  ];
  /* bases: id mostrado, para quais tons (t) serve, cor do líquido */
  var BRANDS = [
    { n: "Suvinil", c: "#E4002B", bases: [
      { id: "A", d: "Cores claras", t: [0], hex: "#F6F6F2" },
      { id: "B", d: "Tons médios", t: [1], hex: "#EFEEE8" },
      { id: "C", d: "Cores fortes e escuras", t: [2], hex: "#E2E0D8" }] },
    { n: "Sherwin-Williams", c: "#005DAA", bases: [
      { id: "W", d: "Cores claras e médias", t: [0, 1], hex: "#F6F6F2" },
      { id: "Y", d: "Cores fortes e escuras", t: [2], hex: "#E8E3D2" }] },
    { n: "Coral", c: "#E3530F", bases: [
      { id: "A", d: "Cores claras", t: [0], hex: "#F6F6F2" },
      { id: "B", d: "Tons médios", t: [1], hex: "#EFEEE8" },
      { id: "C", d: "Cores fortes e escuras", t: [2], hex: "#E2E0D8" }] }
  ];
  var SIZES = [{ n: "0,9 L", l: 0.9, s: 0.66 }, { n: "3,6 L", l: 3.6, s: 0.84 }, { n: "18 L", l: 18, s: 1.06 }];
  var SHAKE = [1.4, 2.4, 3.4]; /* segundos de animação por tamanho */

  function fmt(v) { return (v < 10 ? v.toFixed(1) : Math.round(v).toString()).replace(".", ","); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lum(h) { var r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

  var CSS = "\
.mq4{--navy:#0e204c;--blue:#183579;--ink:#14161b;--muted:#5d6573;--line:rgba(20,22,27,.1);min-width:0;max-width:100%;border:1px solid var(--line);border-radius:24px;background:#fff;overflow:hidden;color:var(--ink);font-family:inherit}\
.mq4 *{box-sizing:border-box}\
.mq4-stage{position:relative;background:#eef0f3}\
.mq4-stage svg{display:block;width:100%;height:auto}\
.mq4 svg text{font-family:inherit}\
.mq4-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace!important}\
.mq4-can{transition:transform 1s cubic-bezier(.45,0,.2,1)}\
.mq4-lid{transition:transform .45s,opacity .45s}\
.mq4-lid.off{transform:translate(0,-30px);opacity:0}\
.mq4-clamp{transition:transform .5s cubic-bezier(.4,0,.2,1)}\
.mq4-door{transition:transform .6s cubic-bezier(.4,0,.2,1);transform-box:fill-box;transform-origin:0 50%}\
.mq4-door.open{transform:scaleX(.08)}\
.mq4-jet{opacity:0;transition:opacity .1s}.mq4-jet.on{opacity:1}\
.mq4.shake .mq4-sk{animation:mq4g .14s linear infinite;transform-box:fill-box;transform-origin:50% 50%}\
.mq4.shake .mq4-body2{animation:mq4v .07s linear infinite}\
@keyframes mq4g{0%{transform:rotate(-4deg)}25%{transform:translateY(-2px)}50%{transform:rotate(4deg)}75%{transform:translateY(2px)}100%{transform:rotate(-4deg)}}\
@keyframes mq4v{0%,100%{transform:translate(0,0)}50%{transform:translate(.6px,-.4px)}}\
.mq4-pnl{padding:14px 16px 16px;min-height:184px;display:flex;flex-direction:column;gap:10px}\
.mq4-hd{display:flex;align-items:center;gap:10px;min-height:28px}\
.mq4-hd b{font-size:15px;font-weight:700}\
.mq4-hd span{font-size:12px;color:var(--muted);font-weight:600;white-space:nowrap}\
.mq4-dots{display:flex;gap:4px;margin-left:auto}\
.mq4-dots i{width:18px;height:4px;border-radius:9px;background:#e1e4ea}\
.mq4-dots i.on{background:var(--blue)}\
.mq4-back{border:0;background:none;padding:4px 6px 4px 0;font:inherit;font-size:13px;color:var(--blue);font-weight:600;cursor:pointer;min-height:32px}\
.mq4-grid{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}\
.mq4-o{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;min-height:56px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font:inherit;color:var(--ink);text-align:left;cursor:pointer;transition:border-color .15s,background .15s}\
.mq4-o:hover{border-color:#9fb0d4}\
.mq4-o[aria-pressed=true]{border-color:var(--blue);background:#eef2fb}\
.mq4-o b{font-size:14px;display:flex;align-items:center;gap:8px}\
.mq4-o small{font-size:12px;color:var(--muted)}\
.mq4-o i{width:10px;height:10px;border-radius:50%;flex:none}\
.mq4-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}\
.mq4-sz{min-height:38px;padding:0 14px;border-radius:99px;border:1.5px solid var(--line);background:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer;color:var(--ink)}\
.mq4-sz[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}\
.mq4-sw{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}\
.mq4-sw button{position:relative;height:46px;border-radius:10px;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}\
.mq4-sw button[aria-pressed=true]{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--blue)}\
.mq4-sw button[aria-pressed=true]::after{content:'✓';position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:15px}\
.mq4-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 20px;border-radius:99px;border:0;background:var(--blue);color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;margin-left:auto}\
.mq4-b:hover{background:var(--navy)}.mq4-b[disabled]{opacity:.5;cursor:default}\
.mq4-b.gh{background:#fff;color:var(--ink);border:1px solid var(--line);margin-left:0}\
.mq4-b.wa{background:#1f9d55;margin-left:0}\
.mq4-sel{font-size:13px;color:var(--muted);flex:1;min-width:0}\
.mq4-sel b{color:var(--ink)}\
.mq4-fx{display:grid;gap:6px;font-size:13px}\
.mq4-fx div{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px}\
.mq4-fx i{width:12px;height:12px;border-radius:3px}\
.mq4-fx em{font-style:normal;font-variant-numeric:tabular-nums;color:var(--muted);min-width:84px;text-align:right}\
.mq4-fx u{grid-column:1/-1;display:block;height:4px;border-radius:9px;background:#eef0f3;overflow:hidden;text-decoration:none}\
.mq4-fx u s{display:block;height:100%;width:0;background:var(--blue)}\
.mq4-done{display:flex;gap:14px;align-items:center}\
.mq4-done>i{width:64px;height:64px;border-radius:16px;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}\
.mq4-done p{margin:2px 0 0;font-size:13px;color:var(--muted);line-height:1.45}\
.mq4-note{margin:0;font-size:11.5px;color:var(--muted);line-height:1.45}\
@media (max-width:520px){.mq4-pnl{padding:12px}.mq4-sw button{height:40px}.mq4-grid{grid-template-columns:1fr 1fr}.mq4-dots{display:none}}\
@media (prefers-reduced-motion:reduce){.mq4-can,.mq4-lid,.mq4-clamp,.mq4-door{transition-duration:.01s}.mq4.shake .mq4-sk,.mq4.shake .mq4-body2{animation:none}}\
";

  /* ---------- cena ---------- */
  var CX = 230, CY = 120, RX = 112, RY = 17;
  var P = { off: [-70, 338], disp: [230, 338], shk: [655, 340], out: [478, 392] };
  function scene() {
    var g = function (id, stops, v) { return '<linearGradient id="' + id + '"' + (v ? ' x1="0" y1="0" x2="0" y2="1"' : ' x1="0" x2="1"') + ">" + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join("") + "</linearGradient>"; };
    var grill = ""; for (var i = 0; i < 9; i++) grill += '<line x1="' + (172 + i * 14.5) + '" y1="337" x2="' + (172 + i * 14.5) + '" y2="345" stroke="#7d838c" stroke-width="1.2"/>';
    var vent = ""; for (i = 0; i < 6; i++) vent += '<rect x="' + (588 + i * 7) + '" y="176" width="3.2" height="16" rx="1.5" fill="#b9bdc4"/>';
    return '<svg viewBox="0 0 800 410" role="img" aria-label="Máquina tintométrica e agitador da Barrado">' +
      "<defs>" +
      g("q4wall", [[0, "#f3f4f6"], [1, "#e4e7ec"]], 1) +
      g("q4body", [[0, "#cfd3d9"], [.12, "#f4f5f7"], [.55, "#eceef1"], [.9, "#dfe2e6"], [1, "#c3c8cf"]]) +
      g("q4side", [[0, "#e9ebee"], [1, "#c9cdd3"]], 1) +
      g("q4bay", [[0, "#1b1f25"], [.25, "#2c323b"], [1, "#3d444e"]], 1) +
      g("q4met", [[0, "#8a9099"], [.3, "#eef0f3"], [.55, "#c5cad1"], [1, "#858c96"]]) +
      g("q4can", [[0, "#9aa0a8"], [.25, "#f1f3f5"], [.5, "#d3d7dc"], [.8, "#b5bac2"], [1, "#8d939c"]]) +
      g("q4dome", [[0, "#ffffff", .5], [.4, "#ffffff", .05], [1, "#ffffff", .25]]) +
      g("q4glass", [[0, "#ffffff", .22], [.35, "#ffffff", .02], [.42, "#ffffff", .16], [.5, "#ffffff", .02], [1, "#ffffff", .08]]) +
      g("q4scr", [[0, "#0d1d40"], [1, "#16306a"]], 1) +
      g("q4in", [[0, "#15181d"], [1, "#2d333c"]], 1) +
      '<radialGradient id="q4sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="q4topc"><ellipse cx="0" cy="-92" rx="31" ry="6.5"/></clipPath>' +
      '<clipPath id="q4win"><rect x="582" y="222" width="146" height="134" rx="6"/></clipPath>' +
      "</defs>" +
      '<rect width="800" height="380" fill="url(#q4wall)"/><rect y="380" width="800" height="30" fill="#d9dde3"/><rect y="378" width="800" height="3" fill="#c9ced6"/>' +
      '<ellipse cx="232" cy="384" rx="160" ry="11" fill="url(#q4sh)"/><ellipse cx="655" cy="384" rx="120" ry="9" fill="url(#q4sh)"/><ellipse cx="455" cy="383" rx="44" ry="5" fill="url(#q4sh)"/>' +
      /* --- dosadora --- */
      '<rect x="112" y="148" width="236" height="232" rx="9" fill="url(#q4body)"/>' +
      '<rect x="112" y="148" width="236" height="6" rx="3" fill="#fafbfc"/>' +
      '<rect x="148" y="176" width="164" height="180" rx="7" fill="url(#q4bay)"/>' +
      '<rect x="148" y="176" width="164" height="10" rx="5" fill="#000" opacity=".25"/>' +
      '<rect x="164" y="334" width="132" height="12" rx="2" fill="url(#q4met)"/>' + grill +
      '<rect x="216" y="176" width="28" height="14" rx="2" fill="#5a616b"/><path d="M220,190 L240,190 L236,202 L224,202 Z" fill="url(#q4met)"/><circle cx="230" cy="203" r="2.4" fill="#2c3038"/>' +
      '<circle data-k="dled" cx="290" cy="186" r="3" fill="#6c737d"/>' +
      '<rect class="mq4-jet" data-k="jet" x="228.6" y="205" width="2.8" height="60" rx="1.4" fill="#000"/>' +
      '<rect x="196" y="361" width="68" height="11" rx="2" fill="#d7dbe0" stroke="#bfc4cb" stroke-width=".8"/><text x="230" y="369" font-size="6.5" text-anchor="middle" fill="#183579" font-weight="800" letter-spacing="1">BARRADO TINT</text>' +
      '<rect x="120" y="378" width="16" height="5" rx="1.5" fill="#6c737d"/><rect x="324" y="378" width="16" height="5" rx="1.5" fill="#6c737d"/>' +
      /* torre de corantes (carrossel) */
      '<path d="M106,120 L106,150 A124,20 0 0 0 354,150 L354,120 Z" fill="url(#q4body)"/>' +
      '<path d="M106,138 L354,138 L354,146 A124,20 0 0 1 106,146 Z" fill="#183579" opacity=".9"/>' +
      '<ellipse cx="230" cy="120" rx="124" ry="20" fill="#3a4049"/><ellipse cx="230" cy="118" rx="118" ry="17" fill="#4a515b"/>' +
      '<g data-k="ring"></g>' +
      '<path d="M108,120 C108,44 352,44 352,120 A122,19 0 0 1 108,120 Z" fill="url(#q4dome)" stroke="#ffffff" stroke-opacity=".7" stroke-width="1"/>' +
      '<path d="M130,96 C150,64 200,54 236,54" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="230" cy="54" rx="16" ry="3.5" fill="#d4d8de"/>' +
      /* --- monitor --- */
      '<rect x="451" y="246" width="8" height="134" fill="#3a3f47"/><ellipse cx="455" cy="380" rx="30" ry="4" fill="#2f343b"/>' +
      '<rect x="392" y="160" width="126" height="86" rx="5" fill="#1a1d22"/><rect x="398" y="166" width="114" height="72" rx="2" fill="url(#q4scr)"/>' +
      '<g class="mq4-mono"><text x="404" y="178" font-size="6.5" fill="#7fa6ff" font-weight="700" class="mq4-mono">SISTEMA TINTOMÉTRICO</text>' +
      '<text data-m="1" x="404" y="193" font-size="8.5" fill="#fff" font-weight="700" class="mq4-mono">PRONTO</text>' +
      '<text data-m="2" x="404" y="205" font-size="6.5" fill="#c7d4f0" class="mq4-mono"></text>' +
      '<text data-m="3" x="404" y="215" font-size="6.5" fill="#c7d4f0" class="mq4-mono"></text></g>' +
      '<rect x="404" y="224" width="102" height="5" rx="2.5" fill="#0a1430"/><rect data-m="bar" x="404" y="224" width="0" height="5" rx="2.5" fill="#F7941D"/>' +
      /* --- agitador --- */
      '<g class="mq4-body2">' +
      '<rect x="560" y="166" width="190" height="212" rx="9" fill="url(#q4body)"/>' +
      '<rect x="560" y="166" width="190" height="34" rx="9" fill="url(#q4side)"/>' + vent +
      '<rect x="640" y="174" width="34" height="18" rx="2" fill="#0c1a12"/><text data-k="tm" x="657" y="187" font-size="9" fill="#47f08a" text-anchor="middle" class="mq4-mono">0:00</text>' +
      '<circle cx="690" cy="183" r="8" fill="url(#q4met)" stroke="#7d838c"/><rect x="689" y="176" width="2" height="7" rx="1" fill="#22262c"/>' +
      '<circle data-k="go" cx="713" cy="183" r="6.5" fill="#1fa34a" stroke="#137a35"/><circle cx="732" cy="183" r="6.5" fill="#d32f2f" stroke="#951c1c"/>' +
      '<rect x="570" y="208" width="170" height="160" rx="7" fill="#c8ccd2"/>' +
      '<rect x="582" y="222" width="146" height="134" rx="6" fill="url(#q4in)"/>' +
      '<g clip-path="url(#q4win)"><rect x="594" y="222" width="5" height="134" fill="#6b717b"/><rect x="711" y="222" width="5" height="134" fill="#6b717b"/>' +
      '<g class="mq4-sk"><rect x="598" y="341" width="114" height="8" rx="2" fill="url(#q4met)"/></g>' +
      '<g class="mq4-clamp" data-k="clamp"><g class="mq4-sk"><rect x="649" y="222" width="12" height="14" fill="#5b616b"/><rect x="598" y="234" width="114" height="8" rx="2" fill="url(#q4met)"/></g></g></g>' +
      "</g>" +
      /* lata (fica entre o interior e o vidro do agitador) */
      '<g class="mq4-can" data-k="can"><g class="mq4-sk" data-k="cansk">' +
      '<ellipse cx="0" cy="1" rx="38" ry="5" fill="#000" opacity=".18"/>' +
      '<path data-k="hdl" d="M-35,-66 C-35,-124 35,-124 35,-66" fill="none" stroke="#7d848e" stroke-width="2.4" opacity="0"/>' +
      '<rect x="-37" y="-92" width="74" height="92" rx="3" fill="url(#q4can)"/>' +
      '<rect x="-37" y="-6" width="74" height="3" fill="#9aa0a8"/><rect x="-37" y="-88" width="74" height="3" fill="#9aa0a8"/>' +
      '<rect x="-30" y="-72" width="60" height="50" rx="2" fill="#fff"/>' +
      '<rect x="-30" y="-72" width="60" height="12" fill="#183579"/><text x="0" y="-63" font-size="7.5" fill="#fff" text-anchor="middle" font-weight="800" letter-spacing=".5">BARRADO</text>' +
      '<text data-k="lb" x="0" y="-50" font-size="7" fill="#14161b" text-anchor="middle" font-weight="700"></text>' +
      '<text data-k="lb2" x="0" y="-40" font-size="6.5" fill="#5d6573" text-anchor="middle"></text>' +
      '<rect data-k="chip" x="-24" y="-35" width="48" height="8" rx="1.5" fill="#f1f2f4"/>' +
      '<ellipse cx="0" cy="-92" rx="37" ry="8.5" fill="#bfc4cb" stroke="#8e959f" stroke-width=".8"/>' +
      '<ellipse data-k="paint" cx="0" cy="-92" rx="31" ry="6.5" fill="#F6F6F2"/>' +
      '<g data-k="blobs" clip-path="url(#q4topc)"></g>' +
      '<g class="mq4-lid" data-k="lid"><ellipse cx="0" cy="-93" rx="38" ry="9" fill="url(#q4met)" stroke="#7d848e" stroke-width=".8"/><ellipse cx="0" cy="-95" rx="27" ry="5.5" fill="#dde0e4"/></g>' +
      "</g></g>" +
      /* porta de vidro do agitador */
      '<g class="mq4-body2"><g class="mq4-door" data-k="door"><rect x="582" y="222" width="146" height="134" rx="6" fill="url(#q4glass)" stroke="#9aa0a8" stroke-width="2"/><rect x="718" y="268" width="5" height="40" rx="2.5" fill="#6b717b"/></g>' +
      '<text x="655" y="374" font-size="8" fill="#183579" text-anchor="middle" font-weight="800" letter-spacing="1.5">BARRADO MIX</text></g>' +
      "</svg>";
  }

  function mount(root) {
    if (!root || root.__mq4) return; root.__mq4 = 1;
    if (!document.getElementById("mq4-css")) { var st = document.createElement("style"); st.id = "mq4-css"; st.textContent = CSS; document.head.appendChild(st); }
    var S = { b: 0, base: 0, size: 1, c: -1, busy: false };
    var w = document.createElement("div"); w.className = "mq4";
    w.innerHTML = '<div class="mq4-stage">' + scene() + '</div><div class="mq4-pnl" data-k="pnl" aria-live="polite"></div>';
    root.innerHTML = ""; root.appendChild(w);
    var q = function (k) { return w.querySelector('[data-k="' + k + '"]'); };
    var M = function (k) { return w.querySelector('[data-m="' + k + '"]'); };
    var can = q("can"), pnl = q("pnl"), jet = q("jet");
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, RM ? 20 : ms); }); };

    /* carrossel de corantes */
    var ring = q("ring"), ang = 0, items = RING.map(function (id, i) {
      var c = COL[id], el = document.createElementNS(NS, "g");
      el.innerHTML = '<rect x="-13" y="-40" width="26" height="40" rx="4" fill="url(#q4can)"/><rect x="-13" y="-30" width="26" height="12" fill="' + c.hex + '"/>' +
        '<text x="0" y="-21.5" font-size="7" text-anchor="middle" fill="#fff" font-weight="700">' + id + '</text>' +
        '<ellipse cx="0" cy="-40" rx="13" ry="3.4" fill="#d9dce1"/><ellipse cx="0" cy="-41" rx="6" ry="1.8" fill="' + c.hex + '"/>';
      ring.appendChild(el); return { id: id, el: el, a0: i * Math.PI * 2 / RING.length };
    });
    function layout() {
      items.map(function (o) {
        var a = o.a0 + ang, d = Math.cos(a), s = 0.8 + 0.2 * (d + 1) / 2;
        o.el.setAttribute("transform", "translate(" + (CX + RX * Math.sin(a)).toFixed(1) + "," + (CY + RY * d).toFixed(1) + ") scale(" + s.toFixed(3) + ")");
        o.el.style.opacity = (0.6 + 0.4 * (d + 1) / 2).toFixed(2); o.d = d; return o;
      }).sort(function (a, b) { return a.d - b.d; }).forEach(function (o) { ring.appendChild(o.el); });
    }
    function spinTo(id) {
      return new Promise(function (res) {
        var o = items.filter(function (x) { return x.id === id; })[0], T = Math.PI * 2, tgt = -o.a0;
        var diff = ((tgt - ang) % T + T * 1.5) % T - T / 2, from = ang, D = RM ? 1 : 250 + Math.abs(diff) * 230, t0 = null;
        (function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / D), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; ang = from + diff * e; layout(); if (p < 1) requestAnimationFrame(f); else res(); })(performance.now());
      });
    }
    layout();

    function B() { return BRANDS[S.b]; } function BA() { return B().bases[S.base]; } function Z() { return SIZES[S.size]; } function C() { return COLORS[S.c]; }
    function place(p) { var z = Z(), x = P[p]; can.style.transform = "translate(" + x[0] + "px," + x[1] + "px) scale(" + z.s + ")"; q("hdl").setAttribute("opacity", S.size === 2 ? "1" : "0"); }
    function lid(on) { q("lid").classList.toggle("off", !on); }
    function mon(a, b, c) { if (a != null) M(1).textContent = a; if (b != null) M(2).textContent = b; if (c != null) M(3).textContent = c; }
    function bar(p) { M("bar").setAttribute("width", (102 * Math.max(0, Math.min(1, p))).toFixed(1)); }
    function label() {
      q("lb").textContent = (B().n.length > 10 ? B().n.split("-")[0] : B().n).toUpperCase() + " · BASE " + BA().id;
      q("lb2").textContent = Z().n + (S.c >= 0 ? " · " + C().n : "");
      q("chip").setAttribute("fill", S.c >= 0 && q("lid").classList.contains("done") ? C().hex : "#f1f2f4");
    }
    function recipe() { return RING.filter(function (id) { return C().r[id]; }).map(function (id) { return { id: id, ml: C().r[id] * Z().l / 3.6 }; }); }

    var TITLES = ["Escolha a marca", "Escolha a base", "Escolha a cor", "Dosagem", "Agitação", "Pronto"];
    function head(n, back) {
      return '<div class="mq4-hd">' + (back ? '<button class="mq4-back" data-a="back" type="button">‹ Voltar</button>' : "") + "<b>" + TITLES[n] + '</b><span>Passo ' + Math.min(n + 1, 5) + " de 5</span>" +
        '<div class="mq4-dots" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i <= n ? "on" : "") + '"></i>'; }).join("") + "</div></div>";
    }
    function onBack(fn) { var b = pnl.querySelector('[data-a="back"]'); if (b) b.addEventListener("click", fn); }

    function stepBrand() {
      reset(); mon("PRONTO", "Selecione a marca", ""); bar(0);
      pnl.innerHTML = head(0) + '<div class="mq4-grid">' + BRANDS.map(function (b, i) {
        return '<button type="button" class="mq4-o" data-i="' + i + '" aria-pressed="' + (S.bp && i === S.b) + '"><b><i style="background:' + b.c + '"></i>' + b.n + "</b><small>Bases " + b.bases.map(function (x) { return x.id; }).join(", ").replace(/, ([^,]*)$/, " e $1") + "</small></button>";
      }).join("") + '</div><p class="mq4-note">As cores aparecem diferentes em cada tela. Confirme sempre com um especialista da loja.</p>';
      pnl.querySelectorAll(".mq4-o").forEach(function (o) { o.addEventListener("click", function () { S.b = +o.dataset.i; S.bp = 1; S.base = 0; S.c = -1; stepBase(); }); });
    }
    function stepBase() {
      mon(B().n.toUpperCase(), "Selecione base e tamanho", "");
      pnl.innerHTML = head(1, 1) + '<div class="mq4-grid">' + B().bases.map(function (b, i) {
        return '<button type="button" class="mq4-o" data-i="' + i + '" aria-pressed="' + (i === S.base) + '"><b>Base ' + b.id + "</b><small>" + b.d + "</small></button>";
      }).join("") + '</div><div class="mq4-row"><span class="mq4-sel">Tamanho da lata</span>' + SIZES.map(function (z, i) {
        return '<button type="button" class="mq4-sz" data-z="' + i + '" aria-pressed="' + (i === S.size) + '">' + z.n + "</button>";
      }).join("") + '</div><div class="mq4-row"><button type="button" class="mq4-b" data-a="go">Ver as cores ›</button></div>';
      var upd = function () { pnl.querySelectorAll(".mq4-o").forEach(function (x) { x.setAttribute("aria-pressed", String(+x.dataset.i === S.base)); }); pnl.querySelectorAll(".mq4-sz").forEach(function (x) { x.setAttribute("aria-pressed", String(+x.dataset.z === S.size)); }); label(); if (!S.busy) place("disp"); };
      pnl.querySelectorAll(".mq4-o").forEach(function (o) { o.addEventListener("click", function () { S.base = +o.dataset.i; S.c = -1; upd(); }); });
      pnl.querySelectorAll(".mq4-sz").forEach(function (o) { o.addEventListener("click", function () { S.size = +o.dataset.z; upd(); }); });
      onBack(stepBrand);
      pnl.querySelector('[data-a="go"]').addEventListener("click", stepColor);
      label(); place("disp");
    }
    function stepColor() {
      var list = COLORS.map(function (c, i) { return i; }).filter(function (i) { return BA().t.indexOf(COLORS[i].t) >= 0; });
      if (list.indexOf(S.c) < 0) S.c = -1;
      mon("BASE " + BA().id + " · " + Z().n, "Selecione a cor", "");
      pnl.innerHTML = head(2, 1) + '<div class="mq4-sw">' + list.map(function (i) {
        var c = COLORS[i]; return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === S.c) + '" aria-label="' + esc(c.n) + '" title="' + esc(c.n) + '" style="background:' + c.hex + ";color:" + (lum(c.hex) > .6 ? "#14161b" : "#fff") + '"></button>';
      }).join("") + '</div><div class="mq4-row"><span class="mq4-sel" data-k="sel"></span><button type="button" class="mq4-b" data-a="go">Dosar ›</button></div>';
      var go = pnl.querySelector('[data-a="go"]');
      var upd = function () {
        pnl.querySelectorAll(".mq4-sw button").forEach(function (x) { x.setAttribute("aria-pressed", String(+x.dataset.i === S.c)); });
        go.disabled = S.c < 0; q("sel").innerHTML = S.c < 0 ? "Toque numa cor" : "<b>" + esc(C().n) + "</b> · " + B().n + " Base " + BA().id + " · " + Z().n;
        if (S.c >= 0) mon(C().n.toUpperCase(), "Base " + BA().id + " · " + Z().n, recipe().length + " corantes");
        label();
      };
      pnl.querySelectorAll(".mq4-sw button").forEach(function (o) { o.addEventListener("click", function () { S.c = +o.dataset.i; upd(); }); });
      onBack(stepBase); go.addEventListener("click", dose); upd();
    }
    function fxHtml() { return '<div class="mq4-fx">' + recipe().map(function (x) { return '<div><i style="background:' + COL[x.id].hex + '"></i><span>' + x.id + " · " + COL[x.id].n + '</span><em data-ml="' + x.id + '">0 / ' + fmt(x.ml) + ' ml</em><u><s data-bar="' + x.id + '"></s></u></div>'; }).join("") + "</div>"; }
    function blob(id, k, f) {
      var gb = q("blobs"), b = gb.querySelector('[data-b="' + id + '"]');
      if (!b) { b = document.createElementNS(NS, "ellipse"); b.setAttribute("data-b", id); b.setAttribute("cx", String(-12 + k * 12)); b.setAttribute("cy", String(-92 + (k % 2 ? 1.5 : -1))); b.setAttribute("fill", COL[id].hex); gb.appendChild(b); }
      var r = 2 + 8 * f; b.setAttribute("rx", r.toFixed(1)); b.setAttribute("ry", (r * 0.34).toFixed(1));
    }
    async function dose() {
      S.busy = true; var R = recipe(), tot = R.reduce(function (s, x) { return s + x.ml; }, 0), done = 0;
      pnl.innerHTML = head(3) + fxHtml() + '<div class="mq4-row"><span class="mq4-sel">A máquina gira até cada corante e dosa a quantidade exata.</span><button type="button" class="mq4-b" disabled>Dosando…</button></div>';
      q("paint").setAttribute("fill", BA().hex); q("blobs").innerHTML = ""; lid(true); place("disp");
      await wait(300); lid(false); await wait(450);
      q("dled").setAttribute("fill", "#47f08a");
      for (var k = 0; k < R.length; k++) {
        var x = R[k]; mon("DOSANDO", x.id + " · " + COL[x.id].n, ""); await spinTo(x.id);
        jet.setAttribute("fill", COL[x.id].hex); jet.setAttribute("height", String(Math.max(8, P.disp[1] - 92 * Z().s - 205))); jet.classList.add("on");
        var D = RM ? 1 : 500 + Math.min(1100, x.ml * 18), t0 = performance.now();
        await new Promise(function (res) {
          (function f(ts) {
            var p = Math.min(1, (ts - t0) / D); blob(x.id, k, p);
            var em = pnl.querySelector('[data-ml="' + x.id + '"]'), sb = pnl.querySelector('[data-bar="' + x.id + '"]');
            if (em) em.textContent = fmt(x.ml * p) + " / " + fmt(x.ml) + " ml"; if (sb) sb.style.width = (p * 100) + "%";
            mon(null, null, fmt(x.ml * p) + " ml"); bar((done + x.ml * p) / tot);
            if (p < 1) requestAnimationFrame(f); else res();
          })(t0);
        });
        jet.classList.remove("on"); done += x.ml; await wait(180);
      }
      q("dled").setAttribute("fill", "#6c737d"); lid(true);
      mon("DOSAGEM OK", C().n.toUpperCase(), fmt(tot) + " ml dosados"); S.busy = false;
      var row = pnl.querySelector(".mq4-row"); row.innerHTML = '<span class="mq4-sel">Dosagem concluída. Agora a lata vai para o agitador.</span><button type="button" class="mq4-b" data-a="go">Bater ›</button>';
      row.querySelector('[data-a="go"]').addEventListener("click", shake);
    }
    async function shake() {
      S.busy = true; var secs = [1, 2, 3][S.size], dur = SHAKE[S.size] * 1000;
      pnl.innerHTML = head(4) + '<div class="mq4-fx"><div><i style="background:#1fa34a"></i><span data-k="st">Levando a lata ao agitador…</span><em data-k="cd"></em><u><s data-k="sb"></s></u></div></div><div class="mq4-row"><span class="mq4-sel">O agitador gira e balança a lata para misturar o corante por igual.</span><button type="button" class="mq4-b" disabled>Batendo…</button></div>';
      var stx = q("st"), cd = q("cd"), sb = q("sb");
      q("door").classList.add("open"); await wait(500);
      place("shk"); await wait(1050);
      q("clamp").style.transform = "translateY(" + (P.shk[1] - 92 * Z().s - 2 - 242) + "px)"; await wait(550);
      q("door").classList.remove("open"); await wait(550);
      stx.textContent = "Agitando"; q("go").setAttribute("fill", "#47f08a"); w.classList.add("shake"); mon("AGITANDO", C().n.toUpperCase(), "");
      var t0 = Date.now();
      await new Promise(function (res) {
        var iv = setInterval(function () {
          var p = Math.min(1, (Date.now() - t0) / (RM ? 1 : dur)), left = Math.ceil(secs * 60 * (1 - p));
          var t = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); q("tm").textContent = t; cd.textContent = t; sb.style.width = (p * 100) + "%"; bar(p);
          if (p >= 0.5) q("blobs").innerHTML = "";
          if (p >= 0.5) q("paint").setAttribute("fill", C().hex);
          if (p >= 1) { clearInterval(iv); res(); }
        }, 60);
      });
      w.classList.remove("shake"); q("go").setAttribute("fill", "#1fa34a"); q("tm").textContent = "0:00"; stx.textContent = "Pronto";
      q("door").classList.add("open"); await wait(500); q("clamp").style.transform = ""; await wait(450);
      place("out"); await wait(1000); q("door").classList.remove("open");
      q("lid").classList.add("done"); label(); lid(false); S.busy = false;
      finish();
    }
    function finish() {
      mon("COR PRONTA", C().n.toUpperCase(), B().n + " · Base " + BA().id);
      var msg = "Olá! Montei a cor " + C().n + " (" + C().hex + ") no site: " + B().n + ", Base " + BA().id + ", lata de " + Z().n + ". Quero fazer essa tinta!";
      pnl.innerHTML = head(5) + '<div class="mq4-done"><i style="background:' + C().hex + '"></i><div><b>' + esc(C().n) + "</b> · " + C().hex + "<p>" + B().n + " Base " + BA().id + " · lata de " + Z().n + ". Na loja a gente faz essa mesma receita na máquina de verdade. A cor na tela pode variar: confirme com um especialista.</p></div></div>" +
        '<div class="mq4-row"><a class="mq4-b wa" target="_blank" rel="noreferrer" href="' + WA + encodeURIComponent(msg) + '">Pedir essa cor</a><button type="button" class="mq4-b gh" data-a="again">Fazer outra cor</button></div>';
      pnl.querySelector('[data-a="again"]').addEventListener("click", function () { reset(); place("disp"); stepColor(); });
    }
    function reset() {
      q("lid").classList.remove("done"); lid(true); q("blobs").innerHTML = ""; q("paint").setAttribute("fill", "#F6F6F2"); q("clamp").style.transform = ""; q("door").classList.remove("open"); bar(0);
      if (S.c >= 0) label();
    }
    can.style.transition = "none"; place("off"); label(); can.getBoundingClientRect(); can.style.transition = "";
    stepBrand();
  }
  window.BarradoMaquina = { v: 4, mount: mount, colors: COLORS, brands: BRANDS };
})();
