// js/pages/page-historia.js
document.addEventListener("DOMContentLoaded", renderHistoria);
function renderHistoria() {
  const q = (document.getElementById("historiaSearch")?.value || "").toLowerCase();
  const list = window.HISTORIA_HUMMUN.filter(e =>
    e.era.toLowerCase().includes(q) || e.title.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q)
  );
  document.getElementById("timelineList").innerHTML = list.map(e => `
    <div class="tl-item">
      <div class="tl-era">${e.era} &bull; ${e.year}</div>
      <h3 style="margin:0.25rem 0;">${e.title}</h3>
      <p style="font-size:0.88rem; color:var(--text-muted);">${e.summary}</p>
    </div>
  `).join("");
}