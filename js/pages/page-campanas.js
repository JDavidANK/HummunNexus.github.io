document.addEventListener("DOMContentLoaded", () => {
  const user = window.HummunAuth ? window.HummunAuth.getCurrentUser() : null;
  if (user && (user.role === "admin" || user.role === "dm")) {
    const btn = document.getElementById("btnOpenNewCamp");
    if (btn) btn.style.display = "inline-flex";
  }

  const dmSel = document.getElementById("ncDm");
  if (dmSel && window.HUMMUN_DMS) {
    dmSel.innerHTML = window.HUMMUN_DMS.map(d => `<option value="${d.id}">${d.name}</option>`).join("");
  }

  renderCampaignsOverview();
});

function toggleCreateCampForm() {
  const box = document.getElementById("createCampBox");
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function saveNewCampaign() {
  const title = document.getElementById("ncTitle").value.trim();
  if (!title) return alert("Escribe el nombre de la campaña.");

  const dmId = document.getElementById("ncDm").value;
  const dmObj = (window.HUMMUN_DMS || []).find(d => d.id === dmId);
  const statusVal = document.getElementById("ncStatus").value;
  const statusMap = { open: "Vacantes Abiertas", wip: "En Progreso", closed: "Finalizada" };

  window.HUMMUN_CAMPAIGNS.unshift({
    id: "camp-" + Date.now(),
    title,
    coverImage: (document.getElementById("ncCover")?.value || "").trim(),
    status: statusVal,
    statusLabel: statusMap[statusVal] || "En Progreso",
    level: document.getElementById("ncLevel").value.trim() || "Nivel 1",
    slots: document.getElementById("ncSlots").value.trim() || "Vacantes abiertas",
    dmId,
    authorizedEditors: dmObj ? [dmObj.gmail] : [],
    youtubeUrl: document.getElementById("ncYoutube").value.trim(),
    summary: document.getElementById("ncSummary").value.trim() || "Nueva campaña en el mundo de Hummun.",
    loreMain: document.getElementById("ncSummary").value.trim() || "Por definir.",
    loreProgress: "La aventura está por comenzar.",
    gallery: [],
    characters: []
  });

  document.getElementById("ncTitle").value = "";
  document.getElementById("ncCover").value = "";
  document.getElementById("ncYoutube").value = "";
  document.getElementById("ncSummary").value = "";

  toggleCreateCampForm();
  renderCampaignsOverview();
}

function renderCampaignsOverview() {
  document.getElementById("campaignsOverview").style.display = "block";
  document.getElementById("campaignDetailView").style.display = "none";

  const list = document.getElementById("campaignList");
  list.innerHTML = (window.HUMMUN_CAMPAIGNS || []).map(c => {
    const dm = (window.HUMMUN_DMS || []).find(d => d.id === c.dmId) || { name: "DM Hummun", gmail: "" };
    return `
      <article class="panel" style="padding:0; overflow:hidden; display:flex; flex-direction:column;">
        <!-- RECUADRO PLACEHOLDER DE PORTADA (LISTO PARA LINK DE DRIVE) -->
        <div style="height:175px; background:linear-gradient(135deg, #090b18, #12152b); border-bottom:1px dashed var(--border-subtle); display:grid; place-items:center; overflow:hidden;">
          ${c.coverImage
            ? `<img src="${c.coverImage}" alt="Portada ${c.title}" style="width:100%; height:100%; object-fit:cover;" />`
            : `<span style="font-size:0.72rem; text-transform:uppercase; letter-spacing:1.6px; color:rgba(165,172,196,0.38);">Portada • Link Drive</span>`
          }
        </div>

        <div style="padding:1.45rem; flex:1; display:flex; flex-direction:column;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem;">
            <span style="font-size:0.75rem; font-weight:700; color:var(--blue-neon); text-transform:uppercase; letter-spacing:1px;">
              ${c.statusLabel}
            </span>
            <span style="font-size:0.78rem; color:var(--lavender); font-weight:700;">${c.level}</span>
          </div>
          <h3>${c.title}</h3>
          <p style="color:var(--text-muted); margin-bottom:1rem; flex:1;">${c.summary}</p>
          <div style="font-size:0.82rem; color:var(--text-main); margin-bottom:1.1rem;">
            <b>Dungeon Master:</b> ${dm.name}<br>
            <b>Grupo:</b> ${c.slots}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.55rem;">
            <button class="btn btn-neon-outline" onclick="openCampaignDetail('${c.id}')">Ver Crónica y Grupo &rarr;</button>
            ${c.youtubeUrl ? `<a href="${c.youtubeUrl}" target="_blank" class="btn btn-outline">Partidas en YouTube</a>` : ""}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function openCampaignDetail(campId) {
  const c = window.HUMMUN_CAMPAIGNS.find(item => item.id === campId);
  if (!c) return;

  const dm = (window.HUMMUN_DMS || []).find(d => d.id === c.dmId) || { name: "DM Hummun", gmail: "" };
  const canEdit = window.HummunAuth && window.HummunAuth.canEditCampaign(c);

  document.getElementById("campaignsOverview").style.display = "none";
  const detail = document.getElementById("campaignDetailView");
  detail.style.display = "block";

  const heroBgStyle = c.coverImage
    ? `background-image: linear-gradient(180deg, rgba(11, 13, 28, 0.72), rgba(7, 8, 18, 0.96)), url('${c.coverImage}'); background-size: cover; background-position: center;`
    : "";

  detail.innerHTML = `
    <div style="margin-bottom:1.25rem;">
      <button class="btn btn-outline" onclick="renderCampaignsOverview()">&larr; Volver a Campañas</button>
    </div>

    <section class="hero-hummun" style="padding:3rem 2rem; margin-bottom:2rem; ${heroBgStyle}">
      <div class="hero-tags">
        <span class="hero-tag-box">${c.statusLabel}</span>
        <span class="hero-tag-box">${c.level}</span>
        <span class="hero-tag-box">DM: ${dm.name}</span>
      </div>
      <h1>${c.title}</h1>
      <p>${c.summary}</p>
      <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:0.85rem;">
        ${c.youtubeUrl ? `<a href="${c.youtubeUrl}" target="_blank" class="btn btn-neon-outline">Ver Sesiones en YouTube &rarr;</a>` : ""}
        ${dm.gmail ? `<a href="mailto:${dm.gmail}" class="btn btn-outline">Contactar a ${dm.name}</a>` : ""}
      </div>
    </section>

    ${canEdit ? `
      <section class="panel" style="margin-bottom:2rem; border-color:var(--blue-neon);">
        <h3>Panel del Dungeon Master — Editar Campaña (${c.title})</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.85rem;">
          <div>
            <label>Portada de Campaña (Link Google Drive)</label>
            <input id="editCampCover" value="${c.coverImage || ""}" placeholder="https://drive.google.com/..." />
          </div>
          <div>
            <label>Enlace de YouTube (Lista o Sesión)</label>
            <input id="editCampYt" value="${c.youtubeUrl || ""}" />
          </div>
          <div>
            <label>Autorizar Editor (Correo de jugador o co-DM)</label>
            <input id="editCampNewEditor" placeholder="correo@gmail.com" />
          </div>
        </div>
        <label>Lore en Progreso (Actualización de sesiones)</label>
        <textarea id="editCampProgress" rows="3">${c.loreProgress}</textarea>
        <button class="btn btn-lavender" style="margin-top:0.85rem;" onclick="saveCampaignChanges('${c.id}')">Guardar Cambios de Campaña</button>
      </section>
    ` : ""}

    <div class="cards-grid" style="margin-bottom:2.25rem;">
      <article class="panel">
        <h3>Lore de la Campaña</h3>
        <p style="color:#d6daea;">${c.loreMain}</p>
      </article>
      <article class="panel">
        <h3>Lore en Progreso</h3>
        <p style="color:#d6daea;">${c.loreProgress}</p>
      </article>
    </div>

    <div class="section-heading">
      <div>
        <h2>Protagonistas de ${c.title}</h2>
        <p style="color:var(--text-muted);">Selecciona un personaje para abrir su retrato, biografía completa y su hoja de estadísticas.</p>
      </div>
    </div>

    <div class="team-grid">
      ${c.characters.map(ch => `
        <article class="member-card" onclick="openCharacterProfile('${c.id}', '${ch.id}')">
          <div class="member-avatar">
            ${ch.avatar ? `<img src="${ch.avatar}" alt="${ch.name}" />` : ch.name.charAt(0)}
          </div>
          <div class="member-name">${ch.name}</div>
          <span class="member-role">${ch.classLevel}</span>
          <p class="member-quote">"${ch.quote}"</p>
        </article>
      `).join("")}
    </div>

    <div id="characterDetailContainer"></div>
  `;
}

function openCharacterProfile(campId, charId) {
  const c = window.HUMMUN_CAMPAIGNS.find(item => item.id === campId);
  const ch = c ? c.characters.find(p => p.id === charId) : null;
  const box = document.getElementById("characterDetailContainer");
  if (!ch || !box) return;

  const statOrder = [
    ["Fuerza", ch.stats.str],
    ["Destreza", ch.stats.dex],
    ["Constitución", ch.stats.con],
    ["Inteligencia", ch.stats.int],
    ["Sabiduría", ch.stats.wis],
    ["Carisma", ch.stats.cha]
  ];

  box.innerHTML = `
    <section class="r20-sheet">
      <div class="r20-header">
        <div style="display:flex; align-items:center; gap:1.25rem; flex-wrap:wrap;">
          ${ch.avatar ? `
            <a href="${ch.avatar}" target="_blank" title="Abrir retrato completo">
              <img src="${ch.avatar}" alt="${ch.name}" style="width:115px; height:115px; border-radius:12px; object-fit:cover; border:2px solid var(--blue-neon); box-shadow:0 0 18px var(--blue-glow);" />
            </a>
          ` : ""}
          <div>
            <span style="font-size:0.74rem; text-transform:uppercase; letter-spacing:1.5px; color:var(--blue-neon); font-weight:700;">
              Hoja de Personaje &bull; ${ch.title}
            </span>
            <h3 style="font-family:Georgia,serif; font-size:1.85rem; color:#fff; margin-top:0.2rem;">${ch.name}</h3>
            <p style="color:var(--lavender); font-size:0.88rem;">${ch.classLevel} &bull; ${ch.race} &bull; ${ch.background} &bull; ${ch.alignment}</p>
            ${ch.avatar ? `<a href="${ch.avatar}" target="_blank" style="font-size:0.76rem; color:var(--blue-neon); text-decoration:none;">Ver imagen completa &rarr;</a>` : ""}
          </div>
        </div>
        <button class="btn btn-outline" onclick="document.getElementById('characterDetailContainer').innerHTML=''">Cerrar Ficha</button>
      </div>

      <div class="r20-bio-bar">
        <div class="r20-bio-item"><span>${ch.bio.age}</span><small>Edad</small></div>
        <div class="r20-bio-item"><span>${ch.bio.size}</span><small>Tamaño</small></div>
        <div class="r20-bio-item"><span>${ch.bio.height}</span><small>Altura</small></div>
        <div class="r20-bio-item"><span>${ch.bio.weight}</span><small>Peso</small></div>
        <div class="r20-bio-item"><span>${ch.bio.eyes}</span><small>Ojos</small></div>
        <div class="r20-bio-item"><span>${ch.bio.skin}</span><small>Piel</small></div>
        <div class="r20-bio-item"><span>${ch.bio.hair}</span><small>Pelo</small></div>
      </div>

      <div class="r20-main-grid">
        <div>
          ${statOrder.map(([label, obj]) => `
            <div class="r20-stat-box">
              <small>${label}</small>
              <strong>${obj.mod}</strong>
              <span>${obj.val}</span>
            </div>
          `).join("")}
        </div>

        <div>
          <div class="r20-combat-row">
            <div class="r20-stat-box"><small>Clase Armadura</small><strong>${ch.stats.ac}</strong></div>
            <div class="r20-stat-box"><small>Iniciativa</small><strong>${ch.stats.initiative}</strong></div>
            <div class="r20-stat-box"><small>Velocidad</small><strong>${ch.stats.speed}</strong></div>
          </div>

          <div class="r20-box">
            <h5>Puntos de Golpe y Recursos</h5>
            <p><b>PG Máximos:</b> ${ch.stats.hpMax} &bull; <b>Dado de Golpe:</b> ${ch.stats.hitDice} &bull; <b>Bonif. Competencia:</b> ${ch.stats.proficiency}</p>
            ${ch.stats.rage ? `<p style="color:var(--lavender-bright); margin-top:0.35rem;"><b>Furia (Rage):</b> ${ch.stats.rage} usos</p>` : ""}
          </div>

          <div class="r20-box">
            <h5>Ataques y Conjuros</h5>
            <table>
              <tr><th>Nombre</th><th>ATQ</th><th>Daño / Tipo</th></tr>
              ${ch.attacks.map(a => `<tr><td><b>${a.name}</b></td><td>${a.atk}</td><td>${a.dmg}</td></tr>`).join("")}
            </table>
          </div>

          <div class="r20-box">
            <h5>Tiradas de Salvación y Habilidades</h5>
            <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:0.4rem;"><b>Salvaciones:</b> ${ch.saves.join(" | ")}</p>
            <p style="font-size:0.82rem; color:var(--text-muted);"><b>Habilidades:</b> ${ch.skills.join(" | ")}</p>
          </div>
        </div>

        <div>
          <div class="r20-box"><h5>Rasgos de Personalidad</h5><p style="font-size:0.85rem;">${ch.traits.personality}</p></div>
          <div class="r20-box"><h5>Ideales</h5><p style="font-size:0.85rem;">${ch.traits.ideals}</p></div>
          <div class="r20-box"><h5>Vínculos</h5><p style="font-size:0.85rem;">${ch.traits.bonds}</p></div>
          <div class="r20-box"><h5>Defectos</h5><p style="font-size:0.85rem;">${ch.traits.flaws}</p></div>
        </div>
      </div>

      <article class="lore-article">
        <h3 style="font-family:Georgia,serif; font-size:1.55rem; color:var(--lavender-bright); margin-bottom:1.25rem;">
          Biografía e Historia — ${ch.name}
        </h3>
        ${ch.loreChapters.map(cap => `
          <div class="lore-chapter">
            <h4>${cap.heading}</h4>
            ${cap.paragraphs.map(p => `<p>${p}</p>`).join("")}
          </div>
        `).join("")}

        <div class="cards-grid" style="margin-top:1.5rem;">
          <div class="r20-box">
            <h5>Vínculos, Juramentos y Motivaciones</h5>
            <ul style="margin-left:1.1rem; font-size:0.86rem; color:#d6daea;">
              ${ch.motivations.map(m => `<li style="margin-bottom:0.45rem;">${m}</li>`).join("")}
            </ul>
          </div>
          <div class="r20-box">
            <h5>Linaje y Familia</h5>
            <ul style="margin-left:1.1rem; font-size:0.86rem; color:#d6daea;">
              ${ch.lineage.map(l => `<li style="margin-bottom:0.45rem;">${l}</li>`).join("")}
            </ul>
          </div>
        </div>
      </article>
    </section>
  `;

  box.scrollIntoView({ behavior: "smooth" });
}

function saveCampaignChanges(campId) {
  const c = window.HUMMUN_CAMPAIGNS.find(item => item.id === campId);
  if (!c) return;
  c.coverImage = document.getElementById("editCampCover").value.trim();
  c.youtubeUrl = document.getElementById("editCampYt").value.trim();
  c.loreProgress = document.getElementById("editCampProgress").value.trim();
  const newEd = document.getElementById("editCampNewEditor").value.trim().toLowerCase();
  if (newEd && !c.authorizedEditors.includes(newEd)) {
    c.authorizedEditors.push(newEd);
  }
  alert("Cambios guardados en la campaña.");
  openCampaignDetail(campId);
}