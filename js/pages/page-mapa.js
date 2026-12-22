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

  // Cámara 3D, órbita estable y enfoque de planetas
  let cameraRef = null;
  let cameraRigRef = null;
  let returningToHome = false;
  let focusedTarget = null;
  let focusOffset = new THREE.Vector3(0, 4, 14);
  const HOME_RIG_POS = new THREE.Vector3(0, 0, 0);
  const HOME_CAM_POS = new THREE.Vector3(0, 26, 78);

  // Ángulos orbitales estables (evitan que la pantalla se tuerza al usar clic derecho)
  let orbitYaw = 0;
  let orbitPitch = 0;
  let orbitHeightOffset = 0;

  // Vuelo libre estilo motor de juegos (YXZ + inercia)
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
    const pad = 18;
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
    orbitYaw = 0;
    orbitPitch = 0;
    orbitHeightOffset = 0;
    freeVelocity.set(0, 0, 0);
    returningToHome = true;
  }

  window.toggleFreeCamMode = function () {
    freeCamMode = !freeCamMode;
    document.getElementById("btnFreeCam")?.classList.toggle("active", freeCamMode);

    if (!freeCamMode) {
      resetCameraToSystem();
      updateCoordToast(`Regresando a la vista general · Clic en un planeta · <b>Shift+Rueda / Q-E</b> subir/bajar · <b>R</b> centrar.`);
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
      updateCoordToast(`<b>Planetario:</b> clic der. rotar · <b>Shift+Rueda / Q-E</b> subir/bajar · clic en planeta para centrar · <b>R</b> reiniciar.`);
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
  // SHADERS GLSL — FONDO ESPACIAL, NEBULOSAS SIN BANDING, PLANETAS Y AGUJERO NEGRO
  // =========================================================================
  const GLSL_NOISE = `
    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }
    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }
    float fbm(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = p * 2.04 + vec3(13.1, 7.7, 5.3);
        a *= 0.5;
      }
      return v;
    }
  `;

  function createDeepSpaceSkybox() {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vDir;
        ${GLSL_NOISE}
        void main() {
          vec3 d = normalize(vDir);
          vec3 base = mix(vec3(0.006, 0.008, 0.022), vec3(0.015, 0.008, 0.032), smoothstep(-0.8, 0.8, d.y));
          float galactic = exp(-abs(d.y * 0.72 + d.x * 0.42 - 0.08) * 5.2);
          float q = fbm(d * 3.1 + vec3(0.0, uTime * 0.003, 0.0));
          float r = fbm(d * 5.2 + q * 2.1);
          float dust = smoothstep(0.42, 0.78, fbm(d * 7.5 + q));

          vec3 nebViolet = vec3(0.28, 0.11, 0.46);
          vec3 nebCyan   = vec3(0.05, 0.28, 0.48);
          vec3 nebRose   = vec3(0.36, 0.09, 0.28);

          vec3 neb = mix(nebCyan, nebViolet, smoothstep(0.25, 0.75, q));
          neb = mix(neb, nebRose, smoothstep(0.45, 0.88, r) * 0.55);

          float nebMask = galactic * smoothstep(0.22, 0.82, r) * (1.0 - dust * 0.45);
          vec3 col = base + neb * nebMask * 0.65;
          float dither = (hash(d * 913.7) - 0.5) * 0.008;
          col = max(col + dither, 0.0);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    return new THREE.Mesh(new THREE.SphereGeometry(480, 48, 32), mat);
  }

  function createFirosShaderMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vPos;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vPos = normalize(position);
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vPos;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        ${GLSL_NOISE}
        void main() {
          vec3 p = vPos * 4.8 + vec3(uTime * 0.06, uTime * 0.03, -uTime * 0.05);
          float q = fbm(p);
          float r = fbm(p + 2.4 * q + vec3(uTime * 0.04));
          float heat = clamp(r * 1.35 - 0.15, 0.0, 1.0);

          vec3 darkRed = vec3(0.22, 0.02, 0.01);
          vec3 midRed  = vec3(0.76, 0.12, 0.02);
          vec3 orange  = vec3(1.0, 0.42, 0.04);
          vec3 hotGold = vec3(1.0, 0.88, 0.45);

          vec3 col = mix(darkRed, midRed, smoothstep(0.0, 0.42, heat));
          col = mix(col, orange, smoothstep(0.38, 0.72, heat));
          col = mix(col, hotGold, smoothstep(0.72, 1.0, heat));

          float viewDot = max(dot(vNormal, normalize(vViewPos)), 0.0);
          float limb = pow(viewDot, 0.55);
          vec3 rimGlow = vec3(1.0, 0.32, 0.05) * pow(1.0 - viewDot, 3.0) * 0.9;
          gl_FragColor = vec4(col * (0.45 + 0.85 * limb) + rimGlow, 1.0);
        }
      `
    });
  }

  function createProceduralPlanetShader({ type, colors }) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColA: { value: new THREE.Color(colors[0]) },
        uColB: { value: new THREE.Color(colors[1]) },
        uColC: { value: new THREE.Color(colors[2]) },
        uColD: { value: new THREE.Color(colors[3]) },
        uType: { value: type }
      },
      vertexShader: `
        varying vec3 vObjPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vObjPos = normalize(position);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColA, uColB, uColC, uColD;
        uniform float uType;
        varying vec3 vObjPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        ${GLSL_NOISE}
        void main() {
          vec3 n = vObjPos;
          vec3 baseCol = uColB;
          vec3 emissive = vec3(0.0);

          if (uType < 0.5) {
            float f = fbm(n * 4.5);
            float detail = fbm(n * 14.0);
            float crater = smoothstep(0.55, 0.35, fbm(n * 8.5));
            baseCol = mix(uColA, uColB, smoothstep(0.25, 0.72, f));
            baseCol = mix(baseCol, uColC, smoothstep(0.62, 0.9, detail));
            baseCol = mix(baseCol, uColD, crater * 0.48);
          } else if (uType < 1.5) {
            float f = fbm(n * 4.2);
            float ridge = 1.0 - abs(fbm(n * 6.5 + vec3(0.0, uTime * 0.015, 0.0)) * 2.0 - 1.0);
            float lava = smoothstep(0.76, 0.94, ridge);
            baseCol = mix(uColA, uColB, smoothstep(0.2, 0.8, f));
            vec3 lavaCol = mix(uColC, uColD, smoothstep(0.84, 0.98, ridge));
            emissive = lavaCol * lava * (1.25 + 0.15 * sin(uTime * 1.8 + f * 6.0));
          } else if (uType < 2.5) {
            float warp = fbm(n * 3.8 + vec3(uTime * 0.01, 0.0, 0.0));
            float bands = sin(n.y * 22.0 + warp * 4.5) * 0.5 + 0.5;
            float bands2 = fbm(vec3(n.x * 2.5, n.y * 10.0, n.z * 2.5) + warp);
            baseCol = mix(uColA, uColB, bands);
            baseCol = mix(baseCol, uColC, smoothstep(0.35, 0.85, bands2));
            baseCol = mix(baseCol, uColD, smoothstep(0.78, 0.98, bands) * 0.45);
          } else if (uType < 3.5) {
            float land = fbm(n * 3.6);
            float clouds = fbm(n * 5.2 + vec3(uTime * 0.025, 0.0, -uTime * 0.02));
            baseCol = mix(uColA, uColB, smoothstep(0.25, 0.52, land));
            baseCol = mix(baseCol, uColC, smoothstep(0.56, 0.68, land));
            baseCol = mix(baseCol, uColD, smoothstep(0.52, 0.78, clouds) * 0.88);
          } else if (uType < 4.5) {
            float f = fbm(n * 4.4);
            float mist = fbm(n * 6.0 + vec3(0.0, uTime * 0.02, 0.0));
            baseCol = mix(uColA, uColB, smoothstep(0.2, 0.7, f));
            baseCol = mix(baseCol, uColC, smoothstep(0.52, 0.85, mist) * 0.85);
            baseCol = mix(baseCol, uColD, smoothstep(0.75, 0.95, f) * 0.65);
          } else {
            float f = fbm(n * 5.0);
            baseCol = mix(uColA, uColB, smoothstep(0.2, 0.75, f));
            baseCol = mix(baseCol, uColC, smoothstep(0.55, 0.9, f));
          }

          vec3 toSun = normalize(-vWorldPos);
          vec3 WN = normalize(vWorldNormal);
          float diff = max(dot(WN, toSun), 0.0);
          float rim = 1.0 - max(dot(WN, normalize(cameraPosition - vWorldPos)), 0.0);
          float rimLight = pow(rim, 3.0) * (0.28 + 0.55 * diff);

          vec3 lit = baseCol * (0.24 + 1.08 * diff) + emissive + uColC * rimLight * 0.35;
          gl_FragColor = vec4(lit, 1.0);
        }
      `
    });
  }

  function createBlackHoleDiskShader() {
    return new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        ${GLSL_NOISE}
        void main() {
          float r = length(vUv);
          float angle = atan(vUv.y, vUv.x);
          float swirl = fbm(vec3(cos(angle * 3.0 - uTime * 0.65) * r * 4.0, sin(angle * 3.0 - uTime * 0.65) * r * 4.0, uTime * 0.2));
          float ring = smoothstep(0.20, 0.32, r) * (1.0 - smoothstep(0.46, 0.98, r));
          float innerHot = exp(-pow((r - 0.30) * 14.0, 2.0));

          vec3 cHot = vec3(1.0, 0.92, 0.72);
          vec3 cMid = vec3(0.98, 0.52, 0.14);
          vec3 cOut = vec3(0.58, 0.22, 0.85);

          vec3 col = mix(cOut, cMid, smoothstep(0.75, 0.32, r));
          col = mix(col, cHot, innerHot * 0.85);
          float alpha = ring * (0.45 + 0.65 * swirl) + innerHot * 0.65;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        }
      `
    });
  }

  function createGlowTexture(innerColor, midColor, outerColor = "rgba(0,0,0,0)") {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.28, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function createRoundStarTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,0.85)");
    g.addColorStop(0.55, "rgba(255,255,255,0.18)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function createSaturnRingTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 32;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0.0, "rgba(214,195,156,0)");
    grad.addColorStop(0.10, "rgba(180,152,112,0.52)");
    grad.addColorStop(0.24, "rgba(254,243,199,0.92)");
    grad.addColorStop(0.38, "rgba(210,185,140,0.72)");
    grad.addColorStop(0.50, "rgba(15,12,8,0.12)");
    grad.addColorStop(0.58, "rgba(242,226,188,0.88)");
    grad.addColorStop(0.76, "rgba(205,180,136,0.62)");
    grad.addColorStop(0.92, "rgba(165,140,100,0.28)");
    grad.addColorStop(1.0, "rgba(214,195,156,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 32);
    return new THREE.CanvasTexture(c);
  }

  function createFresnelAtmosphere(radius, hexColor, intensity = 0.9) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(hexColor) },
        intensity: { value: intensity }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          float rim = 1.0 - max(dot(vNormal, normalize(vViewPosition)), 0.0);
          float glow = pow(rim, 2.8) * intensity;
          gl_FragColor = vec4(glowColor, glow);
        }
      `,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.06, 48, 36), mat);
  }

  function createWormholeVortexTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 122);
    g.addColorStop(0, "rgba(4, 6, 12, 1)");
    g.addColorStop(0.34, "rgba(251,146,60,0.98)");
    g.addColorStop(0.52, "rgba(254,240,138,0.95)");
    g.addColorStop(0.75, "rgba(234,88,12,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "rgba(255, 225, 130, 0.9)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const r1 = 44;
      const r2 = 68 + (i % 3) * 14;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      ctx.lineTo(128 + Math.cos(a + 0.08) * r2, 128 + Math.sin(a + 0.08) * r2);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function createLabelSprite(text, color = "#f8fafc", scaleX = 5.4) {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.font = "600 54px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 9;
    ctx.strokeStyle = "rgba(4, 6, 12, 0.94)";
    ctx.strokeText(text, 320, 64);
    ctx.fillStyle = color;
    ctx.fillText(text, 320, 64);
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    sp.scale.set(scaleX, scaleX * (128 / 640), 1);
    return sp;
  }

  function createOrbitRing(radius) {
    const pts = [];
    const segs = 160;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xd6bc8c, transparent: true, opacity: 0.14 })
    );
  }

  function createWormhole(name, meta) {
    const grp = new THREE.Group();
    const vortex = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 4.6),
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
      new THREE.SphereGeometry(0.72, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x03050a })
    );
    core.userData = { info: meta, focusRadius: 2.2 };
    grp.add(core);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.065, 16, 64),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })
    );
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.038, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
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
    halo.scale.set(5.8, 5.8, 1);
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
    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 1200);

    const cameraRig = new THREE.Group();
    cameraRig.rotation.order = "YXZ";
    camera.position.copy(HOME_CAM_POS);
    camera.lookAt(0, 0, 0);
    cameraRig.add(camera);
    scene.add(cameraRig);

    cameraRef = camera;
    cameraRigRef = cameraRig;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x010206, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const clickableMeshes = [];
    const shaderMaterials = [];

    const skybox = createDeepSpaceSkybox();
    shaderMaterials.push(skybox.material);
    scene.add(skybox);

    const roundStarTex = createRoundStarTexture();
    function addStarLayer(count, color, size, spread, opacity = 0.9) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) {
        pos[i] = (Math.random() - 0.5) * spread;
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
        color,
        size,
        map: roundStarTex,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })));
    }
    addStarLayer(4500, 0xf8fafc, 0.9, 640, 0.88);
    addStarLayer(2200, 0x93c5fd, 1.15, 600, 0.82);
    addStarLayer(1400, 0xfde68a, 1.25, 580, 0.78);
    addStarLayer(700, 0xfca5a5, 1.1, 560, 0.68);

    // =========================================================================
    // CONSTELACIONES AL FONDO CON CAMINO DE LUZ Y COLA QUE SE APAGA
    // =========================================================================
    const animatedConstellations = [];

    function addAnimatedConstellation(stars, colorHex, speed, phaseOffset, drawStars = true) {
      const starPts = stars.map(([x, y, z]) => new THREE.Vector3(x, y, z));

      if (drawStars) {
        stars.forEach(([x, y, z, sz, customCol]) => {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: roundStarTex,
              color: customCol || colorHex,
              transparent: true,
              opacity: 0.95,
              blending: THREE.AdditiveBlending,
              depthWrite: false
            })
          );
          sp.position.set(x, y, z);
          sp.scale.set(sz, sz, 1);
          scene.add(sp);
        });
      }

      const baseGeo = new THREE.BufferGeometry().setFromPoints(starPts);
      const baseLine = new THREE.Line(
        baseGeo,
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.1, depthWrite: false })
      );
      scene.add(baseLine);

      const sampleCount = 72;
      const curve = new THREE.CatmullRomCurve3(starPts, false, "catmullrom", 0.15);
      const trailPoints = curve.getPoints(sampleCount);
      const trailPositions = new Float32Array((sampleCount + 1) * 3);
      const trailColors = new Float32Array((sampleCount + 1) * 3);

      for (let i = 0; i <= sampleCount; i++) {
        trailPositions[i * 3] = trailPoints[i].x;
        trailPositions[i * 3 + 1] = trailPoints[i].y;
        trailPositions[i * 3 + 2] = trailPoints[i].z;
      }

      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
      trailGeo.setAttribute("color", new THREE.BufferAttribute(trailColors, 3));

      const trailLine = new THREE.Line(
        trailGeo,
        new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      scene.add(trailLine);

      animatedConstellations.push({
        color: new THREE.Color(colorHex),
        trailGeo,
        sampleCount,
        speed,
        phaseOffset
      });
    }

    // ORIÓN COMPLETA (cuerpo, cabeza, cinturón, espada, brazo/garrote y arco/escudo)
    // 1. Torso y piernas (Betelgeuse -> Bellatrix -> Mintaka -> Alnilam -> Alnitak -> Saiph -> Rigel -> Mintaka)
    addAnimatedConstellation([
      [-62, 48, -280, 4.6, 0xff9b71], // Betelgeuse (roja)
      [-48, 56, -280, 3.0, 0xe0f2fe], // Meissa (cabeza)
      [-38, 42, -280, 3.8, 0xbae6fd], // Bellatrix
      [-40, 16, -280, 3.4, 0x93c5fd], // Mintaka (cinturón)
      [-44, 19, -280, 3.6, 0xbae6fd], // Alnilam (cinturón)
      [-48, 22, -280, 3.5, 0x93c5fd], // Alnitak (cinturón)
      [-56, -6, -280, 3.7, 0xbae6fd], // Saiph
      [-32, -8, -280, 4.8, 0x7dd3fc]  // Rigel (azul brillante)
    ], 0x93c5fd, 0.22, 0.0, true);

    // 2. Cinturón -> Betelgeuse + brazo levantado (garrote/espada)
    addAnimatedConstellation([
      [-48, 22, -280, 0],
      [-62, 48, -280, 0],
      [-68, 66, -280, 2.8],
      [-64, 78, -280, 3.0],
      [-58, 84, -280, 2.6]
    ], 0xfdba74, 0.2, 0.25, true);

    // 3. Espada de Orión (cuelga debajo del cinturón)
    addAnimatedConstellation([
      [-44, 19, -280, 0],
      [-44, 10, -280, 2.6],
      [-43, 4, -280, 3.4, 0xf0abfc], // Nebulosa de Orión (M42)
      [-42, -2, -280, 2.4]
    ], 0xd8b4fe, 0.26, 0.5, true);

    // 4. Arco / Escudo de Orión (a la derecha de Bellatrix)
    addAnimatedConstellation([
      [-20, 56, -280, 2.6],
      [-18, 46, -280, 2.8],
      [-20, 36, -280, 2.9],
      [-24, 26, -280, 2.7],
      [-30, 18, -280, 2.5]
    ], 0xbae6fd, 0.19, 0.72, true);

    // CASIOPEA (la "W")
    addAnimatedConstellation([
      [110, 74, -300, 3.5],
      [126, 58, -300, 3.8],
      [142, 68, -300, 4.0],
      [158, 52, -300, 3.5],
      [174, 64, -300, 3.6]
    ], 0xfde68a, 0.18, 0.35, true);

    // OSA MAYOR (atrás)
    addAnimatedConstellation([
      [-120, 72, 260, 3.8],
      [-98, 76, 260, 3.6],
      [-78, 66, 260, 3.5],
      [-62, 56, 260, 4.0],
      [-58, 36, 260, 3.6],
      [-34, 34, 260, 3.6],
      [-32, 54, 260, 4.2]
    ], 0xc4b5fd, 0.16, 0.65, true);

    // CRUZ DEL SUR
    addAnimatedConstellation([
      [-115, -52, -250, 3.8],
      [-115, -80, -250, 3.5],
      [-130, -64, -250, 3.2],
      [-100, -64, -250, 3.6]
    ], 0x7dd3fc, 0.24, 0.85, true);

    // SCORPIUS (derecha/atrás)
    addAnimatedConstellation([
      [165, -28, 175, 3.2],
      [152, -38, 175, 4.4, 0xff785a], // Antares
      [160, -54, 175, 3.0],
      [168, -68, 175, 3.1],
      [162, -82, 175, 3.2],
      [148, -80, 175, 3.0],
      [144, -68, 175, 3.3]
    ], 0xfca5a5, 0.17, 0.42, true);

    // LEO (izquierda/arriba)
    addAnimatedConstellation([
      [-210, 44, -40, 4.2, 0x93c5fd], // Regulus
      [-202, 58, -40, 3.0],
      [-190, 68, -40, 3.2],
      [-178, 62, -40, 3.0],
      [-168, 48, -40, 3.4],
      [-146, 52, -40, 3.6], // Denebola
      [-158, 36, -40, 3.2]
    ], 0xfef08a, 0.15, 0.18, true);

    // CYGNUS (El Cisne — Cruz del Norte)
    addAnimatedConstellation([
      [210, 82, 20, 4.2, 0xe0f2fe], // Deneb
      [210, 62, 20, 3.5],
      [210, 38, 20, 3.4],
      [182, 62, 20, 3.2],
      [238, 62, 20, 3.2]
    ], 0x67e8f9, 0.21, 0.58, true);

    // LYRA (con Vega)
    addAnimatedConstellation([
      [85, 118, -190, 4.6, 0xbae6fd], // Vega
      [78, 106, -190, 2.8],
      [88, 100, -190, 2.9],
      [96, 108, -190, 2.8],
      [86, 112, -190, 2.7]
    ], 0xddd6fe, 0.25, 0.9, true);

    // =========================================================================
    // AGUJERO NEGRO HD (Shader GLSL, sin bandas)
    // =========================================================================
    const blackHoleGroup = new THREE.Group();
    blackHoleGroup.position.set(130, 46, -240);

    const bhDiskMat = createBlackHoleDiskShader();
    shaderMaterials.push(bhDiskMat);

    const diskHorizontal = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), bhDiskMat);
    diskHorizontal.rotation.x = Math.PI * 0.43;

    const lensRing = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), bhDiskMat);
    lensRing.rotation.y = 0.08;

    const bhCore = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 36, 36),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    blackHoleGroup.add(diskHorizontal, lensRing, bhCore);
    scene.add(blackHoleGroup);

    // =========================================================================
    // FIROS — Gigante Roja viva
    // =========================================================================
    const firosMeta = {
      name: "Firos",
      type: "Estrella • Gigante Roja",
      orbitInfo: "Centro gravitacional del Sistema Solar",
      description: "Estrella madre que da nombre al noveno mes (Novaiem). Su calor e irradiación alcanzan a todos los mundos hasta el cinturón de Tantil."
    };
    const firosMat = createFirosShaderMaterial();
    shaderMaterials.push(firosMat);

    const firos = new THREE.Mesh(new THREE.SphereGeometry(10, 64, 48), firosMat);
    firos.userData = { info: firosMeta, focusRadius: 10 };
    clickableMeshes.push(firos);

    const firosGlow1 = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(255,200,90,0.9)", "rgba(234,88,12,0.48)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    firosGlow1.scale.set(32, 32, 1);
    const firosGlow2 = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(251,146,60,0.5)", "rgba(185,28,28,0.2)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    firosGlow2.scale.set(50, 50, 1);
    firos.add(firosGlow1, firosGlow2);

    const firosLbl = createLabelSprite("Firos", "#fca5a5", 9.5);
    firosLbl.position.set(0, 14.0, 0);
    scene.add(firos, firosLbl);

    scene.add(new THREE.AmbientLight(0xfde68a, 0.52));
    const firosLight = new THREE.PointLight(0xffedd5, 2.6, 0, 0);
    scene.add(firosLight);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    rimLight.position.set(40, 20, 35);
    scene.add(rimLight);

    // =========================================================================
    // PLANETAS CON SHADERS PROCEDURALES
    // =========================================================================
    const orbitingBodies = [];

    function createOrbitingPlanet({ name, radius, orbitRadius, angle0, speed, material, atmoColor, hasRing, labelColor, meta }) {
      scene.add(createOrbitRing(orbitRadius));

      const grp = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), material);
      mesh.userData = { info: meta, focusRadius: radius };
      clickableMeshes.push(mesh);
      grp.add(mesh);

      if (atmoColor) {
        grp.add(createFresnelAtmosphere(radius, atmoColor, 0.92));
      }

      if (hasRing) {
        const ringGeo = new THREE.RingGeometry(radius * 1.38, radius * 2.28, 96);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          uv.setXY(i, (v3.length() - radius * 1.38) / (radius * 0.9), 0.5);
        }
        const ring = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            map: createSaturnRingTexture(),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
            depthWrite: false
          })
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

    const heliosMat = createProceduralPlanetShader({ type: 0, colors: ["#6f6556", "#b8aa91", "#e2d7c1", "#3b352c"] });
    shaderMaterials.push(heliosMat);
    createOrbitingPlanet({
      name: "Helios", radius: 0.9, orbitRadius: 18, angle0: 0.4, speed: 0.0022,
      material: heliosMat, atmoColor: 0xd6cfc2,
      meta: { name: "Helios", type: "Planeta rocoso", orbitInfo: "Órbita interior • 18 UA", description: "El mundo más cercano a Firos. Superficie ocre y erosionada por la radiación solar." }
    });

    const menfirumMat = createProceduralPlanetShader({ type: 1, colors: ["#2b0905", "#6e1c0c", "#f97316", "#fef08a"] });
    shaderMaterials.push(menfirumMat);
    createOrbitingPlanet({
      name: "Menfirum", radius: 1.05, orbitRadius: 26, angle0: 1.35, speed: 0.0017,
      material: menfirumMat, atmoColor: 0xf97316,
      meta: { name: "Menfirum", type: "Planeta volcánico", orbitInfo: "Órbita interior • 26 UA", description: "Mundo árido y rojizo marcado por volcanes activos y grietas incandescentes." }
    });

    const loader = new THREE.TextureLoader();
    const hummunTexUrl = resolveImageUrl(DATA.worldMapUrl);
    if (hummunTexUrl.startsWith("http")) loader.setCrossOrigin("anonymous");
    const hummunTex = loader.load(hummunTexUrl);
    const hummunMat = new THREE.MeshStandardMaterial({
      map: hummunTex,
      bumpMap: hummunTex,
      bumpScale: 0.04,
      roughness: 0.65,
      metalness: 0.1
    });

    const hummunObj = createOrbitingPlanet({
      name: "Hummun", radius: 1.55, orbitRadius: 38, angle0: 0.0, speed: 0.0011,
      material: hummunMat, atmoColor: 0x38bdf8, labelColor: "#bae6fd",
      meta: {
        name: "Hummun", type: "Planeta habitable", orbitInfo: "Órbita media • 38 UA",
        description: "El mundo fracturado de dioses, magia y conquista. Cambia al botón Mapa para explorar sus continentes y regiones.",
        previewImage: DATA.worldMapUrl,
        wikiUrl: "Wiki/articulo.html?id=aeiou"
      }
    });
    const globe = hummunObj.mesh;

    const feyMat = createProceduralPlanetShader({ type: 5, colors: ["#064e3b", "#10b981", "#38bdf8", "#0f766e"] });
    shaderMaterials.push(feyMat);
    const feyOrbit = new THREE.Group();
    const feyMoon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), feyMat);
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

    const yuwelinMat = createProceduralPlanetShader({ type: 2, colors: ["#a68456", "#e6d2a2", "#fff5db", "#7a5b35"] });
    shaderMaterials.push(yuwelinMat);
    createOrbitingPlanet({
      name: "Yuwelin", radius: 2.8, orbitRadius: 56, angle0: -0.55, speed: 0.00075,
      material: yuwelinMat, atmoColor: 0xfef3c7, hasRing: true, labelColor: "#fde68a",
      meta: { name: "Yuwelin", type: "Gigante gaseoso anillado", orbitInfo: "Órbita exterior • 56 UA", description: "Coloso dorado rodeado por anillos amplios de polvo y hielo." }
    });

    const aquaMat = createProceduralPlanetShader({ type: 3, colors: ["#0b3c7c", "#0ea5e9", "#22c55e", "#f8fafc"] });
    shaderMaterials.push(aquaMat);
    createOrbitingPlanet({
      name: "Aqua", radius: 1.45, orbitRadius: 74, angle0: 0.85, speed: 0.00055,
      material: aquaMat, atmoColor: 0x38bdf8, labelColor: "#7dd3fc",
      meta: { name: "Aqua", type: "Mundo oceánico", orbitInfo: "Órbita exterior • 74 UA", description: "Planeta cubierto por un océano global bajo nubes brumosas e intensas corrientes." }
    });

    const tantilMat = createProceduralPlanetShader({ type: 4, colors: ["#05231b", "#0f766e", "#6ee7b7", "#d1fae5"] });
    shaderMaterials.push(tantilMat);
    createOrbitingPlanet({
      name: "Tantil", radius: 1.25, orbitRadius: 90, angle0: -1.15, speed: 0.00042,
      material: tantilMat, atmoColor: 0x10b981, labelColor: "#6ee7b7",
      meta: { name: "Tantil", type: "Planeta exterior helado", orbitInfo: "Órbita lejana • 90 UA", description: "El mundo conocido más lejano al calor de Firos, envuelto en penumbra verde esmeralda." }
    });

    // Agujeros de gusano Haeiouz 1 & 2 + túnel fluctuante con bucle móvil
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

    let wormholeTube = null;
    let wormholeWire = null;
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const tubeWireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, wireframe: true, blending: THREE.AdditiveBlending, depthWrite: false });

    const tunnelPulse = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createGlowTexture("rgba(255,255,255,1)", "rgba(56,189,248,0.8)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    tunnelPulse.scale.set(3.2, 3.2, 1);
    scene.add(tunnelPulse);

    function updateWormholePositions(t) {
      const a1 = 0.65 + t * 0.03;
      const a2 = -0.35 + t * 0.025;
      haeiouz1.group.position.set(Math.cos(a1) * 32, 3.2 + Math.sin(t * 0.8) * 1.4, Math.sin(a1) * 32);
      haeiouz2.group.position.set(Math.cos(a2) * 65, 2.5 + Math.cos(t * 0.7) * 1.8, Math.sin(a2) * 65);

      const start = haeiouz1.group.position;
      const end = haeiouz2.group.position;
      const dir = new THREE.Vector3().subVectors(end, start);
      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3().crossVectors(dir, up).normalize();

      const loopCenterFrac = 0.5 + Math.sin(t * 0.38) * 0.24;
      const loopBase = new THREE.Vector3().lerpVectors(start, end, loopCenterFrac);
      const loopRadius = 7.5 + Math.sin(t * 0.9) * 2.5;

      const p1 = start.clone();
      const p2 = new THREE.Vector3().lerpVectors(start, end, Math.max(0.15, loopCenterFrac - 0.16))
        .addScaledVector(up, 8 + Math.sin(t * 1.2) * 3.5)
        .addScaledVector(side, Math.cos(t * 0.95) * 4.5);

      const loopTop = loopBase.clone()
        .addScaledVector(up, 13 + loopRadius + Math.cos(t * 1.1) * 2.2)
        .addScaledVector(side, Math.sin(t * 0.8) * 5.0);
      const loopBack = loopBase.clone()
        .addScaledVector(dir.clone().normalize(), -loopRadius * 0.95)
        .addScaledVector(up, 11 + Math.sin(t * 1.3) * 2.8)
        .addScaledVector(side, -loopRadius * 0.55);
      const loopBottom = loopBase.clone()
        .addScaledVector(up, 4 + Math.cos(t * 1.0) * 2.0)
        .addScaledVector(side, Math.cos(t * 1.2) * 4.2);

      const pEnd = new THREE.Vector3().lerpVectors(start, end, Math.min(0.85, loopCenterFrac + 0.18))
        .addScaledVector(up, 9 + Math.cos(t * 1.15) * 3.2)
        .addScaledVector(side, Math.sin(t * 0.85) * 4.0);

      const curve = new THREE.CatmullRomCurve3([p1, p2, loopTop, loopBack, loopBottom, pEnd, end.clone()]);
      const pulseRadius = 0.58 + Math.sin(t * 2.6) * 0.2;

      if (wormholeTube) { wormholeTube.geometry.dispose(); scene.remove(wormholeTube); }
      if (wormholeWire) { wormholeWire.geometry.dispose(); scene.remove(wormholeWire); }

      const newGeo = new THREE.TubeGeometry(curve, 96, pulseRadius, 14, false);
      wormholeTube = new THREE.Mesh(newGeo, tubeMat);
      wormholeWire = new THREE.Mesh(newGeo.clone(), tubeWireMat);
      scene.add(wormholeTube, wormholeWire);

      tunnelPulse.position.copy(curve.getPointAt((t * 0.22) % 1));
    }

    // Cometas multicolores (partículas con vida de 3s)
    const PARTICLE_LIFE = 3.0;
    const cometParticles = [];
    const cometDefs = [
      { inner: "rgba(255,255,255,1)", mid: "rgba(56,189,248,0.72)", rx: 108, rz: 84, yb: 18, ya: 8, sp: 0.055, ph: 0.0 },
      { inner: "rgba(236,253,245,1)", mid: "rgba(16,185,129,0.7)", rx: 126, rz: 98, yb: 24, ya: 10, sp: 0.042, ph: 2.1 },
      { inner: "rgba(253,244,255,1)", mid: "rgba(217,70,239,0.68)", rx: 142, rz: 110, yb: -18, ya: 9, sp: 0.036, ph: 4.0 },
      { inner: "rgba(255,251,235,1)", mid: "rgba(251,191,36,0.68)", rx: 116, rz: 92, yb: 28, ya: 7, sp: 0.048, ph: 5.2 }
    ];
    const comets = cometDefs.map(def => {
      const grp = new THREE.Group();
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const texGlow = createGlowTexture(def.inner, def.mid);
      const coma = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      coma.scale.set(4.8, 4.8, 1);
      grp.add(core, coma);
      scene.add(grp);
      return { ...def, group: grp, texGlow, emitTimer: 0 };
    });

    function spawnCometParticle(comet, awayDir) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: comet.texGlow,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      sp.position.copy(comet.group.position).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2
      ));
      const baseScale = 0.95 + Math.random() * 0.45;
      sp.scale.set(baseScale, baseScale, 1);
      const vel = awayDir.clone().multiplyScalar(3.4 + Math.random() * 1.4);
      scene.add(sp);
      cometParticles.push({ sprite: sp, age: 0, baseScale, vel });
    }

    // Raycaster y controles mejorados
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
            updateCoordToast(`Enfocando <b>${hitObj.userData.info.name}</b> · Rueda zoom · <b>Shift+Rueda / Q-E</b> subir/bajar · <b>R</b> reiniciar.`);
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
        // Órbita limpia sin que se voltee la pantalla
        orbitYaw -= dx * 0.0042;
        orbitPitch = Math.max(-1.05, Math.min(1.05, orbitPitch - dy * 0.0042));
        cameraRig.rotation.order = "YXZ";
        cameraRig.rotation.y = orbitYaw;
        cameraRig.rotation.x = orbitPitch;
        cameraRig.rotation.z = 0;
      } else if (leftDrag && !focusedTarget) {
        globe.rotation.y += dx * 0.005;
        globe.rotation.x = Math.max(-0.82, Math.min(0.82, globe.rotation.x + dy * 0.005));
      }
    });

    container.addEventListener("wheel", e => {
      e.preventDefault();
      if (freeCamMode) {
        freeSpeed = Math.max(6, Math.min(85, freeSpeed - e.deltaY * 0.02));
        updateCoordToast(`Velocidad de vuelo: <b>${Math.round(freeSpeed)} u/s</b>`);
        return;
      }
      returningToHome = false;

      // Shift + rueda sube o baja la cámara suavemente fuera del modo libre
      if (e.shiftKey) {
        if (focusedTarget) {
          focusOffset.y = Math.max(-30, Math.min(30, focusOffset.y - e.deltaY * 0.025));
        } else {
          orbitHeightOffset = Math.max(-55, Math.min(65, orbitHeightOffset - e.deltaY * 0.05));
          camera.position.y = Math.max(-45, Math.min(95, HOME_CAM_POS.y + orbitHeightOffset));
          camera.lookAt(0, 0, 0);
        }
        return;
      }

      if (focusedTarget) {
        const factor = e.deltaY > 0 ? 1.12 : 0.89;
        focusOffset.multiplyScalar(factor);
        const dist = focusOffset.length();
        if (dist < 3) focusOffset.setLength(3);
        if (dist > 60) focusOffset.setLength(60);
      } else {
        camera.position.z = Math.max(12, Math.min(220, camera.position.z + e.deltaY * 0.04));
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

        // Q / E también permiten subir o bajar suavemente fuera de vuelo libre
        if (!freeCamMode) {
          const elevSpeed = 28 * dt;
          if (keys["KeyE"]) {
            if (focusedTarget) focusOffset.y = Math.min(30, focusOffset.y + elevSpeed * 0.5);
            else {
              orbitHeightOffset = Math.min(65, orbitHeightOffset + elevSpeed);
              camera.position.y = HOME_CAM_POS.y + orbitHeightOffset;
              camera.lookAt(0, 0, 0);
            }
          }
          if (keys["KeyQ"]) {
            if (focusedTarget) focusOffset.y = Math.max(-30, focusOffset.y - elevSpeed * 0.5);
            else {
              orbitHeightOffset = Math.max(-55, orbitHeightOffset - elevSpeed);
              camera.position.y = HOME_CAM_POS.y + orbitHeightOffset;
              camera.lookAt(0, 0, 0);
            }
          }
        }

        for (let i = 0; i < shaderMaterials.length; i++) {
          shaderMaterials[i].uniforms.uTime.value = t;
        }

        for (let i = 0; i < animatedConstellations.length; i++) {
          const ac = animatedConstellations[i];
          const head = (t * ac.speed + ac.phaseOffset) % 1.35;
          const tailLen = 0.28;
          const colAttr = ac.trailGeo.attributes.color;
          for (let j = 0; j <= ac.sampleCount; j++) {
            const frac = j / ac.sampleCount;
            const dist = head - frac;
            let brightness = 0.0;
            if (dist >= 0 && dist <= tailLen) {
              brightness = Math.pow(1.0 - dist / tailLen, 1.8);
            }
            colAttr.setXYZ(j, ac.color.r * brightness, ac.color.g * brightness, ac.color.b * brightness);
          }
          colAttr.needsUpdate = true;
        }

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

        comets.forEach(c => {
          const ang = t * c.sp + c.ph;
          c.group.position.set(Math.cos(ang) * c.rx, c.yb + Math.sin(ang * 2) * c.ya, Math.sin(ang) * c.rz);
          const awayDir = c.group.position.clone().normalize();
          c.emitTimer += dt;
          if (c.emitTimer >= 0.04) {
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
          const s = p.baseScale * (1 + r * 1.9);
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