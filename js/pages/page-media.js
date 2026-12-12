let currentVideoIndex = 0;
let requestedArtFileName = "";

document.addEventListener("DOMContentLoaded", () => {
  // Cargar publicaciones guardadas localmente en el navegador si existen
  const savedMedia = localStorage.getItem("hummun_custom_media");
  if (savedMedia && window.HUMMUN_MEDIA) {
    try {
      const parsed = JSON.parse(savedMedia);
      if (parsed.campaignIntros) window.HUMMUN_MEDIA.campaignIntros = parsed.campaignIntros;
      if (parsed.artworks) window.HUMMUN_MEDIA.artworks = parsed.artworks;
    } catch (e) {}
  }

  // Mostrar panel de administración si la sesión activa es Admin o DM
  const user = window.HummunAuth ? window.HummunAuth.getCurrentUser() : null;
  if (user && (user.role === "admin" || user.role === "dm")) {
    const admBox = document.getElementById("adminMediaPanel");
    if (admBox) admBox.style.display = "block";
  }

  renderVideoCarousel();
  renderArtGalleries();
});

function normalizeDriveImageUrl(url) {
  if (!url) return "";
  const clean = url.trim();
  const driveMatch = clean.match(/\/d\/([a-zA-Z0-9_-]+)/) || clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (clean.includes("drive.google.com") && driveMatch) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
  }
  return clean;
}

function renderVideoCarousel() {
  const stage = document.getElementById("videoCarouselStage");
  const list = window.HUMMUN_MEDIA?.campaignIntros || [];
  if (!stage || !list.length) return;

  const total = list.length;
  const prevIdx = (currentVideoIndex - 1 + total) % total;
  const nextIdx = (currentVideoIndex + 1) % total;

  const prev = list[prevIdx];
  const curr = list[currentVideoIndex];
  const next = list[nextIdx];

  stage.innerHTML = `
    <div class="carousel-side" onclick="stepVideoCarousel(-1)" title="Ver intro anterior">
      <span style="font-size:0.7rem; color:var(--blue-neon); text-transform:uppercase; letter-spacing:1.2px;">&larr; Anterior</span>
      <h4 style="font-family:Georgia,serif; margin:0.4rem 0; color:#fff;">${prev.campaign}</h4>
      <p style="font-size:0.78rem; color:var(--text-muted);">${prev.title}</p>
    </div>

    <div class="carousel-center">
      <iframe
        src="https://www.youtube.com/embed/${curr.youtubeId}"
        title="${curr.title}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
      <div style="padding:1rem 1.25rem;">
        <span style="font-size:0.74rem; font-weight:700; color:var(--blue-neon); text-transform:uppercase; letter-spacing:1.3px;">
          Campaña: ${curr.campaign} (${currentVideoIndex + 1} / ${total})
        </span>
        <h3 style="font-family:Georgia,serif; color:#fff; margin:0.2rem 0;">${curr.title}</h3>
        <p style="font-size:0.86rem; color:var(--text-muted);">${curr.description}</p>
      </div>
    </div>

    <div class="carousel-side" onclick="stepVideoCarousel(1)" title="Ver siguiente intro">
      <span style="font-size:0.7rem; color:var(--blue-neon); text-transform:uppercase; letter-spacing:1.2px;">Siguiente &rarr;</span>
      <h4 style="font-family:Georgia,serif; margin:0.4rem 0; color:#fff;">${next.campaign}</h4>
      <p style="font-size:0.78rem; color:var(--text-muted);">${next.title}</p>
    </div>
  `;
}

function stepVideoCarousel(delta) {
  const total = window.HUMMUN_MEDIA.campaignIntros.length;
  currentVideoIndex = (currentVideoIndex + delta + total) % total;
  renderVideoCarousel();
}

function renderArtGalleries() {
  const artworks = window.HUMMUN_MEDIA?.artworks || [];
  const pGrid = document.getElementById("artPersonajesGrid");
  const cGrid = document.getElementById("artConceptGrid");

  const cardTemplate = item => {
    const imgSrc = normalizeDriveImageUrl(item.imageUrl);
    return `
      <article class="art-card" style="cursor:pointer;" onclick="openArtModal('${item.id}')">
        <div class="art-thumb">
          ${imgSrc ? `<img src="${imgSrc}" alt="${item.title}" />` : `<span>${item.title}</span>`}
        </div>
        <div style="padding:1.1rem;">
          <span style="font-size:0.72rem; color:var(--blue-neon); text-transform:uppercase; letter-spacing:1px; font-weight:700;">
            ${item.author}
          </span>
          <h3 style="font-family:Georgia,serif; font-size:1.05rem; color:#fff; margin:0.25rem 0;">${item.title}</h3>
          <p style="font-size:0.84rem; color:var(--text-muted);">${item.description}</p>
        </div>
      </article>
    `;
  };

  if (pGrid) {
    pGrid.innerHTML = artworks.filter(a => a.category === "personajes").map(cardTemplate).join("");
  }
  if (cGrid) {
    cGrid.innerHTML = artworks.filter(a => a.category !== "personajes").map(cardTemplate).join("");
  }
}

function openArtModal(artId) {
  const item = (window.HUMMUN_MEDIA?.artworks || []).find(a => a.id === artId);
  if (!item) return;

  const imgSrc = normalizeDriveImageUrl(item.imageUrl);
  let modal = document.getElementById("artLightboxModal");
  if (!modal) {
    document.body.insertAdjacentHTML("beforeend", `
      <div id="artLightboxModal" class="modal-backdrop" onclick="if(event.target===this) this.style.display='none'">
        <div class="modal-box" style="max-width:680px; text-align:center;" id="artLightboxBody"></div>
      </div>
    `);
    modal = document.getElementById("artLightboxModal");
  }

  document.getElementById("artLightboxBody").innerHTML = `
    <div style="margin-bottom:1rem; border-radius:10px; overflow:hidden; background:#080a16; border:1px solid var(--border-neon);">
      ${imgSrc
        ? `<img src="${imgSrc}" alt="${item.title}" style="max-height:430px; width:100%; object-fit:contain;" />`
        : `<div style="padding:4rem 1.5rem; font-family:Georgia,serif; font-size:1.4rem; color:var(--lavender-bright);">${item.title}<br><small style="font-size:0.8rem; color:var(--text-muted);">(Imagen pendiente de enlace Drive)</small></div>`
      }
    </div>
    <span style="font-size:0.75rem; color:var(--blue-neon); text-transform:uppercase; letter-spacing:1.5px; font-weight:700;">${item.author}</span>
    <h3 style="font-family:Georgia,serif; font-size:1.5rem; color:#fff; margin:0.35rem 0;">${item.title}</h3>
    <p style="color:var(--text-muted); font-size:0.92rem; margin-bottom:1.25rem;">${item.description}</p>
    <div style="display:flex; justify-content:center; gap:0.75rem;">
      ${imgSrc ? `<a href="${imgSrc}" target="_blank" class="btn btn-neon-outline">Abrir Original &rarr;</a>` : ""}
      <button class="btn btn-outline" onclick="document.getElementById('artLightboxModal').style.display='none'">Cerrar</button>
    </div>
  `;
  modal.style.display = "grid";
}

function extractYoutubeId(input) {
  const clean = input.trim();
  const match = clean.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : clean;
}

async function publishMediaAsAdmin() {
  const type = document.getElementById("admMediaType").value;
  const title = document.getElementById("admMediaTitle").value.trim();
  const author = document.getElementById("admMediaAuthor").value.trim() || "Archivo Hummun";
  const rawUrl = document.getElementById("admMediaUrl").value.trim();
  const description = document.getElementById("admMediaDesc").value.trim();

  if (!title) return alert("Escribe un título para publicar.");

  if (type === "video") {
    window.HUMMUN_MEDIA.campaignIntros.unshift({
      id: "intro-" + Date.now(),
      campaign: author,
      title,
      youtubeId: extractYoutubeId(rawUrl) || "dQw4w9WgXcQ",
      description
    });
    currentVideoIndex = 0;
    renderVideoCarousel();
  } else {
    window.HUMMUN_MEDIA.artworks.unshift({
      id: "art-" + Date.now(),
      category: type,
      title,
      author,
      imageUrl: normalizeDriveImageUrl(rawUrl),
      description
    });
    renderArtGalleries();
  }

  localStorage.setItem("hummun_custom_media", JSON.stringify(window.HUMMUN_MEDIA));

  document.getElementById("admMediaTitle").value = "";
  document.getElementById("admMediaAuthor").value = "";
  document.getElementById("admMediaUrl").value = "";
  document.getElementById("admMediaDesc").value = "";

  if (typeof publishFileToGitHub === "function" && localStorage.getItem("hummun_gh_token")) {
    const fileContent = `window.HUMMUN_MEDIA = ${JSON.stringify(window.HUMMUN_MEDIA, null, 2)};\n`;
    await publishFileToGitHub("js/data/media-data.js", fileContent, `Media: publicar ${title}`);
  } else {
    alert("Publicado en la galería.");
  }
}

function toggleArtRequestForm() {
  const box = document.getElementById("artRequestBox");
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function previewArtRequest(event) {
  const file = event.target.files[0];
  if (!file) return;
  requestedArtFileName = file.name;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById("reqArtPreviewImg").src = e.target.result;
    document.getElementById("reqArtPreviewWrap").style.display = "block";
  };
  reader.readAsDataURL(file);
}

function sendArtRequestToGmail() {
  const cat = document.getElementById("reqArtCat").value;
  const title = document.getElementById("reqArtTitle").value.trim();
  const author = document.getElementById("reqArtAuthor").value.trim() || "Miembro de Hummun";
  const desc = document.getElementById("reqArtDesc").value.trim();

  if (!title) return alert("Escribe un título para tu obra o personaje.");

  const targetGmail = window.HUMMUN_MEDIA.artReviewGmail;
  const subject = encodeURIComponent(`[Hummun Galería] Solicitud de Arte: ${title}`);
  const body = encodeURIComponent(
    `Hola equipo de Hummun,\n\n` +
    `Solicito subir la siguiente imagen a la Galería Multimedia:\n\n` +
    `• Categoría: ${cat}\n` +
    `• Título / Personaje: ${title}\n` +
    `• Autor / Jugador: ${author}\n` +
    `• Archivo seleccionado: ${requestedArtFileName || "(Adjuntar archivo de imagen)"}\n` +
    `• Descripción: ${desc}\n\n` +
    `(Recuerda adjuntar la imagen en este correo antes de enviarlo).`
  );

  if (requestedArtFileName) {
    alert(`Se abrirá Gmail para enviar tu solicitud.\n\nNo olvides adjuntar "${requestedArtFileName}" antes de darle Enviar.`);
  }
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetGmail)}&su=${subject}&body=${body}`, "_blank");
}