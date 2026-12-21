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

  // Referencias 3D para poder regresar la cámara a Hummun
  let cameraRef = null;
  let cameraRigRef = null;
  let returningToHome = false;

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
    const list = getDriveFallbackList(url);
    return list[0] || url;
  }

  function setImgWithFallback(imgEl, rawUrl, onSuccess) {
    if (!imgEl || !rawUrl) return;
    const candidates = getDriveFallbackList(rawUrl);
    let idx = 0;

    function tryNext() {
      if (idx >= candidates.length) {
        updateCoordToast(`⚠️ No se pudo cargar la imagen. Verifica <b>img/hummun-mapa.png</b> o los permisos de Drive.`);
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

    if (scaledW <= viewW * 0.96) {
      posX = (viewW - scaledW) / 2;
    } else {
      const margin = 40;
      posX = Math.max(viewW - scaledW - margin, Math.min(margin, posX));
    }

    if (scaledH <= viewH * 0.96) {
      posY = (viewH - scaledH) / 2 + 10;
    } else {
      const margin = 40;
      posY = Math.max(viewH - scaledH - margin, Math.min(margin, posY));
    }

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
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
  }

  function updateCoordToast(text) {
    const toast = document.getElementById("coordToast");
    if (toast) toast.innerHTML = text;
  }

  function renderPinsAndBoxes() {
    const layer = document.getElementById("map2DOverlayLayer");
    if (!layer) return;
    layer.innerHTML = "";
    if (isRegionView) return;

    (DATA.locations || []).forEach(loc => {
      if (loc.zoneBox) {
        const box = document.createElement("div");
        box.className = "map-zone-box";
        box.style.left = `${loc.zoneBox.x}%`;
        box.style.top = `${loc.zoneBox.y}%`;
        box.style.width = `${loc.zoneBox.w}%`;
        box.style.height = `${loc.zoneBox.h}%`;
        box.title = `Abrir ${loc.name}`;
        box.onclick = e => { e.stopPropagation(); openLocationInfo(loc); };
        layer.appendChild(box);
      }

      const pin = document.createElement("div");
      pin.className = "map-pin";
      pin.style.left = `${loc.x}%`;
      pin.style.top = `${loc.y}%`;
      pin.innerHTML = `<div class="map-pin-icon">${loc.icon || "📍"}</div><div class="map-pin-label">${loc.name}</div>`;
      pin.onclick = e => { e.stopPropagation(); openLocationInfo(loc); };
      layer.appendChild(pin);
    });
  }

  window.openLocationInfo = function (loc) {
    const drawer = document.getElementById("mapInfoDrawer");
    const content = document.getElementById("mapInfoContent");
    if (!drawer || !content) return;

    content.innerHTML = `
      <div class="info-kicker">${loc.type || "Ubicación"}</div>
      <h2>${loc.icon || "📍"} ${loc.name}</h2>
      <div style="font-size:0.75rem; color:#d6bc8c; margin-bottom:0.4rem;">Coordenadas 2D: <b>X ${loc.x}% · Y ${loc.y}%</b></div>
      <img id="mapInfoPreviewImg" class="info-preview-img" referrerpolicy="no-referrer" alt="${loc.name}" />
      <p class="info-desc">${loc.description || ""}</p>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${loc.regionMapUrl ? `<button class="map-btn active" onclick="enterRegionView('${loc.id}')">🔎 Acercarse a la Región (Ver otro mapa)</button>` : ""}
        ${loc.wikiUrl ? `<a class="map-btn" style="text-align:center;" href="${loc.wikiUrl}">📖 Abrir en la Wiki</a>` : ""}
      </div>
    `;
    setImgWithFallback(document.getElementById("mapInfoPreviewImg"), loc.previewImage || DATA.worldMapUrl);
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
    updateCoordToast(`Mesa de Cartografía: acerca con la rueda para moverte. Activa <b>Coords / Recuadro</b> para marcar zonas.`);
    setImgWithFallback(img, DATA.worldMapUrl, fitMapToScreen);
  };

  window.togglePickerMode = function () {
    pickerMode = !pickerMode;
    document.getElementById("btnPickerMode")?.classList.toggle("active", pickerMode);
    document.getElementById("map2DContainer")?.classList.toggle("picker-active", pickerMode);
    updateCoordToast(
      pickerMode
        ? `📐 <b>Modo Coordenadas activo:</b> clic para copiar un punto o <b>arrastra</b> para dibujar un recuadro.`
        : `Modo navegación activo: acerca con la rueda para moverte por el mapa.`
    );
  };

  function resetCameraToHummun() {
    returningToHome = true;
  }

  window.toggleFreeCamMode = function () {
    freeCamMode = !freeCamMode;
    document.getElementById("btnFreeCam")?.classList.toggle("active", freeCamMode);

    if (!freeCamMode) {
      // Al salir del modo WASD, regresar suavemente a Hummun
      resetCameraToHummun();
      updateCoordToast(`🌌 <b>Regresando a Hummun...</b> <b>Clic izq.:</b> girar planeta · <b>Clic der.:</b> girar cámara · <b>R:</b> centrar.`);
    } else {
      returningToHome = false;
      updateCoordToast(`🚀 <b>Vuelo Libre:</b> usa <b>W A S D</b> para volar, <b>Q / E</b> bajar/subir, <b>Shift</b> turbo, <b>R</b> volver y <b>arrastra</b> para mirar.`);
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
      updateCoordToast(`Mesa de Cartografía: acerca con la rueda para moverte. Activa <b>Coords / Recuadro</b> para marcar zonas.`);
    } else {
      c2d.style.display = "none";
      c3d.style.display = "block";
      if (btnPicker) btnPicker.style.display = "none";
      if (btnFree) btnFree.style.display = "inline-flex";
      initGlobe3DOnce();
      updateCoordToast(
        freeCamMode
          ? `🚀 <b>Vuelo Libre:</b> usa <b>W A S D</b>, <b>Q/E</b>, <b>Shift</b> turbo, <b>R</b> volver y arrastra para mirar.`
          : `🌌 <b>Clic izq.:</b> girar Hummun · <b>Clic der.:</b> girar cámara · <b>🚀 Vuelo Libre</b> para usar WASD.`
      );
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
          updateCoordToast(`📍 Punto: <b>${text}</b>`);
          navigator.clipboard?.writeText(text).catch(() => {});
          tempBoxEl?.remove();
        } else {
          const text = `zoneBox: { x: ${left}, y: ${top}, w: ${w}, h: ${h} }`;
          updateCoordToast(`📦 Recuadro copiado: <b>${text}</b>`);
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
  // TEXTURAS PROCEDURALES LIGERAS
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

  function createRockTexture(baseHex, darkHex, lightHex) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 3 === 0 ? lightHex : darkHex;
      ctx.globalAlpha = 0.25 + Math.random() * 0.35;
      ctx.beginPath();
      ctx.arc(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return new THREE.CanvasTexture(c);
  }

  function createStarPlasmaTexture(baseHex, hotHex, darkHex) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 === 0 ? hotHex : darkHex;
      ctx.globalAlpha = 0.14 + Math.random() * 0.2;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 128, 3 + Math.random() * 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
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

  function createPlanetBandTexture(colors) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    colors.forEach(([stop, col]) => grad.addColorStop(stop, col));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
      ctx.fillRect(0, Math.random() * 128, 256, 1.5 + Math.random() * 5);
    }
    return new THREE.CanvasTexture(c);
  }

  function createMoonCraterTexture() {
    return createRockTexture("#b8c0cc", "#4b5563", "#e2e8f0");
  }

  let globeReady = false;
  function initGlobe3DOnce() {
    if (globeReady || !window.THREE) return;
    globeReady = true;

    const container = document.getElementById("map3DContainer");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 900);

    const cameraRig = new THREE.Group();
    camera.position.set(0, 0.35, 4.8);
    cameraRig.add(camera);
    scene.add(cameraRig);

    cameraRef = camera;
    cameraRigRef = cameraRig;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x010206, 1);
    container.appendChild(renderer.domElement);

    // Estrellas en 4 capas
    function addStarLayer(count, color, size, spread, opacity = 0.9) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) {
        pos[i] = (Math.random() - 0.5) * spread;
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity })));
    }
    addStarLayer(4800, 0xf8fafc, 0.18, 420, 0.88);
    addStarLayer(2200, 0x93c5fd, 0.25, 380, 0.82);
    addStarLayer(1500, 0xfde68a, 0.26, 360, 0.72);
    addStarLayer(1000, 0xf0abfc, 0.22, 340, 0.6);

    // Constelaciones sutiles
    const constellationSprites = [];
    function addConstellation(stars) {
      stars.forEach(([x, y, z, sz, col, phase]) => {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: createGlowTexture("rgba(255,255,255,0.95)", col),
            transparent: true,
            opacity: 0.68,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        sp.position.set(x, y, z);
        sp.scale.set(sz, sz, 1);
        sp.userData = { baseSize: sz, phase };
        scene.add(sp);
        constellationSprites.push(sp);
      });
    }
    addConstellation([
      [-28, 22, -135, 2.0, "rgba(255,140,105,0.9)", 0.0],
      [-15, 19, -135, 1.6, "rgba(185,220,255,0.9)", 1.3],
      [-23, 10, -135, 1.45, "rgba(205,230,255,0.9)", 2.1],
      [-21, 9, -135, 1.55, "rgba(220,240,255,0.9)", 3.0],
      [-19, 8, -135, 1.4, "rgba(200,228,255,0.9)", 4.2],
      [-26, -3, -135, 1.5, "rgba(195,225,255,0.9)", 0.8],
      [-14, -4, -135, 2.2, "rgba(150,210,255,0.9)", 2.6]
    ]);
    addConstellation([
      [55, 36, -140, 1.6, "rgba(220,235,255,0.85)", 0.5],
      [62, 30, -140, 1.7, "rgba(255,240,200,0.85)", 1.7],
      [68, 34, -140, 1.75, "rgba(180,220,255,0.85)", 2.9],
      [74, 28, -140, 1.65, "rgba(255,220,180,0.85)", 4.1],
      [81, 32, -140, 1.7, "rgba(200,230,255,0.85)", 5.2]
    ]);

    // Nebulosas orgánicas sin bordes cuadrados
    const nebulaConfigs = [
      { pos: [65, 22, -175], size: 130, pal: ["rgba(147,51,234,0.2)", "rgba(236,72,153,0.14)", "rgba(59,130,246,0.12)"] },
      { pos: [-78, -18, -165], size: 140, pal: ["rgba(6,182,212,0.18)", "rgba(56,189,248,0.14)", "rgba(79,70,229,0.14)"] },
      { pos: [15, -36, -185], size: 120, pal: ["rgba(244,63,94,0.14)", "rgba(168,85,247,0.14)", "rgba(30,58,138,0.12)"] },
      { pos: [-48, 28, 150], size: 130, pal: ["rgba(16,185,129,0.14)", "rgba(14,165,233,0.14)", "rgba(99,102,241,0.12)"] }
    ];
    nebulaConfigs.forEach(n => {
      const neb = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createOrganicNebulaTexture(n.pal),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      neb.position.set(...n.pos);
      neb.scale.set(n.size, n.size * 0.72, 1);
      scene.add(neb);
    });

    // Agujero Negro lejano
    const blackHoleGroup = new THREE.Group();
    blackHoleGroup.position.set(86, 30, -180);
    const diskTex = createAccretionDiskTexture();
    const diskHorizontal = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    diskHorizontal.rotation.x = Math.PI * 0.43;
    blackHoleGroup.add(diskHorizontal);

    const lensRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 6.2, 48),
      new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    blackHoleGroup.add(lensRing);

    blackHoleGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(3.3, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    ));
    scene.add(blackHoleGroup);

    // Sistema binario real (dos soles juntos)
    const binarySystem = new THREE.Group();
    binarySystem.position.set(0, 6, -58);

    const sunA = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 36, 36),
      new THREE.MeshBasicMaterial({ map: createStarPlasmaTexture("#f59e0b", "#fef08a", "#c2410c") })
    );
    sunA.position.set(-4.2, 0, 0);
    const sunAGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(255,248,200,0.95)", "rgba(251,146,60,0.45)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    sunAGlow.scale.set(28, 28, 1);
    sunA.add(sunAGlow);
    binarySystem.add(sunA);

    const sunB = new THREE.Mesh(
      new THREE.SphereGeometry(3.3, 32, 32),
      new THREE.MeshBasicMaterial({ map: createStarPlasmaTexture("#38bdf8", "#f0f9ff", "#1d4ed8") })
    );
    sunB.position.set(5.6, 1.2, 0);
    const sunBGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(240,250,255,0.95)", "rgba(56,189,248,0.42)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    sunBGlow.scale.set(17, 17, 1);
    sunB.add(sunBGlow);
    binarySystem.add(sunB);

    scene.add(binarySystem);

    // Iluminación real sin caída excesiva para que los planetas sí brillen por los soles
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.62));
    const binaryLight = new THREE.PointLight(0xfff1d6, 2.2, 0, 0); // decay=0 para iluminar todo el sistema
    binaryLight.position.copy(binarySystem.position);
    scene.add(binaryLight);

    const fillRimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    fillRimLight.position.set(-20, -10, 30);
    scene.add(fillRimLight);

    // 1/8: HUMMUN
    const loader = new THREE.TextureLoader();
    const texUrl = resolveImageUrl(DATA.worldMapUrl);
    if (texUrl.startsWith("http")) loader.setCrossOrigin("anonymous");
    const tex = loader.load(texUrl);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 48),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, metalness: 0.08 })
    );
    scene.add(globe);

    scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(1.055, 48, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.BackSide, blending: THREE.AdditiveBlending })
    ));

    // Luna
    const moonGroup = new THREE.Group();
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 24, 24),
      new THREE.MeshStandardMaterial({ map: createMoonCraterTexture(), roughness: 0.88 })
    );
    moon.position.set(1.9, 0.35, 0);
    moonGroup.add(moon);
    scene.add(moonGroup);

    // Otros planetas con atmósfera / brillo del sol
    const planets = [];
    function addDistantPlanet({ radius, pos, bands, hasRing, ringColor, atmoColor, orbitSpeed }) {
      const grp = new THREE.Group();
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 32, 32),
        new THREE.MeshStandardMaterial({
          map: createPlanetBandTexture(bands),
          roughness: 0.68,
          metalness: 0.1
        })
      );
      p.position.set(...pos);

      // Halo atmosférico que reacciona visualmente como brillo solar
      if (atmoColor) {
        const atmo = new THREE.Mesh(
          new THREE.SphereGeometry(radius * 1.09, 28, 28),
          new THREE.MeshBasicMaterial({
            color: atmoColor,
            transparent: true,
            opacity: 0.22,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        p.add(atmo);
      }

      if (hasRing) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(radius * 1.32, radius * 2.1, 48),
          new THREE.MeshBasicMaterial({ color: ringColor || 0xddd6fe, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
        );
        ring.rotation.x = Math.PI * 0.42;
        p.add(ring);
      }
      grp.add(p);
      scene.add(grp);
      planets.push({ grp, speed: orbitSpeed });
    }

    addDistantPlanet({ radius: 2.1, pos: [-26, -3, -34], bands: [[0, "#3b0764"], [0.3, "#7e22ce"], [0.6, "#4c1d95"], [1, "#c4b5fd"]], hasRing: true, ringColor: 0xddd6fe, atmoColor: 0xc084fc, orbitSpeed: 0.00008 });
    addDistantPlanet({ radius: 1.25, pos: [26, -6, 26], bands: [[0, "#083344"], [0.4, "#0ea5e9"], [0.75, "#bae6fd"], [1, "#0c4a6e"]], hasRing: false, atmoColor: 0x38bdf8, orbitSpeed: 0.0001 });
    addDistantPlanet({ radius: 1.45, pos: [-34, 8, 30], bands: [[0, "#451a03"], [0.35, "#b45309"], [0.7, "#ea580c"], [1, "#7c2d12"]], hasRing: false, atmoColor: 0xfb923c, orbitSpeed: 0.00007 });
    addDistantPlanet({ radius: 2.3, pos: [38, 4, -38], bands: [[0, "#022c22"], [0.35, "#059669"], [0.65, "#34d399"], [1, "#064e3b"]], hasRing: true, ringColor: 0x99f6e4, atmoColor: 0x34d399, orbitSpeed: 0.00005 });
    addDistantPlanet({ radius: 0.72, pos: [11, 2, -20], bands: [[0, "#334155"], [0.5, "#64748b"], [1, "#1e293b"]], hasRing: false, atmoColor: 0x94a3b8, orbitSpeed: 0.00016 });
    addDistantPlanet({ radius: 1.15, pos: [-20, -9, 44], bands: [[0, "#1c1917"], [0.35, "#991b1b"], [0.65, "#f97316"], [1, "#450a0a"]], hasRing: false, atmoColor: 0xf97316, orbitSpeed: 0.00006 });

    // 8/8: PLANETA DESTRUIDO SÓLIDO
    const shatteredGroup = new THREE.Group();
    shatteredGroup.position.set(-15, 2.2, -16);

    const rockTex = createRockTexture("#4b5563", "#1f2937", "#9ca3af");
    const magmaTex = createStarPlasmaTexture("#ea580c", "#fde047", "#7f1d1d");

    const crustMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.9, side: THREE.DoubleSide });
    const innerMantleMat = new THREE.MeshStandardMaterial({ map: magmaTex, emissive: 0x9a3412, emissiveIntensity: 0.8, roughness: 0.75 });

    shatteredGroup.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 1), innerMantleMat));

    const coreGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture("rgba(255,235,160,0.88)", "rgba(234,88,12,0.45)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    coreGlow.scale.set(3.0, 3.0, 1);
    shatteredGroup.add(coreGlow);

    const plateData = [
      { pos: [0.22, 0.35, 0.14], scale: [1.05, 0.55, 0.95], rot: [0.25, 0.2, 0.35] },
      { pos: [-0.28, -0.32, -0.18], scale: [1.1, 0.6, 0.9], rot: [-0.3, -0.25, -0.2] },
      { pos: [-0.55, 0.26, 0.34], scale: [0.68, 0.48, 0.72], rot: [0.45, -0.5, 0.28] },
      { pos: [0.58, -0.24, -0.3], scale: [0.62, 0.42, 0.64], rot: [-0.4, 0.6, -0.35] }
    ];
    plateData.forEach(pl => {
      const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), crustMat);
      mesh.position.set(...pl.pos);
      mesh.scale.set(...pl.scale);
      mesh.rotation.set(...pl.rot);
      shatteredGroup.add(mesh);
    });

    const debrisGroup = new THREE.Group();
    const shardGeo = new THREE.DodecahedronGeometry(0.14, 0);
    for (let i = 0; i < 22; i++) {
      const shard = new THREE.Mesh(shardGeo, crustMat);
      const ang = (i / 22) * Math.PI * 2 + Math.random() * 0.25;
      const dist = 1.45 + Math.random() * 1.15;
      shard.position.set(Math.cos(ang) * dist, (Math.random() - 0.5) * 1.25, Math.sin(ang) * dist);
      const s = 0.55 + Math.random() * 1.1;
      shard.scale.set(s, s * 0.72, s);
      shard.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      debrisGroup.add(shard);
    }
    shatteredGroup.add(debrisGroup);
    scene.add(shatteredGroup);

    // Cinturón de asteroides
    const beltCount = 220;
    const beltGeo = new THREE.DodecahedronGeometry(0.2, 0);
    const beltMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92 });
    const asteroidBelt = new THREE.InstancedMesh(beltGeo, beltMat, beltCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beltCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 19 + Math.random() * 9.5;
      dummy.position.set(Math.cos(ang) * r, (Math.random() - 0.5) * 2.2, Math.sin(ang) * r - 22);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      const s = 0.45 + Math.random() * 1.4;
      dummy.scale.set(s, s * 0.72, s);
      dummy.updateMatrix();
      asteroidBelt.setMatrixAt(i, dummy.matrix);
    }
    scene.add(asteroidBelt);

    // Cometa Halley realista (partículas con vida de 3s)
    const cometHeadGroup = new THREE.Group();
    const cometCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    const comaInner = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture("rgba(255,255,255,1)", "rgba(186,230,253,0.75)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    comaInner.scale.set(1.9, 1.9, 1);
    const comaOuter = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture("rgba(125,211,252,0.55)", "rgba(56,189,248,0.18)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    comaOuter.scale.set(4.2, 4.2, 1);
    cometHeadGroup.add(cometCore, comaInner, comaOuter);
    scene.add(cometHeadGroup);

    const PARTICLE_LIFE = 3.0;
    const cometParticles = [];
    const particleTex = createGlowTexture("rgba(224,242,254,0.92)", "rgba(56,189,248,0.38)");
    let emitTimer = 0;

    function spawnCometParticle(origin, awayDir) {
      const mat = new THREE.SpriteMaterial({
        map: particleTex,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      sp.position.copy(origin).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.25
      ));
      const baseScale = 0.75 + Math.random() * 0.45;
      sp.scale.set(baseScale, baseScale, 1);
      const vel = awayDir.clone().multiplyScalar(2.6 + Math.random() * 1.4).add(
        new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3)
      );
      scene.add(sp);
      cometParticles.push({ sprite: sp, age: 0, baseScale, vel });
    }

    // Controles
    let leftDrag = false;
    let rightDrag = false;
    let prevX = 0;
    let prevY = 0;
    const keys = {};

    window.addEventListener("keydown", e => {
      keys[e.code] = true;
      if (currentMode === "3d" && e.code === "KeyR") {
        resetCameraToHummun();
      }
    });
    window.addEventListener("keyup", e => { keys[e.code] = false; });

    container.addEventListener("contextmenu", e => e.preventDefault());
    container.addEventListener("mousedown", e => {
      prevX = e.clientX;
      prevY = e.clientY;
      returningToHome = false;
      if (e.button === 2) rightDrag = true;
      else if (e.button === 0) leftDrag = true;
    });
    window.addEventListener("mouseup", () => { leftDrag = false; rightDrag = false; });
    window.addEventListener("mousemove", e => {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;

      if (freeCamMode && (leftDrag || rightDrag)) {
        cameraRig.rotation.y -= dx * 0.004;
        camera.rotation.x = Math.max(-1.2, Math.min(1.2, camera.rotation.x - dy * 0.004));
        return;
      }

      if (leftDrag) {
        globe.rotation.y += dx * 0.005;
        globe.rotation.x = Math.max(-0.82, Math.min(0.82, globe.rotation.x + dy * 0.005));
      } else if (rightDrag) {
        cameraRig.rotation.y -= dx * 0.0045;
        cameraRig.rotation.x = Math.max(-1.1, Math.min(1.1, cameraRig.rotation.x - dy * 0.0045));
      }
    });

    container.addEventListener("wheel", e => {
      e.preventDefault();
      returningToHome = false;
      camera.position.z = Math.max(1.75, Math.min(95, camera.position.z + e.deltaY * 0.015));
    }, { passive: false });

    const clock = new THREE.Clock();
    const forwardVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const homeRigPos = new THREE.Vector3(0, 0, 0);
    const homeCamPos = new THREE.Vector3(0, 0.35, 4.8);

    function animate() {
      requestAnimationFrame(animate);
      if (currentMode === "3d") {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        // Regreso suave a Hummun al salir de Vuelo Libre o presionar R
        if (returningToHome && cameraRef && cameraRigRef) {
          cameraRigRef.position.lerp(homeRigPos, 0.08);
          cameraRef.position.lerp(homeCamPos, 0.08);
          cameraRigRef.rotation.x *= 0.9;
          cameraRigRef.rotation.y *= 0.9;
          cameraRef.rotation.x *= 0.9;
          cameraRef.rotation.y *= 0.9;
          if (
            cameraRigRef.position.distanceTo(homeRigPos) < 0.02 &&
            cameraRef.position.distanceTo(homeCamPos) < 0.02
          ) {
            cameraRigRef.position.copy(homeRigPos);
            cameraRef.position.copy(homeCamPos);
            cameraRigRef.rotation.set(0, 0, 0);
            cameraRef.rotation.set(0, 0, 0);
            returningToHome = false;
          }
        }

        if (freeCamMode) {
          const speed = (keys["ShiftLeft"] || keys["ShiftRight"] ? 28 : 11) * dt;
          camera.getWorldDirection(forwardVec);
          rightVec.crossVectors(forwardVec, camera.up).normalize();

          if (keys["KeyW"]) cameraRig.position.addScaledVector(forwardVec, speed);
          if (keys["KeyS"]) cameraRig.position.addScaledVector(forwardVec, -speed);
          if (keys["KeyA"]) cameraRig.position.addScaledVector(rightVec, -speed);
          if (keys["KeyD"]) cameraRig.position.addScaledVector(rightVec, speed);
          if (keys["KeyE"]) cameraRig.position.y += speed;
          if (keys["KeyQ"]) cameraRig.position.y -= speed;
        }

        if (!leftDrag) globe.rotation.y += 0.00075;
        moonGroup.rotation.y += 0.003;
        binarySystem.rotation.y += 0.0009;
        diskHorizontal.rotation.z += 0.0022;
        lensRing.rotation.z -= 0.0011;
        debrisGroup.rotation.y += 0.0024;
        shatteredGroup.rotation.y += 0.0003;
        asteroidBelt.rotation.y += 0.00018;
        planets.forEach(p => { p.grp.rotation.y += p.speed; });

        const hAng = t * 0.085;
        cometHeadGroup.position.set(
          Math.cos(hAng) * 46,
          10 + Math.sin(hAng * 2) * 6,
          Math.sin(hAng) * 34 - 46
        );
        const awayDir = cometHeadGroup.position.clone().sub(binarySystem.position).normalize();

        emitTimer += dt;
        if (emitTimer >= 0.045) {
          emitTimer = 0;
          spawnCometParticle(cometHeadGroup.position, awayDir);
        }

        for (let i = cometParticles.length - 1; i >= 0; i--) {
          const p = cometParticles[i];
          p.age += dt;
          if (p.age >= PARTICLE_LIFE) {
            scene.remove(p.sprite);
            p.sprite.material.dispose();
            cometParticles.splice(i, 1);
            continue;
          }
          const lifeRatio = p.age / PARTICLE_LIFE;
          p.sprite.position.addScaledVector(p.vel, dt);
          const s = p.baseScale * (1 + lifeRatio * 1.8);
          p.sprite.scale.set(s, s, 1);
          p.sprite.material.opacity = (1 - lifeRatio) * 0.72;
        }

        for (let i = 0; i < constellationSprites.length; i++) {
          const sp = constellationSprites[i];
          const pulse = 0.88 + Math.sin(t * 0.7 + sp.userData.phase) * 0.12;
          sp.scale.set(sp.userData.baseSize * pulse, sp.userData.baseSize * pulse, 1);
          sp.material.opacity = 0.54 + Math.sin(t * 0.6 + sp.userData.phase) * 0.2;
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