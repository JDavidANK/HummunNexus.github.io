// js/pages/page-mundi.js
const MUNDI_PINS = [
  { name: "☀️ El Imperio del Sol", x: 380, y: 260, info: "Potencia central de Hummun. Arquitectura solar y órdenes de Corona." },
  { name: "🦁 Leonario de Hummurtar", x: 520, y: 390, info: "Tierra de gremios mercenarios, arenas y bastiones fronterizos." },
  { name: "⛩️ Imperio de Lusnaseraku", x: 1020, y: 280, info: "Archipiélago oriental de samuráis, forjas ancestrales y templos de Draco." },
  { name: "🤖 República de Áciral", x: 960, y: 460, info: "Centro de artífices, forjados y manufactura de pólvora." },
  { name: "🌑 El Imperio Oscuro", x: 610, y: 690, info: "Región sombría gobernada por casas Drow y portales a la Infraoscuridad." }
];
let mScale = 1, mX = 0, mY = 0, mDrag = false, sX = 0, sY = 0;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("mundiPins").innerHTML = MUNDI_PINS.map((p, i) =>
    `<div class="map-pin" style="left:${p.x}px; top:${p.y}px;" onclick="selectPin(${i})">${p.name}</div>`
  ).join("");
  const vp = document.getElementById("mundiViewport");
  vp.addEventListener("mousedown", e => { mDrag = true; sX = e.clientX - mX; sY = e.clientY - mY; });
  window.addEventListener("mouseup", () => mDrag = false);
  vp.addEventListener("mousemove", e => { if (!mDrag) return; mX = e.clientX - sX; mY = e.clientY - sY; applyMundi(); });
  vp.addEventListener("wheel", e => { e.preventDefault(); zoomMundi(e.deltaY < 0 ? 0.15 : -0.15); }, { passive: false });
});
function zoomMundi(d) { mScale = Math.min(2.5, Math.max(0.6, mScale + d)); applyMundi(); }
function resetMundi() { mScale = 1; mX = 0; mY = 0; applyMundi(); }
function applyMundi() { document.getElementById("mundiLayer").style.transform = `translate(${mX}px, ${mY}px) scale(${mScale})`; }
function selectPin(i) {
  const p = MUNDI_PINS[i];
  document.getElementById("mundiInfo").innerHTML = `<h3 style="color:var(--gold);">${p.name}</h3><p>${p.info}</p>`;
}