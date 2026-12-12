// js/pages/page-guias.js
document.addEventListener("DOMContentLoaded", () => {
  const sb = document.getElementById("guidesSidebar");
  sb.innerHTML = window.GUIAS_HUMMUN.map((g, i) =>
    `<button class="guide-tab ${i === 0 ? "active" : ""}" onclick="openGuide(${i}, this)">${g.title}</button>`
  ).join("");
  document.getElementById("guideBody").innerHTML = window.GUIAS_HUMMUN[0].html;
});
function openGuide(idx, btn) {
  document.querySelectorAll(".guide-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("guideBody").innerHTML = window.GUIAS_HUMMUN[idx].html;
}