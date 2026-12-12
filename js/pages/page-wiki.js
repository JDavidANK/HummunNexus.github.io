document.addEventListener("DOMContentLoaded", () => {
  const savedWiki = localStorage.getItem("hummun_custom_wiki");
  if (savedWiki) {
    try { window.WIKI_LORE = JSON.parse(savedWiki); } catch (e) {}
  }

  if (window.HummunAuth && window.HummunAuth.isAdmin()) {
    const panel = document.getElementById("adminWikiEditor");
    if (panel) panel.style.display = "block";
  }

  renderFullWiki();
  setupWheelScrollSpy();
});

function normalizeDriveImg(url) {
  if (!url) return "";
  const clean = url.trim();
  const match = clean.match(/\/d\/([a-zA-Z0-9_-]+)/) || clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (clean.includes("drive.google.com") && match) {
    return `https://lh3.googleusercontent.com/d/${match[1]}`;
  }
  return clean;
}

function renderFullWiki() {
  const q = (document.getElementById("wikiSearchInput")?.value || "").toLowerCase();
  const container = document.getElementById("wikiSectionsContainer");
  if (!container) return;

  const categories = [
    { key: "cronicas", label: "Crónicas de Campaña" },
    { key: "mundo", label: "Mundo y Cosmología" },
    { key: "clase", label: "Clases y Subclases" },
    { key: "raza", label: "Razas y Linajes" },
    { key: "cultura", label: "Culturas y Naciones" },
    { key: "religion", label: "Religiones y Deidades" }
  ];

  let rowCounter = 0;

  let html = categories.map(cat => {
    const items = (window.WIKI_LORE || []).filter(item =>
      item.category === cat.key &&
      (item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q))
    );
    if (!items.length) return "";

    const rowsHtml = items.map(item => {
      const isReverse = rowCounter % 2 === 1;
      rowCounter++;
      const imgUrl = normalizeDriveImg(item.coverImage || item.driveAsset);
      const excerpt = item.description.split(/\n+/)[0];

      return `
        <article class="wiki-split-row ${isReverse ? "reverse" : ""}" onclick="window.location.href='articulo.html?id=${item.id}'">
          <div class="wiki-split-text">
            <span class="wiki-split-kicker">${cat.label} &bull; ${item.date || "Archivo"}</span>
            <h3>${item.title}</h3>
            <p>${excerpt}</p>
            <div>
              <span class="btn btn-neon-outline" style="padding:0.5rem 1.05rem; font-size:0.75rem;">Leer Artículo Completo &rarr;</span>
            </div>
          </div>

          <div class="wiki-split-media">
            ${imgUrl
              ? `<img src="${imgUrl}" alt="${item.title}" />`
              : `<div class="wiki-media-placeholder">${item.title}</div>`
            }
          </div>
        </article>
      `;
    }).join("");

    return `<div id="sec-${cat.key}" class="wiki-showcase-band">${rowsHtml}</div>`;
  }).join("");

  // SECCIÓN ARMAS 5E
  const armas = (window.WIKI_ARMAS || []).filter(w =>
    w.name.toLowerCase().includes(q) || w.category.toLowerCase().includes(q)
  );
  if (!q || armas.length) {
    html += `
      <section id="sec-armas" class="wiki-table-section">
        <div class="section-heading">
          <div>
            <h2>Armas Oficiales D&amp;D 5e &amp; Sistema de Filo</h2>
            <p style="color:var(--text-muted);">Tabla de daño, peso métrico (kg) y estado de Puntos de Filo (PF).</p>
          </div>
        </div>
        <div class="panel" style="overflow-x:auto;">
          <table>
            <tr><th>Arma</th><th>Categoría</th><th>Daño</th><th>Propiedades</th><th>Peso</th><th>Sistema Filo</th></tr>
            ${armas.map(w => `
              <tr>
                <td><b>${w.name}</b></td>
                <td>${w.category}</td>
                <td>${w.damage}</td>
                <td>${w.properties}</td>
                <td>${w.weight}</td>
                <td>${w.filo}</td>
              </tr>
            `).join("")}
          </table>
        </div>
      </section>
    `;
  }

  // SECCIÓN BESTIARIO
  const mobs = (window.WIKI_BESTIARIO || []).filter(m =>
    m.name.toLowerCase().includes(q) || m.type.toLowerCase().includes(q)
  );
  if (!q || mobs.length) {
    html += `
      <section id="sec-bestiario" class="wiki-table-section">
        <div class="section-heading">
          <div>
            <h2>Bestiario de Hummun</h2>
            <p style="color:var(--text-muted);">Criaturas registradas y compatibilidad con Sentido Divino.</p>
          </div>
        </div>
        <div class="cards-grid">
          ${mobs.map(m => `
            <article class="panel">
              <div style="display:flex; justify-content:space-between; margin-bottom:0.45rem;">
                <span style="font-size:0.74rem; color:var(--blue-neon); font-weight:700; text-transform:uppercase;">${m.type}</span>
                <b style="color:var(--lavender-bright);">CR ${m.cr}</b>
              </div>
              <h3>${m.name}</h3>
              <p style="font-size:0.85rem; margin-bottom:0.4rem;"><b>CA:</b> ${m.ac} &bull; <b>PG:</b> ${m.hp} &bull; <b>Vel:</b> ${m.speed}</p>
              <p style="color:var(--text-muted); font-size:0.84rem;">${m.notes}</p>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  container.innerHTML = html;
}

function setupWheelScrollSpy() {
  const dots = document.querySelectorAll(".wheel-dot");
  if (!dots.length) return;

  window.addEventListener("scroll", () => {
    let activeId = "sec-cronicas";
    dots.forEach(dot => {
      const targetId = dot.getAttribute("data-target");
      const el = document.getElementById(targetId);
      if (el && el.getBoundingClientRect().top <= 240) {
        activeId = targetId;
      }
    });

    dots.forEach(dot => {
      dot.classList.toggle("active", dot.getAttribute("data-target") === activeId);
    });
  }, { passive: true });
}

async function addWikiEntryFromAdmin() {
  if (!window.HummunAuth || !window.HummunAuth.isAdmin()) return;

  const category = document.getElementById("edCategory").value;
  const title = document.getElementById("edTitle").value.trim();
  const subtitle = document.getElementById("edSubtitle").value.trim();
  const description = document.getElementById("edDesc").value.trim();
  const driveAsset = normalizeDriveImg(document.getElementById("edDrive").value.trim());

  if (!title || !description) return alert("Título y contenido son obligatorios.");

  window.WIKI_LORE.unshift({
    id: "lore-" + Date.now(),
    category,
    date: "Actualizado por Admin",
    title,
    subtitle,
    coverImage: driveAsset,
    description,
    driveAsset
  });

  localStorage.setItem("hummun_custom_wiki", JSON.stringify(window.WIKI_LORE));
  renderFullWiki();

  document.getElementById("edTitle").value = "";
  document.getElementById("edSubtitle").value = "";
  document.getElementById("edDesc").value = "";
  document.getElementById("edDrive").value = "";

  if (typeof publishFileToGitHub === "function" && localStorage.getItem("hummun_gh_token")) {
    await publishFileToGitHub("js/data/wiki-lore.js", `window.WIKI_LORE = ${JSON.stringify(window.WIKI_LORE, null, 2)};\n`, `Wiki: ${title}`);
  } else {
    alert("Artículo publicado en la Wiki.");
  }
}