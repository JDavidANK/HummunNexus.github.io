(function () {
  const DATA = window.HUMMUN_MAP_DATA;
  let currentMode = "2d";
  let isRegionView = false;
  let pickerMode = false;
  let freeCamMode = false;

  let scale = 0.62;
  let minScale = 0.5;
  let posX = 0;
  let posY = 0;
  let isDragging = false;
  let startDragX = 0;
  let startDragY = 0;

  let isDrawingBox = false;
  let boxStartPct = null;
  let tempBoxEl = null;

  // Cámara 3D y enfoque de planetas
  let cameraRef = null;
  let cameraRigRef = null;
  let returningToHome = false;
  let focusedTarget = null; // { obj, radius }
  let focusOffset = new THREE.Vector3(0, 4, 14);
  const HOME_RIG_POS = new THREE.Vector3(0, 0, 0);
  const HOME_CAM_POS = new THREE.Vector3(0, 26, 78);

  // Estado de vuelo libre estilo motor de juegos (YXZ + inercia)
  let freeYaw = 0;
  let freePitch = -0.25;
  let freeSpeed = 24;
  const freeVelocity = new THREE.Vector3();

  function extractDriveId(url) {
    if (!url) return "";
    const m = String(url).trim().match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).trim().match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return m ? m[1] : "";
  }

  function getDriveFallbackList(url) {
    const id = extractDriveId(url);
    if (!id) return [url];
    return [
      `https://drive.google.com/thumbnail?id=${id}&sz=w1600`,
      `https://lh3.googleusercontent.com/d/${id}`,
      `https://drive.google.com/uc?export=view&id=${id}`,
      `https://drive.google.com/thumbnail?id=${id}&sz=w1000`
    ];
  }

  function resolveImageUrl(url) {
    return getDriveFallbackList(url)[0] || url;
  }

  function setImgWithFallback(imgEl, rawUrl, onSuccess) {
    if (!imgEl || !rawUrl) return;
    const candidates = getDriveFallbackList(rawUrl);
    let idx = 0;
    function tryNext() {
      if (idx >= candidates.length) {
        updateCoordToast(`No se pudo cargar la imagen. Verifica <b>img/hummun-mapa.png</b> o los permisos de Drive.`);
        return;
      }
      imgEl.src = candidates[idx++];
    }
    imgEl.onload = () => { if (typeof onSuccess === "function") onSuccess(); };
    imgEl.onerror = tryNext;
    tryNext();
  }

  function clamp2DPosition() {
    const stage = document.getElementById("map2DStage");
    const cont = document.getElementById("map2DContainer");
    if (!stage || !cont) return;

    const scaledW = stage.offsetWidth * scale;
    const scaledH = stage.offsetHeight * scale;
    const viewW = cont.clientWidth;
    const viewH = cont.clientHeight;

    posX = scaledW <= viewW * 0.96
      ? (viewW - scaledW) / 2
      : Math.max(viewW - scaledW - 40, Math.min(40, posX));

    posY = scaledH <= viewH * 0.96
      ? (viewH - scaledH) / 2 + 10
      : Math.max(viewH - scaledH - 40, Math.min(40, posY));

    cont.classList.toggle("can-pan", scaledW > viewW * 0.96 || scaledH > viewH * 0.96);
  }

  function applyTransform() {
    const stage = document.getElementById("map2DStage");
    if (!stage) return;
    clamp2DPosition();
    stage.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
  }

  function fitMapToScreen() {
    const stage = document.getElementById("map2DStage");
    const cont = document.getElementById("map2DContainer");
    if (!stage || !cont) return;

    const wRatio = (cont.clientWidth * 0.84) / stage.offsetWidth;
    const hRatio = (cont.clientHeight * 0.82) / stage.offsetHeight;
    minScale = Math.min(wRatio, hRatio, 1.0);
    scale = minScale;
    applyTransform();
  }

  function getPercentCoords(clientX, clientY) {
    const img = document.getElementById("map2DImage");
    const rect = img.getBoundingClientRect();
    return {
      x: Number(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)).toFixed(2)),
      y: Number(Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)).toFixed(2))
    };
  }

  function updateCoordToast(text) {
    const toast = document.getElementById("coordToast");
    if (toast) toast.innerHTML = text;
  }

  function zoomToRegion(loc) {
    const stage = document.getElementById("map2DStage");
    const cont = document.getElementById("map2DContainer");
    const img = document.getElementById("map2DImage");
    if (!stage || !cont || !img) return;

    const targetScale = Math.max(minScale, Math.min(4, loc.zoomScale || 2.2));
    const pad = 18; // padding de #map2DStage en CSS
    const targetX = pad + (img.clientWidth * (loc.x / 100));
    const targetY = pad + (img.clientHeight * (loc.y / 100));

    scale = targetScale;
    posX = cont.clientWidth / 2 - targetX * scale;
    posY = cont.clientHeight / 2 - targetY * scale;

    stage.classList.add("smooth-zoom");
    applyTransform();
    setTimeout(() => stage.classList.remove("smooth-zoom"), 680);
  }

  function renderPinsAndBoxes() {
    const layer = document.getElementById("map2DOverlayLayer");
    if (!layer) return;
    layer.innerHTML = "";
    if (isRegionView) return;

    // Capa SVG transparente con todas las fronteras poligonales
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "map-regions-svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");

    (DATA.locations || []).forEach(loc => {
      if (Array.isArray(loc.polygon) && loc.polygon.length >= 3) {
        const poly = document.createElementNS(svgNS, "polygon");
        poly.setAttribute("class", "map-region-poly");
        poly.setAttribute("points", loc.polygon.map(p => `${p[0]},${p[1]}`).join(" "));
        const titleEl = document.createElementNS(svgNS, "title");
        titleEl.textContent = loc.name;
        poly.appendChild(titleEl);

        poly.addEventListener("click", e => {
          e.stopPropagation();
          zoomToRegion(loc);
          openLocationInfo(loc);
        });
        svg.appendChild(poly);
      }

      const pin = document.createElement("div");
      pin.className = "map-pin";
      pin.style.left = `${loc.x}%`;
      pin.style.top = `${loc.y}%`;
      pin.innerHTML = `<div class="map-pin-icon">${loc.icon || "📍"}</div><div class="map-pin-label">${loc.name}</div>`;
      pin.onclick = e => {
        e.stopPropagation();
        zoomToRegion(loc);
        openLocationInfo(loc);
      };
      layer.appendChild(pin);
    });

    layer.appendChild(svg);
  }

  window.openLocationInfo = function (loc) {
    const drawer = document.getElementById("mapInfoDrawer");
    const content = document.getElementById("mapInfoContent");
    if (!drawer || !content) return;

    content.innerHTML = `
      <div class="info-kicker">${loc.type || "Ubicación"}</div>
      <h2>${loc.name}</h2>
      ${loc.x !== undefined ? `<div style="font-size:0.75rem; color:#d6bc8c; margin-bottom:0.4rem;">Coordenadas 2D: <b>X ${loc.x}% · Y ${loc.y}%</b></div>` : ""}
      ${loc.orbitInfo ? `<div style="font-size:0.76rem; color:#d6bc8c; margin-bottom:0.5rem;">${loc.orbitInfo}</div>` : ""}
      ${loc.previewImage ? `<img id="mapInfoPreviewImg" class="info-preview-img" referrerpolicy="no-referrer" alt="${loc.name}" />` : ""}
      <p class="info-desc">${loc.description || ""}</p>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${loc.regionMapUrl ? `<button class="map-btn active" onclick="enterRegionView('${loc.id}')">Acercarse a la Región</button>` : ""}
        ${loc.wikiUrl ? `<a class="map-btn" style="text-align:center;" href="${loc.wikiUrl}">Abrir en la Wiki</a>` : ""}
      </div>
    `;
    const preview = document.getElementById("mapInfoPreviewImg");
    if (preview && loc.previewImage) setImgWithFallback(preview, loc.previewImage);
    drawer.classList.add("open");
  };

  window.closeLocationInfo = function () {
    document.getElementById("mapInfoDrawer")?.classList.remove("open");
  };

  window.enterRegionView = function (locId) {
    const loc = (DATA.locations || []).find(l => l.id === locId);
    if (!loc || !loc.regionMapUrl) return;
    isRegionView = true;
    const img = document.getElementById("map2DImage");
    document.getElementById("backToWorldBtn").style.display = "inline-flex";
    renderPinsAndBoxes();
    updateCoordToast(`Vista regional activa: <b>${loc.regionTitle || loc.name}</b>`);
    setImgWithFallback(img, loc.regionMapUrl, fitMapToScreen);
  };

  window.exitRegionView = function () {
    isRegionView = false;
    const img = document.getElementById("map2DImage");
    document.getElementById("backToWorldBtn").style.display = "none";
    renderPinsAndBoxes();
    updateCoordToast(`Mesa de Cartografía: acerca con la rueda para moverte. Activa <b>Coordenadas</b> para marcar zonas.`);
    setImgWithFallback(img, DATA.worldMapUrl, fitMapToScreen);
  };

  window.togglePickerMode = function () {
    pickerMode = !pickerMode;
    document.getElementById("btnPickerMode")?.classList.toggle("active", pickerMode);
    document.getElementById("map2DContainer")?.classList.toggle("picker-active", pickerMode);
    updateCoordToast(
      pickerMode
        ? `<b>Coordenadas activo:</b> clic para copiar un punto o arrastra para dibujar un recuadro.`
        : `Acerca con la rueda para moverte por el mapa.`
    );
  };

  function resetCameraToSystem() {
    focusedTarget = null;
    freeVelocity.set(0, 0, 0);
    returningToHome = true;
  }

  window.toggleFreeCamMode = function () {
    freeCamMode = !freeCamMode;
    document.getElementById("btnFreeCam")?.classList.toggle("active", freeCamMode);

    if (!freeCamMode) {
      resetCameraToSystem();
      updateCoordToast(`Regresando a la vista general · Clic en un planeta para centrarlo · R para centrar.`);
    } else {
      focusedTarget = null;
      returningToHome = false;
      if (cameraRef) {
        const euler = new THREE.Euler().setFromQuaternion(cameraRef.quaternion, "YXZ");
        freeYaw = euler.y;
        freePitch = euler.x;
      }
      freeVelocity.set(0, 0, 0);
      updateCoordToast(`<b>Vuelo libre:</b> WASD volar · Q/E subir/bajar · Shift turbo · Rueda velocidad · Arrastra para mirar · R volver.`);
    }
  };

  window.switchMapMode = function (mode) {
    currentMode = mode;
    const c2d = document.getElementById("map2DContainer");
    const c3d = document.getElementById("map3DContainer");
    const btnPicker = document.getElementById("btnPickerMode");
    const btnFree = document.getElementById("btnFreeCam");

    document.getElementById("btnMode2D")?.classList.toggle("active", mode === "2d");
    document.getElementById("btnMode3D")?.classList.toggle("active", mode === "3d");

    if (mode === "2d") {
      c2d.style.display = "block";
      c3d.style.display = "none";
      if (btnPicker) btnPicker.style.display = "inline-flex";
      if (btnFree) btnFree.style.display = "none";
      updateCoordToast(`Mesa de Cartografía: acerca con la rueda para moverte. Activa <b>Coordenadas</b> para marcar zonas.`);
    } else {
      c2d.style.display = "none";
      c3d.style.display = "block";
      if (btnPicker) btnPicker.style.display = "none";
      if (btnFree) btnFree.style.display = "inline-flex";
      initGlobe3DOnce();
      updateCoordToast(`<b>Planetario:</b> haz clic en un planeta para centrarlo y ver su ficha · R para vista general.`);
    }
  };

  function init2D() {
    const cont = document.getElementById("map2DContainer");
    const img = document.getElementById("map2DImage");
    setImgWithFallback(img, DATA.worldMapUrl, () => {
      fitMapToScreen();
      renderPinsAndBoxes();
    });

    cont.addEventListener("wheel", e => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
      const newScale = Math.max(minScale, Math.min(4, scale * zoomFactor));
      const rect = cont.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      posX = mx - (mx - posX) * (newScale / scale);
      posY = my - (my - posY) * (newScale / scale);
      scale = newScale;
      applyTransform();
    }, { passive: false });

    cont.addEventListener("mousedown", e => {
      if (pickerMode) {
        isDrawingBox = true;
        boxStartPct = getPercentCoords(e.clientX, e.clientY);
        tempBoxEl = document.createElement("div");
        tempBoxEl.className = "map-zone-box drawing";
        document.getElementById("map2DOverlayLayer").appendChild(tempBoxEl);
        return;
      }
      if (!cont.classList.contains("can-pan")) return;
      isDragging = true;
      cont.classList.add("dragging");
      startDragX = e.clientX - posX;
      startDragY = e.clientY - posY;
    });

    window.addEventListener("mousemove", e => {
      if (isDrawingBox && boxStartPct && tempBoxEl) {
        const cur = getPercentCoords(e.clientX, e.clientY);
        tempBoxEl.style.left = `${Math.min(boxStartPct.x, cur.x)}%`;
        tempBoxEl.style.top = `${Math.min(boxStartPct.y, cur.y)}%`;
        tempBoxEl.style.width = `${Math.abs(cur.x - boxStartPct.x)}%`;
        tempBoxEl.style.height = `${Math.abs(cur.y - boxStartPct.y)}%`;
        return;
      }
      if (!isDragging) return;
      posX = e.clientX - startDragX;
      posY = e.clientY - startDragY;
      applyTransform();
    });

    window.addEventListener("mouseup", e => {
      if (isDrawingBox && boxStartPct) {
        const end = getPercentCoords(e.clientX, e.clientY);
        const left = Number(Math.min(boxStartPct.x, end.x).toFixed(2));
        const top = Number(Math.min(boxStartPct.y, end.y).toFixed(2));
        const w = Number(Math.abs(end.x - boxStartPct.x).toFixed(2));
        const h = Number(Math.abs(end.y - boxStartPct.y).toFixed(2));

        if (w < 1 && h < 1) {
          const text = `x: ${boxStartPct.x}, y: ${boxStartPct.y}`;
          updateCoordToast(`Punto: <b>${text}</b>`);
          navigator.clipboard?.writeText(text).catch(() => {});
          tempBoxEl?.remove();
        } else {
          const text = `zoneBox: { x: ${left}, y: ${top}, w: ${w}, h: ${h} }`;
          updateCoordToast(`Recuadro copiado: <b>${text}</b>`);
          navigator.clipboard?.writeText(text).catch(() => {});
        }
        isDrawingBox = false;
        boxStartPct = null;
        tempBoxEl = null;
        return;
      }
      isDragging = false;
      cont.classList.remove("dragging");
    });

    window.addEventListener("resize", () => {
      if (currentMode === "2d") fitMapToScreen();
    });
  }

  // =========================================================================
  // TEXTURAS PROCEDURALES DE ALTA DEFINICIÓN (512x256, LIGERAS)
  // =========================================================================
  function createGlowTexture(innerColor, midColor, outerColor = "rgba(0,0,0,0)") {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.32, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function createOrganicNebulaTexture(palette) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * 52;
      const cx = 128 + Math.cos(ang) * dist;
      const cy = 128 + Math.sin(ang) * dist;
      const r = 24 + Math.random() * 44;
      const col = palette[i % palette.length];
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "destination-in";
    const mask = ctx.createRadialGradient(128, 128, 22, 128, 128, 122);
    mask.addColorStop(0, "rgba(255,255,255,1)");
    mask.addColorStop(0.7, "rgba(255,255,255,0.65)");
    mask.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = "source-over";
    return new THREE.CanvasTexture(c);
  }

  // Superficie solar granulada con filamentos finos y manchas solares
  function createRichSunTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    const base = ctx.createLinearGradient(0, 0, 0, 256);
    base.addColorStop(0, "#7f1d1d");
    base.addColorStop(0.25, "#c2410c");
    base.addColorStop(0.5, "#ea580c");
    base.addColorStop(0.75, "#b91c1c");
    base.addColorStop(1, "#450a0a");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 1400; i++) {
      const r = 1.2 + Math.random() * 4.5;
      ctx.fillStyle = i % 3 === 0 ? "#fde047" : (i % 2 === 0 ? "#fb923c" : "#991b1b");
      ctx.globalAlpha = 0.08 + Math.random() * 0.22;
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 65; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "#fef08a" : "#fb923c";
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1.2 + Math.random() * 2;
      ctx.beginPath();
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (Math.random() - 0.5) * 35, y + (Math.random() - 0.5) * 20, x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 30);
      ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = "#2b0505";
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, 40 + Math.random() * 176, 4 + Math.random() * 8, 3 + Math.random() * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return new THREE.CanvasTexture(c);
  }

  function createRockTexture(baseHex, darkHex, lightHex) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 3 === 0 ? lightHex : darkHex;
      ctx.globalAlpha = 0.14 + Math.random() * 0.28;
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return new THREE.CanvasTexture(c);
  }

  function createVolcanicTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3b0a0a";
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#7c2d12" : "#1c1917";
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 4 + Math.random() * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 38; i++) {
      ctx.strokeStyle = i % 3 === 0 ? "#fef08a" : "#f97316";
      ctx.lineWidth = 1.2 + Math.random() * 2.2;
      ctx.beginPath();
      let x = Math.random() * 512;
      let y = Math.random() * 256;
      ctx.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        x += (Math.random() - 0.5) * 42;
        y += (Math.random() - 0.5) * 28;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return new THREE.CanvasTexture(c);
  }

  function createPlanetBandTexture(colors, stormColor = "rgba(255,255,255,0.18)") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    colors.forEach(([stop, col]) => grad.addColorStop(stop, col));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = stormColor;
      ctx.globalAlpha = 0.08 + Math.random() * 0.16;
      ctx.fillRect(0, Math.random() * 256, 512, 1.5 + Math.random() * 8);
    }
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, 30 + Math.random() * 196, 12 + Math.random() * 26, 5 + Math.random() * 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return new THREE.CanvasTexture(c);
  }

  function createOceanWorldTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#e0f2fe");
    grad.addColorStop(0.16, "#38bdf8");
    grad.addColorStop(0.5, "#0369a1");
    grad.addColorStop(0.84, "#0284c7");
    grad.addColorStop(1, "#e0f2fe");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = "rgba(255,255,255,0.34)";
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, 28 + Math.random() * 200, 14 + Math.random() * 34, 4 + Math.random() * 9, (Math.random() - 0.5) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function createAccretionDiskTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 38, 128, 128, 126);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.16, "rgba(255,250,230,1)");
    g.addColorStop(0.34, "rgba(251,146,60,0.92)");
    g.addColorStop(0.58, "rgba(217,70,239,0.5)");
    g.addColorStop(0.84, "rgba(76,29,149,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function createWormholeVortexTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 28, 128, 128, 122);
    g.addColorStop(0, "rgba(5, 8, 20, 0.98)");
    g.addColorStop(0.36, "rgba(251,146,60,0.98)");
    g.addColorStop(0.58, "rgba(254,240,138,0.88)");
    g.addColorStop(0.8, "rgba(56,189,248,0.4)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(255, 225, 140, 0.8)";
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(128, 128, 42 + i * 11, i * 0.8, i * 0.8 + Math.PI * 1.15);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function createLabelSprite(text, color = "#f8fafc", scaleX = 5.4) {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 72;
    const ctx = c.getContext("2d");
    ctx.font = "600 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(4, 6, 12, 0.92)";
    ctx.strokeText(text, 160, 36);
    ctx.fillStyle = color;
    ctx.fillText(text, 160, 36);
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    sp.scale.set(scaleX, scaleX * (72 / 320), 1);
    return sp;
  }

  function createOrbitRing(radius) {
    const pts = [];
    const segs = 128;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xd6bc8c, transparent: true, opacity: 0.16 })
    );
  }

  function createWormhole(name, meta) {
    const grp = new THREE.Group();
    const vortex = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: createWormholeVortexTexture(),
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    grp.add(vortex);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x050814 })
    );
    core.userData = { info: meta, focusRadius: 2.2 };
    grp.add(core);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.07, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })
    );
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.26, 0.042, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending })
    );
    ringB.rotation.x = Math.PI * 0.35;
    grp.add(ringA, ringB);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture("rgba(255,220,140,0.95)", "rgba(234,88,12,0.45)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.scale.set(5.4, 5.4, 1);
    grp.add(halo);

    const lbl = createLabelSprite(name, "#fde68a", 4.8);
    lbl.position.set(0, 2.2, 0);
    grp.add(lbl);

    return { group: grp, core, vortex, ringA, ringB };
  }

  let globeReady = false;
  function initGlobe3DOnce() {
    if (globeReady || !window.THREE) return;
    globeReady = true;

    const container = document.getElementById("map3DContainer");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 1000);

    const cameraRig = new THREE.Group();
    camera.position.copy(HOME_CAM_POS);
    camera.lookAt(0, 0, 0);
    cameraRig.add(camera);
    scene.add(cameraRig);

    cameraRef = camera;
    cameraRigRef = cameraRig;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x010206, 1);
    container.appendChild(renderer.domElement);

    const clickableMeshes = [];

    function addStarLayer(count, color, size, spread, opacity = 0.9) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * spread;
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity })));
    }
    addStarLayer(4800, 0xf8fafc, 0.22, 520, 0.88);
    addStarLayer(2200, 0x93c5fd, 0.28, 480, 0.8);
    addStarLayer(1400, 0xfde68a, 0.28, 460, 0.72);

    [
      { pos: [110, 32, -210], size: 170, pal: ["rgba(147,51,234,0.22)", "rgba(236,72,153,0.14)", "rgba(59,130,246,0.12)"] },
      { pos: [-120, -24, -200], size: 180, pal: ["rgba(6,182,212,0.2)", "rgba(56,189,248,0.14)", "rgba(79,70,229,0.14)"] },
      { pos: [20, -45, -220], size: 150, pal: ["rgba(244,63,94,0.18)", "rgba(168,85,247,0.14)", "rgba(30,58,138,0.12)"] }
    ].forEach(n => {
      const neb = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: createOrganicNebulaTexture(n.pal), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      neb.position.set(...n.pos);
      neb.scale.set(n.size, n.size * 0.72, 1);
      scene.add(neb);
    });

    // Agujero negro lejano
    const blackHoleGroup = new THREE.Group();
    blackHoleGroup.position.set(130, 46, -240);
    const diskTex = createAccretionDiskTexture();
    const diskHorizontal = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 42),
      new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    diskHorizontal.rotation.x = Math.PI * 0.43;
    const lensRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 7.6, 48),
      new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    blackHoleGroup.add(diskHorizontal, lensRing, new THREE.Mesh(new THREE.SphereGeometry(4.1, 32, 32), new THREE.MeshBasicMaterial({ color: 0x000000 })));
    scene.add(blackHoleGroup);

    // =========================================================================
    // FIROS — Gigante Roja con triple corona de bloom
    // =========================================================================
    const firosMeta = {
      name: "Firos",
      type: "Estrella • Gigante Roja",
      orbitInfo: "Centro gravitacional del Sistema Solar",
      description: "Estrella madre que da nombre al noveno mes (Novaiem). Su calor e irradiación alcanzan a todos los mundos hasta el cinturón de Tantil."
    };
    const firos = new THREE.Mesh(
      new THREE.SphereGeometry(10, 48, 36),
      new THREE.MeshBasicMaterial({ map: createRichSunTexture() })
    );
    firos.userData = { info: firosMeta, focusRadius: 10 };
    clickableMeshes.push(firos);

    const firosGlow1 = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(255,215,120,0.95)", "rgba(234,88,12,0.5)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    firosGlow1.scale.set(32, 32, 1);
    const firosGlow2 = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(251,146,60,0.55)", "rgba(185,28,28,0.22)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    firosGlow2.scale.set(48, 48, 1);
    const firosGlow3 = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(220,38,38,0.24)", "rgba(127,29,29,0.06)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    firosGlow3.scale.set(66, 66, 1);
    firos.add(firosGlow1, firosGlow2, firosGlow3);

    const firosLbl = createLabelSprite("Firos", "#fca5a5", 9.5);
    firosLbl.position.set(0, 14.0, 0);
    scene.add(firos, firosLbl);

    scene.add(new THREE.AmbientLight(0xfde68a, 0.58));
    const firosLight = new THREE.PointLight(0xffedd5, 2.5, 0, 0);
    scene.add(firosLight);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    rimLight.position.set(40, 20, 35);
    scene.add(rimLight);

    // =========================================================================
    // PLANETAS EN ÓRBITA CON BLOOM ATMOSFÉRICO
    // =========================================================================
    const orbitingBodies = [];

    function createOrbitingPlanet({ name, radius, orbitRadius, angle0, speed, map, atmoColor, glowHex, hasRing, ringColor, labelColor, meta }) {
      scene.add(createOrbitRing(orbitRadius));

      const grp = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 40, 34),
        new THREE.MeshStandardMaterial({ map, roughness: 0.65, metalness: 0.1 })
      );
      mesh.userData = { info: meta, focusRadius: radius };
      clickableMeshes.push(mesh);
      grp.add(mesh);

      if (atmoColor) {
        grp.add(new THREE.Mesh(
          new THREE.SphereGeometry(radius * 1.12, 32, 28),
          new THREE.MeshBasicMaterial({
            color: atmoColor,
            transparent: true,
            opacity: 0.28,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        ));
      }

      if (glowHex) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: createGlowTexture(glowHex, "rgba(0,0,0,0)"),
            transparent: true,
            opacity: 0.36,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        sp.scale.set(radius * 4.2, radius * 4.2, 1);
        grp.add(sp);
      }

      if (hasRing) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(radius * 1.38, radius * 2.25, 64),
          new THREE.MeshBasicMaterial({ color: ringColor || 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
        );
        ring.rotation.x = Math.PI * 0.42;
        ring.rotation.y = 0.18;
        grp.add(ring);
      }

      const lbl = createLabelSprite(name, labelColor || "#f8fafc", 5.2);
      lbl.position.set(0, -(radius + 1.65), 0);
      grp.add(lbl);

      scene.add(grp);
      const entry = { grp, mesh, orbitRadius, angle: angle0, speed };
      orbitingBodies.push(entry);
      return entry;
    }

    createOrbitingPlanet({
      name: "Helios", radius: 0.9, orbitRadius: 18, angle0: 0.4, speed: 0.0022,
      map: createRockTexture("#b5afa7", "#57534e", "#f5f5f4"), atmoColor: 0xe7e5e4, glowHex: "rgba(231,229,228,0.5)",
      meta: { name: "Helios", type: "Planeta rocoso", orbitInfo: "Órbita interior • 18 UA", description: "El mundo más cercano a Firos. Superficie grisácea y erosionada por la radiación solar." }
    });

    createOrbitingPlanet({
      name: "Menfirum", radius: 1.05, orbitRadius: 26, angle0: 1.35, speed: 0.0017,
      map: createVolcanicTexture(), atmoColor: 0xf97316, glowHex: "rgba(251,146,60,0.65)",
      meta: { name: "Menfirum", type: "Planeta volcánico", orbitInfo: "Órbita interior • 26 UA", description: "Mundo árido y rojizo marcado por volcanes activos y grietas incandescentes." }
    });

    const loader = new THREE.TextureLoader();
    const hummunTexUrl = resolveImageUrl(DATA.worldMapUrl);
    if (hummunTexUrl.startsWith("http")) loader.setCrossOrigin("anonymous");
    const hummunTex = loader.load(hummunTexUrl);

    const hummunObj = createOrbitingPlanet({
      name: "Hummun", radius: 1.55, orbitRadius: 38, angle0: 0.0, speed: 0.0011,
      map: hummunTex, atmoColor: 0x38bdf8, glowHex: "rgba(56,189,248,0.55)", labelColor: "#bae6fd",
      meta: {
        name: "Hummun", type: "Planeta habitable", orbitInfo: "Órbita media • 38 UA",
        description: "El mundo fracturado de dioses, magia y conquista. Cambia al botón Mapa para explorar sus continentes y regiones.",
        previewImage: DATA.worldMapUrl,
        wikiUrl: "Wiki/articulo.html?id=aeiou"
      }
    });
    const globe = hummunObj.mesh;

    const feyOrbit = new THREE.Group();
    const feyMoon = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshStandardMaterial({ map: createPlanetBandTexture([[0, "#064e3b"], [0.45, "#10b981"], [0.8, "#38bdf8"], [1, "#0f766e"]], "rgba(167,243,208,0.22)"), roughness: 0.72 })
    );
    feyMoon.position.set(2.9, 1.0, 0);
    feyMoon.userData = {
      focusRadius: 0.42,
      info: { name: "Fey", type: "Satélite natural de Hummun", orbitInfo: "Órbita lunar alrededor de Hummun", description: "Luna verde-azulada vinculada a los ciclos mágicos y feéricos de Hummun." }
    };
    clickableMeshes.push(feyMoon);
    const feyLbl = createLabelSprite("Fey", "#a7f3d0", 3.2);
    feyLbl.position.set(0, 0.9, 0);
    feyMoon.add(feyLbl);
    feyOrbit.add(feyMoon);
    hummunObj.grp.add(feyOrbit);

    createOrbitingPlanet({
      name: "Yuwelin", radius: 2.8, orbitRadius: 56, angle0: -0.55, speed: 0.00075,
      map: createPlanetBandTexture([[0, "#78350f"], [0.22, "#e5d3ad"], [0.48, "#fef3c7"], [0.72, "#c8aa74"], [1, "#92400e"]], "rgba(254,243,199,0.25)"),
      atmoColor: 0xfef3c7, glowHex: "rgba(253,224,71,0.5)", hasRing: true, ringColor: 0xebd8ac, labelColor: "#fde68a",
      meta: { name: "Yuwelin", type: "Gigante gaseoso anillado", orbitInfo: "Órbita exterior • 56 UA", description: "Coloso dorado rodeado por anillos amplios de polvo y hielo." }
    });

    createOrbitingPlanet({
      name: "Aqua", radius: 1.45, orbitRadius: 74, angle0: 0.85, speed: 0.00055,
      map: createOceanWorldTexture(), atmoColor: 0x38bdf8, glowHex: "rgba(56,189,248,0.62)", labelColor: "#7dd3fc",
      meta: { name: "Aqua", type: "Mundo oceánico", orbitInfo: "Órbita exterior • 74 UA", description: "Planeta cubierto por un océano global bajo nubes brumosas e intensas corrientes." }
    });

    createOrbitingPlanet({
      name: "Tantil", radius: 1.25, orbitRadius: 90, angle0: -1.15, speed: 0.00042,
      map: createPlanetBandTexture([[0, "#022c22"], [0.35, "#0d9488"], [0.7, "#34d399"], [1, "#064e3b"]], "rgba(153,246,228,0.22)"),
      atmoColor: 0x10b981, glowHex: "rgba(52,211,153,0.52)", labelColor: "#6ee7b7",
      meta: { name: "Tantil", type: "Planeta exterior helado", orbitInfo: "Órbita lejana • 90 UA", description: "El mundo conocido más lejano al calor de Firos, envuelto en penumbra verde esmeralda." }
    });

    // Agujeros de gusano + tubo fluctuante
    const haeiouz1 = createWormhole("Haeiouz 1", {
      name: "Haeiouz 1", type: "Agujero de Gusano", orbitInfo: "Portal interior • Enlazado con Haeiouz 2",
      description: "Anomalía espacial que pliega la distancia entre las órbitas interiores y exteriores del sistema solar."
    });
    const haeiouz2 = createWormhole("Haeiouz 2", {
      name: "Haeiouz 2", type: "Agujero de Gusano", orbitInfo: "Portal exterior • Enlazado con Haeiouz 1",
      description: "Contraparte distante de Haeiouz 1. Permite cruzar el sistema en instantes a través del tubo dimensional."
    });
    clickableMeshes.push(haeiouz1.core, haeiouz2.core);
    scene.add(haeiouz1.group, haeiouz2.group);

    let wormholeTube = null, wormholeWire = null;
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const tubeWireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, wireframe: true, blending: THREE.AdditiveBlending, depthWrite: false });

    function updateWormholePositions(t) {
      const a1 = 0.65 + t * 0.03;
      const a2 = -0.35 + t * 0.025;
      haeiouz1.group.position.set(Math.cos(a1) * 32, 3.2 + Math.sin(t * 0.8) * 1.2, Math.sin(a1) * 32);
      haeiouz2.group.position.set(Math.cos(a2) * 65, 2.5 + Math.cos(t * 0.7) * 1.5, Math.sin(a2) * 65);

      const mid = haeiouz1.group.position.clone().lerp(haeiouz2.group.position, 0.5);
      mid.y += 14 + Math.sin(t * 1.3) * 3.5;
      mid.x += Math.cos(t * 0.9) * 3.0;

      const curve = new THREE.QuadraticBezierCurve3(haeiouz1.group.position, mid, haeiouz2.group.position);
      const pulseRadius = 0.58 + Math.sin(t * 2.4) * 0.18;

      if (wormholeTube) { wormholeTube.geometry.dispose(); scene.remove(wormholeTube); }
      if (wormholeWire) { wormholeWire.geometry.dispose(); scene.remove(wormholeWire); }

      const newGeo = new THREE.TubeGeometry(curve, 36, pulseRadius, 10, false);
      wormholeTube = new THREE.Mesh(newGeo, tubeMat);
      wormholeWire = new THREE.Mesh(newGeo.clone(), tubeWireMat);
      scene.add(wormholeTube, wormholeWire);
    }

    // Cometas multicolores
    const PARTICLE_LIFE = 3.0;
    const cometParticles = [];
    const cometDefs = [
      { inner: "rgba(255,255,255,1)", mid: "rgba(56,189,248,0.65)", rx: 105, rz: 82, yb: 16, ya: 7, sp: 0.055, ph: 0 },
      { inner: "rgba(236,253,245,1)", mid: "rgba(16,185,129,0.62)", rx: 122, rz: 96, yb: 22, ya: 9, sp: 0.042, ph: 2.1 },
      { inner: "rgba(253,244,255,1)", mid: "rgba(217,70,239,0.6)", rx: 138, rz: 108, yb: -18, ya: 8, sp: 0.036, ph: 4.0 },
      { inner: "rgba(255,251,235,1)", mid: "rgba(251,191,36,0.6)", rx: 112, rz: 88, yb: 26, ya: 6, sp: 0.048, ph: 5.2 }
    ];
    const comets = cometDefs.map(def => {
      const grp = new THREE.Group();
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const texGlow = createGlowTexture(def.inner, def.mid);
      const coma = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      coma.scale.set(3.8, 3.8, 1);
      grp.add(core, coma);
      scene.add(grp);
      return { ...def, group: grp, texGlow, emitTimer: 0 };
    });

    function spawnCometParticle(comet, awayDir) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: comet.texGlow, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.copy(comet.group.position);
      const baseScale = 0.85 + Math.random() * 0.4;
      sp.scale.set(baseScale, baseScale, 1);
      const vel = awayDir.clone().multiplyScalar(3.2 + Math.random() * 1.4);
      scene.add(sp);
      cometParticles.push({ sprite: sp, age: 0, baseScale, vel });
    }

    // Raycaster y controles
    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2();
    const targetWorldPos = new THREE.Vector3();
    let downX = 0, downY = 0;
    let leftDrag = false, rightDrag = false, prevX = 0, prevY = 0;
    const keys = {};

    window.addEventListener("keydown", e => {
      keys[e.code] = true;
      if (currentMode === "3d" && e.code === "KeyR") resetCameraToSystem();
    });
    window.addEventListener("keyup", e => { keys[e.code] = false; });

    container.addEventListener("contextmenu", e => e.preventDefault());
    container.addEventListener("mousedown", e => {
      downX = prevX = e.clientX;
      downY = prevY = e.clientY;
      returningToHome = false;
      if (e.button === 2) rightDrag = true;
      else if (e.button === 0) leftDrag = true;
    });
    window.addEventListener("mouseup", e => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (e.button === 0 && moved < 5 && currentMode === "3d") {
        const rect = renderer.domElement.getBoundingClientRect();
        mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouseVec, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0 && hits[0].object.userData.info) {
          const hitObj = hits[0].object;
          openLocationInfo(hitObj.userData.info);
          if (!freeCamMode) {
            const r = hitObj.userData.focusRadius || 2;
            focusedTarget = hitObj;
            focusOffset.set(0, r * 1.4, r * 4.8);
            returningToHome = false;
            updateCoordToast(`Enfocando <b>${hitObj.userData.info.name}</b> · Rueda para zoom · <b>R</b> para vista general.`);
          }
        }
      }
      leftDrag = false;
      rightDrag = false;
    });
    window.addEventListener("mousemove", e => {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;

      if (freeCamMode && (leftDrag || rightDrag)) {
        freeYaw -= dx * 0.0038;
        freePitch = Math.max(-1.45, Math.min(1.45, freePitch - dy * 0.0038));
        camera.quaternion.setFromEuler(new THREE.Euler(freePitch, freeYaw, 0, "YXZ"));
        return;
      }
      if (rightDrag) {
        cameraRig.rotation.y -= dx * 0.0045;
        cameraRig.rotation.x = Math.max(-1.1, Math.min(1.1, cameraRig.rotation.x - dy * 0.0045));
      } else if (leftDrag && !focusedTarget) {
        globe.rotation.y += dx * 0.005;
        globe.rotation.x = Math.max(-0.82, Math.min(0.82, globe.rotation.x + dy * 0.005));
      }
    });

    container.addEventListener("wheel", e => {
      e.preventDefault();
      if (freeCamMode) {
        freeSpeed = Math.max(6, Math.min(85, freeSpeed - e.deltaY * 0.02));
        updateCoordToast(`🚀 Velocidad de vuelo: <b>${Math.round(freeSpeed)} u/s</b>`);
        return;
      }
      returningToHome = false;
      if (focusedTarget) {
        const factor = e.deltaY > 0 ? 1.12 : 0.89;
        focusOffset.multiplyScalar(factor);
        const dist = focusOffset.length();
        if (dist < 3) focusOffset.setLength(3);
        if (dist > 60) focusOffset.setLength(60);
      } else {
        camera.position.z = Math.max(12, Math.min(200, camera.position.z + e.deltaY * 0.04));
      }
    }, { passive: false });

    const clock = new THREE.Clock();
    const forwardVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const desiredVel = new THREE.Vector3();

    function animate() {
      requestAnimationFrame(animate);
      if (currentMode === "3d") {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        firos.rotation.y += 0.0002;
        const glowPulse = 1 + Math.sin(t * 1.4) * 0.04;
        firosGlow1.scale.set(32 * glowPulse, 32 * glowPulse, 1);

        orbitingBodies.forEach(b => {
          b.angle += b.speed;
          b.grp.position.set(Math.cos(b.angle) * b.orbitRadius, 0, Math.sin(b.angle) * b.orbitRadius);
          if (b.mesh !== globe || !leftDrag) b.mesh.rotation.y += 0.001;
        });
        feyOrbit.rotation.y += 0.004;

        if (focusedTarget && !freeCamMode) {
          focusedTarget.getWorldPosition(targetWorldPos);
          cameraRig.position.lerp(targetWorldPos, 0.08);
          camera.position.lerp(focusOffset, 0.08);
          camera.lookAt(cameraRig.position);
        } else if (returningToHome && cameraRef && cameraRigRef) {
          cameraRigRef.position.lerp(HOME_RIG_POS, 0.08);
          cameraRef.position.lerp(HOME_CAM_POS, 0.08);
          cameraRigRef.rotation.x *= 0.9;
          cameraRigRef.rotation.y *= 0.9;
          camera.lookAt(0, 0, 0);
          if (cameraRigRef.position.distanceTo(HOME_RIG_POS) < 0.05 && cameraRef.position.distanceTo(HOME_CAM_POS) < 0.05) {
            cameraRigRef.position.copy(HOME_RIG_POS);
            cameraRef.position.copy(HOME_CAM_POS);
            cameraRigRef.rotation.set(0, 0, 0);
            returningToHome = false;
          }
        }

        if (freeCamMode) {
          const mult = keys["ShiftLeft"] || keys["ShiftRight"] ? 2.4 : 1.0;
          const targetSpd = freeSpeed * mult;
          camera.getWorldDirection(forwardVec);
          rightVec.crossVectors(forwardVec, new THREE.Vector3(0, 1, 0)).normalize();

          desiredVel.set(0, 0, 0);
          if (keys["KeyW"]) desiredVel.add(forwardVec);
          if (keys["KeyS"]) desiredVel.sub(forwardVec);
          if (keys["KeyA"]) desiredVel.sub(rightVec);
          if (keys["KeyD"]) desiredVel.add(rightVec);
          if (keys["KeyE"]) desiredVel.y += 1;
          if (keys["KeyQ"]) desiredVel.y -= 1;

          if (desiredVel.lengthSq() > 0) desiredVel.normalize().multiplyScalar(targetSpd);
          freeVelocity.lerp(desiredVel, 0.14);
          cameraRig.position.addScaledVector(freeVelocity, dt);
        }

        updateWormholePositions(t);
        [haeiouz1, haeiouz2].forEach((wh, idx) => {
          wh.vortex.rotation.z += idx === 0 ? 0.014 : -0.014;
          wh.ringA.rotation.x += 0.015;
          wh.ringB.rotation.z -= 0.018;
        });

        diskHorizontal.rotation.z += 0.0022;
        lensRing.rotation.z -= 0.0011;

        comets.forEach(c => {
          const ang = t * c.sp + c.ph;
          c.group.position.set(Math.cos(ang) * c.rx, c.yb + Math.sin(ang * 2) * c.ya, Math.sin(ang) * c.rz);
          const awayDir = c.group.position.clone().normalize();
          c.emitTimer += dt;
          if (c.emitTimer >= 0.055) {
            c.emitTimer = 0;
            spawnCometParticle(c, awayDir);
          }
        });

        for (let i = cometParticles.length - 1; i >= 0; i--) {
          const p = cometParticles[i];
          p.age += dt;
          if (p.age >= PARTICLE_LIFE) {
            scene.remove(p.sprite);
            p.sprite.material.dispose();
            cometParticles.splice(i, 1);
            continue;
          }
          const r = p.age / PARTICLE_LIFE;
          p.sprite.position.addScaledVector(p.vel, dt);
          const s = p.baseScale * (1 + r * 1.6);
          p.sprite.scale.set(s, s, 1);
          p.sprite.material.opacity = (1 - r) * 0.72;
        }
      }
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }

  document.addEventListener("DOMContentLoaded", init2D);
})();