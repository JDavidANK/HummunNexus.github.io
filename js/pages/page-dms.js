document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("dmsTeamGrid");
  if (!grid || !window.HUMMUN_DMS) return;

  grid.innerHTML = window.HUMMUN_DMS.map(dm => `
    <article class="member-card">
      <div class="member-avatar">
        ${dm.avatar ? `<img src="${dm.avatar}" alt="${dm.name}" />` : dm.name.replace(/^DM\s+/i, "").charAt(0)}
      </div>
      <div class="member-name">${dm.name}</div>
      <span class="member-role">${dm.role || "Dungeon Master"}</span>
      <p class="member-quote">"${dm.quote || "Narrador de aventuras en Hummun."}"</p>
      <div style="display:flex; justify-content:center; gap:0.5rem; margin-top:1rem;">
        <a href="mailto:${dm.gmail}" class="btn btn-outline" style="padding:0.4rem 0.75rem; font-size:0.74rem;">Gmail</a>
        ${dm.whatsapp ? `<a href="https://wa.me/${dm.whatsapp}" target="_blank" class="btn btn-outline" style="padding:0.4rem 0.75rem; font-size:0.74rem;">WhatsApp</a>` : ""}
      </div>
    </article>
  `).join("");
});