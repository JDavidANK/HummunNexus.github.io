let editingWikiId = null;

document.addEventListener("DOMContentLoaded", () => {
  const baseLore = Array.isArray(window.WIKI_LORE) ? [...window.WIKI_LORE] : [];
  const savedWiki = localStorage.getItem("hummun_custom_wiki");
  if (savedWiki) {
    try {
      const parsed = JSON.parse(savedWiki);
      if (Array.isArray(parsed) && parsed.length) {
        window.WIKI_LORE = parsed.map(entry => {
          const baseMatch = baseLore.find(b => b.id === entry.id);
          if (baseMatch && (!entry.coverImage || entry.coverImage.includes("unsplash"))) {
            return { ...entry, coverImage: baseMatch.coverImage, driveAsset: baseMatch.coverImage };
          }
          return entry;
        });
      }
    } catch (e) {}
  }

  refreshAdminVisibility();
  renderFullWiki();
  setupWheelScrollSpy();
});

function hasWikiEditPermission() {
  if (!window.HummunAuth || typeof window.HummunAuth.getCurrentUser !== "function") return false;
  const user = window.HummunAuth.getCurrentUser();
  if (!user) return false;
  if (typeof window.HummunAuth.isAdmin === "function" && window.HummunAuth.isAdmin()) return true;
  return user.role === "admin" || user.role === "dm";
}

function refreshAdminVisibility() {
  const panel = document.getElementById("adminWikiEditor");
  if (!panel) return;
  panel.style.display = hasWikiEditPermission() ? "block" : "none";
}

function extractWikiDriveId(url) {
  if (!url) return "";
  const m = String(url).trim().match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).trim().match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : "";
}

function normalizeDriveImg(url) {
  if (!url) return "";
  const clean = url.trim();
  const id = extractWikiDriveId(clean);
  if (clean.includes("drive.google.com") && id) {
    return `https://drive.google.com/thumbnail?id=${id}&sz=w1400`;
  }
  return clean;
}

function handleWikiThumbError(imgEl, title) {
  if (!imgEl) return;
  const step = Number(imgEl.dataset.fbStep || "0");
  const raw = imgEl.dataset.rawUrl || "";
  const id = extractWikiDriveId(raw);

  if (step === 0 && id) {
    imgEl.dataset.fbStep = "1";
    imgEl.src = `https://lh3.googleusercontent.com/d/${id}`;
    return;
  }
  if (step === 1 && id) {
    imgEl.dataset.fbStep = "2";
    imgEl.src = `https://drive.google.com/uc?export=view&id=${id}`;
    return;
  }

  const parent = imgEl.parentElement;
  if (parent) {
    parent.innerHTML = `<div class="wiki-media-placeholder">${escapeHtml(title)}</div>`;
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSearchableText(item) {
  const parts = [
    item.title || "",
    item.subtitle || "",
    item.description || "",
    item.category || "",
    item.race || "",
    item.className || "",
    item.culture || "",
    item.deity || ""
  ];
  if (Array.isArray(item.sections)) {
    item.sections.forEach(sec => {
      parts.push(sec.heading || "", sec.body || "");
      if (Array.isArray(sec.subsections)) {
        sec.subsections.forEach(sub => parts.push(sub.title || "", sub.text || ""));
      }
      if (Array.isArray(sec.continents)) {
        sec.continents.forEach(c => parts.push(c.name || "", c.theme || "", c.cultures || ""));
      }
      if (Array.isArray(sec.gods)) {
        parts.push(...sec.gods);
      }
    });
  }
  return parts.join(" ").toLowerCase();
}

function openArticlePage(id) {
  window.location.href = `articulo.html?id=${encodeURIComponent(id)}`;
}

function renderFullWiki() {
  refreshAdminVisibility();
  const q = (document.getElementById("wikiSearchInput")?.value || "").toLowerCase().trim();
  const container = document.getElementById("wikiSectionsContainer");
  if (!container) return;

  const canEdit = hasWikiEditPermission();

  const categories = [
    { key: "mundo", label: "Mundo y Cosmología" },
    { key: "personaje", label: "Personajes de Hummun" },
    { key: "cronicas", label: "Crónicas de Campaña" },
    { key: "clase", label: "Clases y Subclases" },
    { key: "raza", label: "Razas y Linajes" },
    { key: "cultura", label: "Culturas y Naciones" },
    { key: "religion", label: "Religiones y Deidades" }
  ];

  let rowCounter = 0;

  let html = categories.map(cat => {
    const items = (window.WIKI_LORE || []).filter(item =>
      item.category === cat.key &&
      (!q || getSearchableText(item).includes(q))
    );
    if (!items.length) return "";

    const rowsHtml = items.map(item => {
      const rawUrl = item.coverImage || item.driveAsset || "";
      const imgUrl = normalizeDriveImg(rawUrl);
      const excerpt = (item.description || "").split(/\n+/)[0];
      const isCharacter = cat.key === "personaje" || item.template === "character";
      const isReverse = rowCounter % 2 === 1;
      rowCounter++;

      const charBadgesHtml = isCharacter
        ? `
          <div class="wiki-char-pills" style="margin-bottom:1.15rem;">
            ${item.race ? `<span>${escapeHtml(item.race)}</span>` : ""}
            ${item.className ? `<span>${escapeHtml(item.className)}</span>` : ""}
            ${item.culture ? `<span>${escapeHtml(item.culture)}</span>` : ""}
          </div>
        `
        : "";

      return `
        <article class="wiki-split-row ${isReverse ? "reverse" : ""} ${isCharacter ? "wiki-split-character" : ""}"
          onclick="openArticlePage('${escapeHtml(item.id)}')">
          <div class="wiki-split-text">
            <div class="wiki-card-head-row">
              <span class="wiki-split-kicker" style="${isCharacter ? "color:#fda4af;" : ""}">
                ${escapeHtml(cat.label)} &bull; ${escapeHtml(item.date || "Archivo")}
              </span>
              ${canEdit ? `
                <button type="button" class="btn btn-outline" style="padding:0.25rem 0.6rem; font-size:0.7rem;"
                  onclick="event.stopPropagation(); startEditWikiEntry('${escapeHtml(item.id)}')">
                  ✏️ Editar
                </button>
              ` : ""}
            </div>
            <h3 style="${isCharacter ? "color:#fde047;" : ""}">${escapeHtml(item.title)}</h3>
            ${item.subtitle ? `<div class="wiki-split-subtitle" style="${isCharacter ? "color:#fda4af; font-style:italic;" : ""}">${escapeHtml(item.subtitle)}</div>` : ""}
            <p>${escapeHtml(excerpt)}</p>
            ${charBadgesHtml}
            <div>
              <span class="btn ${isCharacter ? "btn-lavender" : "btn-neon-outline"}" style="padding:0.5rem 1.05rem; font-size:0.75rem;">
                ${isCharacter ? "Abrir Expediente Completo" : "Leer Artículo Completo"} &rarr;
              </span>
            </div>
          </div>

          <div class="wiki-split-media ${isCharacter ? "is-character-media" : ""}">
            ${imgUrl
              ? `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}" data-raw-url="${escapeHtml(rawUrl)}" data-fb-step="0" onerror="handleWikiThumbError(this, '${escapeHtml(item.title)}')" />`
              : `<div class="wiki-media-placeholder">${escapeHtml(item.title)}</div>`
            }
          </div>
        </article>
      `;
    }).join("");

    return `
      <section id="sec-${cat.key}" class="wiki-showcase-band">
        <div class="wiki-band-divider">
          <h2>${escapeHtml(cat.label)}</h2>
          <div class="wiki-band-line"></div>
        </div>
        <div>
          ${rowsHtml}
        </div>
      </section>
    `;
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
                <td><b>${escapeHtml(w.name)}</b></td>
                <td>${escapeHtml(w.category)}</td>
                <td>${escapeHtml(w.damage)}</td>
                <td>${escapeHtml(w.properties)}</td>
                <td>${escapeHtml(w.weight)}</td>
                <td>${escapeHtml(w.filo)}</td>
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
                <span style="font-size:0.74rem; color:var(--blue-neon); font-weight:700; text-transform:uppercase;">${escapeHtml(m.type)}</span>
                <b style="color:var(--lavender-bright);">CR ${escapeHtml(m.cr)}</b>
              </div>
              <h3>${escapeHtml(m.name)}</h3>
              <p style="font-size:0.85rem; margin-bottom:0.4rem;"><b>CA:</b> ${escapeHtml(m.ac)} &bull; <b>PG:</b> ${escapeHtml(m.hp)} &bull; <b>Vel:</b> ${escapeHtml(m.speed)}</p>
              <p style="color:var(--text-muted); font-size:0.84rem;">${escapeHtml(m.notes)}</p>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  container.innerHTML = html || `<div class="panel" style="max-width:1200px; margin:0 auto;">No se encontraron resultados para "${escapeHtml(q)}".</div>`;
}

function startEditWikiEntry(id) {
  if (!hasWikiEditPermission()) return;
  const item = (window.WIKI_LORE || []).find(x => x.id === id);
  if (!item) return;

  editingWikiId = item.id;
  const panel = document.getElementById("adminWikiEditor");
  if (panel) {
    panel.style.display = "block";
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const catEl = document.getElementById("edCategory");
  const titleEl = document.getElementById("edTitle");
  const subEl = document.getElementById("edSubtitle");
  const driveEl = document.getElementById("edDrive");
  const descEl = document.getElementById("edDesc");
  const submitBtn = document.getElementById("edSubmitBtn");

  if (catEl) catEl.value = item.category || "mundo";
  if (titleEl) titleEl.value = item.title || "";
  if (subEl) subEl.value = item.subtitle || "";
  if (driveEl) driveEl.value = item.coverImage || item.driveAsset || "";
  if (descEl) descEl.value = item.description || "";
  if (submitBtn) submitBtn.textContent = "Guardar Cambios en la Wiki";
}

function resetWikiEditorForm() {
  editingWikiId = null;
  const titleEl = document.getElementById("edTitle");
  const subEl = document.getElementById("edSubtitle");
  const driveEl = document.getElementById("edDrive");
  const descEl = document.getElementById("edDesc");
  const submitBtn = document.getElementById("edSubmitBtn");

  if (titleEl) titleEl.value = "";
  if (subEl) subEl.value = "";
  if (driveEl) driveEl.value = "";
  if (descEl) descEl.value = "";
  if (submitBtn) submitBtn.textContent = "Publicar en la Wiki";
}

function setupWheelScrollSpy() {
  const dots = document.querySelectorAll(".wheel-dot");
  if (!dots.length) return;

  window.addEventListener("scroll", () => {
    let activeId = "sec-mundo";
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
  if (!hasWikiEditPermission()) return;

  const category = document.getElementById("edCategory").value;
  const title = document.getElementById("edTitle").value.trim();
  const subtitle = document.getElementById("edSubtitle").value.trim();
  const description = document.getElementById("edDesc").value.trim();
  const driveAsset = normalizeDriveImg(document.getElementById("edDrive").value.trim());

  if (!title || !description) return alert("Título y contenido son obligatorios.");

  if (editingWikiId) {
    const idx = (window.WIKI_LORE || []).findIndex(x => x.id === editingWikiId);
    if (idx !== -1) {
      window.WIKI_LORE[idx] = {
        ...window.WIKI_LORE[idx],
        category,
        date: "Actualizado por Admin",
        title,
        subtitle,
        coverImage: driveAsset || window.WIKI_LORE[idx].coverImage,
        description,
        driveAsset: driveAsset || window.WIKI_LORE[idx].driveAsset
      };
    }
  } else {
    window.WIKI_LORE.unshift({
      id: "lore-" + Date.now(),
      category,
      template: category === "personaje" ? "character" : "encyclopedia",
      date: "Publicado por Admin",
      title,
      subtitle,
      coverImage: driveAsset,
      description,
      driveAsset
    });
  }

  localStorage.setItem("hummun_custom_wiki", JSON.stringify(window.WIKI_LORE));
  resetWikiEditorForm();
  renderFullWiki();

  if (typeof publishFileToGitHub === "function" && localStorage.getItem("hummun_gh_token")) {
    await publishFileToGitHub(
      "js/data/wiki-lore.js",
      `window.WIKI_LORE = ${JSON.stringify(window.WIKI_LORE, null, 2)};\n`,
      `Wiki: ${title}`
    );
  } else {
    alert("Cambios aplicados en tiempo real en la Wiki.");
  }
}