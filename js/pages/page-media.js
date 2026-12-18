let currentVideoIdx = 0;
let editingArtworkId = null;
let mediaLightboxItems = [];
let mediaLightboxIndex = 0;
let carouselAutoTimer = null;
let carouselHovered = false;

document.addEventListener("DOMContentLoaded", () => {
  const savedMedia = localStorage.getItem("hummun_custom_media");
  if (savedMedia) {
    try {
      const parsed = JSON.parse(savedMedia);
      if (parsed && Array.isArray(parsed.artworks)) {
        window.HUMMUN_MEDIA = {
          ...(window.HUMMUN_MEDIA || {}),
          ...parsed
        };
      }
    } catch (e) {}
  }

  refreshMediaAdminPanel();
  renderVideoCarousel();
  renderArtGalleries();
  startCarouselAutoPlay();
});

function startCarouselAutoPlay() {
  if (carouselAutoTimer) clearInterval(carouselAutoTimer);
  carouselAutoTimer = setInterval(() => {
    if (!carouselHovered && document.visibilityState === "visible") {
      stepVideoCarousel(1, true);
    }
  }, 6500);
}

function hasMediaAdminAccess() {
  if (!window.HummunAuth || typeof window.HummunAuth.getCurrentUser !== "function") return false;
  const u = window.HummunAuth.getCurrentUser();
  if (!u) return false;
  if (typeof window.HummunAuth.isAdmin === "function" && window.HummunAuth.isAdmin()) return true;
  return u.role === "admin" || u.role === "dm";
}

function refreshMediaAdminPanel() {
  const panel = document.getElementById("adminMediaPanel");
  if (!panel) return;
  panel.style.display = hasMediaAdminAccess() ? "block" : "none";
}

function extractMediaDriveId(url) {
  if (!url) return "";
  const m = String(url).trim().match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).trim().match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : "";
}

function normalizeMediaUrl(url) {
  if (!url) return "";
  const clean = url.trim();
  const id = extractMediaDriveId(clean);
  if (clean.includes("drive.google.com") && id) {
    return `https://drive.google.com/thumbnail?id=${id}&sz=w1400`;
  }
  return clean;
}

function getArtworkImages(art) {
  if (!art) return [];
  const rawList = Array.isArray(art.images) && art.images.length
    ? art.images
    : [art.imageUrl, art.secondaryImageUrl];
  return rawList.map(u => String(u || "").trim()).filter(Boolean);
}

function extractYoutubeId(input) {
  const clean = String(input || "").trim();
  const m = clean.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : clean;
}

function escMedia(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function handleArtImgFallback(imgEl, title) {
  if (!imgEl) return;
  const step = Number(imgEl.dataset.fbStep || "0");
  const raw = imgEl.dataset.rawUrl || "";
  const id = extractMediaDriveId(raw);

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
    parent.innerHTML = `
      <div class="art-placeholder-inner">
        <span style="font-size:1.85rem;">🎨</span>
        <b>${escMedia(title)}</b>
        <small style="color:var(--text-muted); font-size:0.74rem;">Pendiente de imagen pública</small>
      </div>
    `;
  }
}

function renderVideoCarousel() {
  const stage = document.getElementById("videoCarouselStage");
  if (!stage) return;

  stage.onmouseenter = () => { carouselHovered = true; };
  stage.onmouseleave = () => { carouselHovered = false; };

  const intros = (window.HUMMUN_MEDIA && window.HUMMUN_MEDIA.campaignIntros) || [];
  if (!intros.length) {
    stage.innerHTML = `<div class="panel">No hay videos intro cargados todavía.</div>`;
    return;
  }

  const total = intros.length;
  const prevIdx = (currentVideoIdx - 1 + total) % total;
  const nextIdx = (currentVideoIdx + 1) % total;

  const prev = intros[prevIdx];
  const cur = intros[currentVideoIdx];
  const next = intros[nextIdx];

  stage.innerHTML = `
    <div class="carousel-side" onclick="stepVideoCarousel(-1)">
      <span style="font-size:0.72rem; color:var(--lavender); text-transform:uppercase; font-weight:700;">&larr; Anterior</span>
      <h4 style="margin:0.4rem 0; color:#f8fafc;">${escMedia(prev.campaign)}</h4>
      <p style="font-size:0.78rem; color:var(--text-muted); margin:0;">${escMedia(prev.title)}</p>
    </div>

    <div class="carousel-center">
      <iframe
        src="https://www.youtube.com/embed/${encodeURIComponent(cur.youtubeId)}?rel=0"
        title="${escMedia(cur.title)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
      <div style="padding:1rem 1.25rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <span style="font-size:0.72rem; color:var(--blue-neon); font-weight:800; text-transform:uppercase; letter-spacing:1.2px;">
            ${escMedia(cur.campaign)}
          </span>
          <span style="font-size:0.72rem; color:var(--text-muted);">${currentVideoIdx + 1} / ${total}</span>
        </div>
        <h3 style="margin:0.2rem 0 0.35rem 0; font-family:Georgia,serif; color:#fde047;">${escMedia(cur.title)}</h3>
        <p style="margin:0; font-size:0.86rem; color:var(--text-muted);">${escMedia(cur.description)}</p>
      </div>
    </div>

    <div class="carousel-side" onclick="stepVideoCarousel(1)">
      <span style="font-size:0.72rem; color:var(--lavender); text-transform:uppercase; font-weight:700;">Siguiente &rarr;</span>
      <h4 style="margin:0.4rem 0; color:#f8fafc;">${escMedia(next.campaign)}</h4>
      <p style="font-size:0.78rem; color:var(--text-muted); margin:0;">${escMedia(next.title)}</p>
    </div>
  `;
}

function stepVideoCarousel(delta, isAuto = false) {
  const intros = (window.HUMMUN_MEDIA && window.HUMMUN_MEDIA.campaignIntros) || [];
  if (!intros.length) return;
  currentVideoIdx = (currentVideoIdx + delta + intros.length) % intros.length;
  renderVideoCarousel();
  if (!isAuto) startCarouselAutoPlay();
}

function buildArtCardHtml(art, canAdmin) {
  const imgs = getArtworkImages(art);
  const hasImgs = imgs.length > 0;
  const isDuo = imgs.length >= 2;
  const firstLbIdx = mediaLightboxItems.findIndex(x => x.artId === art.id);

  let mediaHtml = "";
  if (hasImgs) {
    mediaHtml = imgs.slice(0, 2).map((rawUrl, i) => {
      const normUrl = normalizeMediaUrl(rawUrl);
      return `<img src="${escMedia(normUrl)}" alt="${escMedia(art.title)} (${i + 1})" data-raw-url="${escMedia(rawUrl)}" data-fb-step="0" onerror="handleArtImgFallback(this, '${escMedia(art.title)}')" />`;
    }).join("") + (isDuo ? `<span class="art-duo-badge">2 Imágenes</span>` : "");
  } else {
    mediaHtml = `
      <div class="art-placeholder-inner">
        <span style="font-size:1.85rem;">🖼️</span>
        <b>${escMedia(art.title)}</b>
        <small style="color:var(--text-muted); font-size:0.74rem;">Sin imagen asignada aún</small>
      </div>
    `;
  }

  return `
    <article class="art-card">
      <div class="art-thumb ${isDuo ? "duo-thumb" : ""}" onclick="${firstLbIdx >= 0 ? `openMediaLightbox(${firstLbIdx})` : ""}" title="${hasImgs ? "Haz clic para ampliar" : ""}">
        ${mediaHtml}
      </div>
      <div class="art-card-body">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem;">
          <h4>${escMedia(art.title)}</h4>
          ${canAdmin ? `
            <div style="display:flex; gap:0.35rem; flex-shrink:0;">
              <button type="button" class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.72rem;"
                onclick="startEditMediaArtwork('${escMedia(art.id)}')">✏️</button>
              <button type="button" class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.72rem; border-color:#ef4444; color:#fca5a5;"
                onclick="deleteMediaArtwork('${escMedia(art.id)}')">🗑️</button>
            </div>
          ` : ""}
        </div>
        <div class="art-card-author">${escMedia(art.author || "Comunidad Hummun")}</div>
        <p class="art-card-desc">${escMedia(art.description || "")}</p>
      </div>
    </article>
  `;
}

function renderArtGalleries() {
  const persGrid = document.getElementById("artPersonajesGrid");
  const concGrid = document.getElementById("artConceptGrid");
  if (!persGrid || !concGrid) return;

  const canAdmin = hasMediaAdminAccess();
  const artworks = (window.HUMMUN_MEDIA && window.HUMMUN_MEDIA.artworks) || [];

  mediaLightboxItems = [];
  artworks.forEach(a => {
    const imgs = getArtworkImages(a);
    imgs.forEach((url, idx) => {
      mediaLightboxItems.push({
        artId: a.id,
        imageUrl: url,
        title: imgs.length > 1 ? `${a.title} (${idx + 1}/${imgs.length})` : a.title,
        description: a.description || ""
      });
    });
  });

  const personajes = artworks.filter(a => a.category === "personajes");
  const concepts = artworks.filter(a => a.category !== "personajes");

  persGrid.innerHTML = personajes.length
    ? personajes.map(a => buildArtCardHtml(a, canAdmin)).join("")
    : `<div class="panel">Aún no hay retratos de personajes publicados.</div>`;

  concGrid.innerHTML = concepts.length
    ? concepts.map(a => buildArtCardHtml(a, canAdmin)).join("")
    : `<div class="panel">Aún no hay arte conceptual publicado.</div>`;
}

function openMediaLightbox(idx) {
  if (!mediaLightboxItems.length) return;
  mediaLightboxIndex = (idx + mediaLightboxItems.length) % mediaLightboxItems.length;
  const item = mediaLightboxItems[mediaLightboxIndex];
  const box = document.getElementById("mediaLightbox");
  const img = document.getElementById("mediaLightboxImg");
  const titleEl = document.getElementById("mediaLightboxTitle");
  const descEl = document.getElementById("mediaLightboxDesc");
  if (!box || !img) return;

  img.src = normalizeMediaUrl(item.imageUrl);
  img.alt = item.title || "";
  if (titleEl) titleEl.textContent = item.title || "";
  if (descEl) descEl.textContent = item.description || "";
  box.classList.add("open");
}

function stepMediaLightbox(delta) {
  if (!mediaLightboxItems.length) return;
  openMediaLightbox(mediaLightboxIndex + delta);
}

function closeMediaLightbox() {
  const box = document.getElementById("mediaLightbox");
  if (box) box.classList.remove("open");
}

document.addEventListener("keydown", e => {
  const box = document.getElementById("mediaLightbox");
  if (!box || !box.classList.contains("open")) return;
  if (e.key === "Escape") closeMediaLightbox();
  if (e.key === "ArrowRight") stepMediaLightbox(1);
  if (e.key === "ArrowLeft") stepMediaLightbox(-1);
});

function startEditMediaArtwork(id) {
  if (!hasMediaAdminAccess()) return;
  const artworks = (window.HUMMUN_MEDIA && window.HUMMUN_MEDIA.artworks) || [];
  const item = artworks.find(a => a.id === id);
  if (!item) return;

  const imgs = getArtworkImages(item);
  editingArtworkId = id;
  const panel = document.getElementById("adminMediaPanel");
  if (panel) {
    panel.style.display = "block";
    panel.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  document.getElementById("admMediaHeading").textContent = "Editando Obra — " + item.title;
  document.getElementById("admMediaType").value = item.category || "personajes";
  document.getElementById("admMediaTitle").value = item.title || "";
  document.getElementById("admMediaAuthor").value = item.author || "";
  document.getElementById("admMediaUrl").value = imgs[0] || "";
  document.getElementById("admMediaUrl2").value = imgs[1] || "";
  document.getElementById("admMediaDesc").value = item.description || "";
  document.getElementById("admMediaSubmitBtn").textContent = "Guardar Cambios";
  document.getElementById("admMediaCancelBtn").style.display = "inline-flex";
}

function cancelEditMediaArtwork() {
  editingArtworkId = null;
  document.getElementById("admMediaHeading").textContent = "Panel de Administración — Añadir Arte o Video Intro";
  document.getElementById("admMediaTitle").value = "";
  document.getElementById("admMediaAuthor").value = "";
  document.getElementById("admMediaUrl").value = "";
  document.getElementById("admMediaUrl2").value = "";
  document.getElementById("admMediaDesc").value = "";
  document.getElementById("admMediaSubmitBtn").textContent = "Publicar en Galería";
  document.getElementById("admMediaCancelBtn").style.display = "none";
}

async function publishMediaAsAdmin() {
  if (!hasMediaAdminAccess()) return;

  const type = document.getElementById("admMediaType").value;
  const title = document.getElementById("admMediaTitle").value.trim();
  const author = document.getElementById("admMediaAuthor").value.trim();
  const rawUrl1 = document.getElementById("admMediaUrl").value.trim();
  const rawUrl2 = (document.getElementById("admMediaUrl2")?.value || "").trim();
  const desc = document.getElementById("admMediaDesc").value.trim();

  if (!title) return alert("El título es obligatorio.");

  window.HUMMUN_MEDIA = window.HUMMUN_MEDIA || { campaignIntros: [], artworks: [] };

  if (type === "video") {
    const ytId = extractYoutubeId(rawUrl1);
    if (!ytId) return alert("Ingresa el enlace o ID de YouTube.");
    window.HUMMUN_MEDIA.campaignIntros.unshift({
      id: "intro-" + Date.now(),
      campaign: author || "Campaña Hummun",
      title,
      youtubeId: ytId,
      description: desc
    });
  } else {
    const imgs = [rawUrl1, rawUrl2].filter(Boolean);
    if (editingArtworkId) {
      const idx = window.HUMMUN_MEDIA.artworks.findIndex(a => a.id === editingArtworkId);
      if (idx !== -1) {
        window.HUMMUN_MEDIA.artworks[idx] = {
          ...window.HUMMUN_MEDIA.artworks[idx],
          category: type,
          title,
          author: author || "Comunidad Hummun",
          imageUrl: imgs[0] || "",
          images: imgs,
          description: desc
        };
      }
    } else {
      window.HUMMUN_MEDIA.artworks.unshift({
        id: "art-" + Date.now(),
        category: type,
        title,
        author: author || "Comunidad Hummun",
        imageUrl: imgs[0] || "",
        images: imgs,
        description: desc
      });
    }
  }

  localStorage.setItem("hummun_custom_media", JSON.stringify(window.HUMMUN_MEDIA));
  cancelEditMediaArtwork();
  renderVideoCarousel();
  renderArtGalleries();

  if (typeof publishFileToGitHub === "function" && localStorage.getItem("hummun_gh_token")) {
    await publishFileToGitHub(
      "js/data/media-data.js",
      `window.HUMMUN_MEDIA = ${JSON.stringify(window.HUMMUN_MEDIA, null, 2)};\n`,
      `Media: ${title}`
    );
  } else {
    alert("Galería actualizada en tiempo real.");
  }
}

async function deleteMediaArtwork(id) {
  if (!hasMediaAdminAccess()) return;
  if (!confirm("¿Eliminar esta obra de la galería?")) return;

  window.HUMMUN_MEDIA.artworks = (window.HUMMUN_MEDIA.artworks || []).filter(a => a.id !== id);
  localStorage.setItem("hummun_custom_media", JSON.stringify(window.HUMMUN_MEDIA));
  renderArtGalleries();

  if (typeof publishFileToGitHub === "function" && localStorage.getItem("hummun_gh_token")) {
    await publishFileToGitHub(
      "js/data/media-data.js",
      `window.HUMMUN_MEDIA = ${JSON.stringify(window.HUMMUN_MEDIA, null, 2)};\n`,
      "Media: obra eliminada"
    );
  }
}

function toggleArtRequestForm() {
  const box = document.getElementById("artRequestBox");
  if (!box) return;
  box.style.display = box.style.display === "block" ? "none" : "block";
}

function previewArtRequest(event) {
  const file = event.target.files && event.target.files[0];
  const wrap = document.getElementById("reqArtPreviewWrap");
  const img = document.getElementById("reqArtPreviewImg");
  if (!file || !wrap || !img) return;

  const reader = new FileReader();
  reader.onload = e => {
    img.src = e.target.result;
    wrap.style.display = "block";
  };
  reader.readAsDataURL(file);
}

function sendArtRequestToGmail() {
  const cat = document.getElementById("reqArtCat").value;
  const title = document.getElementById("reqArtTitle").value.trim();
  const author = document.getElementById("reqArtAuthor").value.trim();
  const desc = document.getElementById("reqArtDesc").value.trim();

  if (!title || !author) {
    alert("Completa al menos el título de la obra y tu nombre.");
    return;
  }

  const dest = (window.HUMMUN_MEDIA && window.HUMMUN_MEDIA.artReviewGmail) || "lavandraz.hummun@gmail.com";
  const subject = encodeURIComponent(`[Hummun Media Request] ${title} — ${cat}`);
  const body = encodeURIComponent(
    `Hola equipo de Hummun,\n\nSolicito publicar la siguiente obra en la galería:\n` +
    `• Categoría: ${cat}\n` +
    `• Título: ${title}\n` +
    `• Autor / Jugador: ${author}\n` +
    `• Descripción: ${desc}\n\n(Adjunto imagen en este correo)`
  );

  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(dest)}&su=${subject}&body=${body}`, "_blank");
}