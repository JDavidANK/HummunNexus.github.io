window.HummunDice3D = (function () {
  let threePromise = null;
  let activeCleanup = null;

  function loadThreeJS() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;

    threePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
      script.onload = () => resolve(window.THREE);
      script.onerror = () => reject(new Error("No se pudo cargar Three.js"));
      document.head.appendChild(script);
    });
    return threePromise;
  }

  function createFaceMaterial(THREE, number, baseColorHex) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createRadialGradient(128, 138, 15, 128, 138, 140);
    grad.addColorStop(0, baseColorHex);
    grad.addColorStop(1, "#3b0712");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "rgba(255, 220, 180, 0.22)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 12);
    ctx.lineTo(244, 214);
    ctx.lineTo(12, 214);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = number === 20 ? "#fde047" : number === 1 ? "#fca5a5" : "#f8fafc";
    ctx.font = "900 74px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 6;
    ctx.fillText(String(number), 128, 146);

    if (number === 6 || number === 9) {
      ctx.fillRect(104, 186, 48, 6);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.32,
      metalness: 0.18
    });
  }

  function buildD20Mesh(THREE, radius, colorHex) {
    const geom = new THREE.IcosahedronGeometry(radius, 0);
    const pos = geom.attributes.position;
    const faceCount = pos.count / 3;

    const faceNumbers = [
      20, 1, 14, 7, 18, 3, 16, 5, 12, 9,
      19, 2, 15, 6, 17, 4, 13, 8, 11, 10
    ];

    const materials = [];
    const uvArray = new Float32Array(pos.count * 2);
    const faceNormals = [];

    geom.clearGroups();

    for (let f = 0; f < faceCount; f++) {
      const num = faceNumbers[f % 20];
      materials.push(createFaceMaterial(THREE, num, colorHex));
      geom.addGroup(f * 3, 3, f);

      uvArray[f * 6 + 0] = 0.5;
      uvArray[f * 6 + 1] = 0.94;
      uvArray[f * 6 + 2] = 0.06;
      uvArray[f * 6 + 3] = 0.16;
      uvArray[f * 6 + 4] = 0.94;
      uvArray[f * 6 + 5] = 0.16;

      const a = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 0);
      const b = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 1);
      const c = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 2);
      const normal = new THREE.Vector3()
        .subVectors(b, a)
        .cross(new THREE.Vector3().subVectors(c, a))
        .normalize();

      faceNormals.push({ num, normal });
    }

    geom.setAttribute("uv", new THREE.BufferAttribute(uvArray, 2));

    const mesh = new THREE.Mesh(geom, materials);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.faceNormals = faceNormals;
    return mesh;
  }

  function getTopFaceNumber(THREE, mesh) {
    const up = new THREE.Vector3(0, 0, 1);
    let bestDot = -Infinity;
    let bestNum = 1;
    const worldNormal = new THREE.Vector3();

    mesh.userData.faceNormals.forEach(item => {
      worldNormal.copy(item.normal).applyQuaternion(mesh.quaternion);
      const dot = worldNormal.dot(up);
      if (dot > bestDot) {
        bestDot = dot;
        bestNum = item.num;
      }
    });
    return bestNum;
  }

  function snapTopFaceFlat(THREE, mesh, targetNum) {
    const targetItem = mesh.userData.faceNormals.find(f => f.num === targetNum);
    if (!targetItem) return;
    const currentNormal = targetItem.normal.clone().applyQuaternion(mesh.quaternion).normalize();
    const up = new THREE.Vector3(0, 0, 1);
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(currentNormal, up);
    mesh.quaternion.premultiply(alignQuat).normalize();
  }

  function screenToWorld(clientX, clientY, frustumHalfW, frustumHalfH) {
    const nx = (clientX / window.innerWidth) * 2 - 1;
    const ny = -(clientY / window.innerHeight) * 2 + 1;
    return {
      x: nx * frustumHalfW,
      y: ny * frustumHalfH
    };
  }

  async function roll(options = {}) {
    if (activeCleanup) activeCleanup();

    const THREE = await loadThreeJS();
    const diceCount = Number(options.count || 2);
    const mod = Number(options.mod || 0);
    const dc = options.dc != null ? Number(options.dc) : null;
    const label = options.label || "Check de Inteligencia";
    const onSettled = typeof options.onSettled === "function" ? options.onSettled : null;

    const overlay = document.createElement("div");
    overlay.id = "hummunWebGLDiceOverlay";
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9995;
      pointer-events: auto;
      cursor: grab;
      user-select: none;
    `;
    document.body.appendChild(overlay);

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    const frustumHalfH = 14;
    const aspect = width / height;
    const frustumHalfW = frustumHalfH * aspect;

    const camera = new THREE.OrthographicCamera(
      -frustumHalfW, frustumHalfW,
      frustumHalfH, -frustumHalfH,
      0.1, 100
    );
    camera.position.set(0, 0, 30);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.pointerEvents = "none";
    overlay.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));

    const dirLight = new THREE.DirectionalLight(0xfff5e4, 0.95);
    dirLight.position.set(10, 14, 26);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.left = -frustumHalfW - 4;
    dirLight.shadow.camera.right = frustumHalfW + 4;
    dirLight.shadow.camera.top = frustumHalfH + 4;
    dirLight.shadow.camera.bottom = -frustumHalfH - 4;
    scene.add(dirLight);

    const floorGeom = new THREE.PlaneGeometry(frustumHalfW * 3, frustumHalfH * 3);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.36 });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.position.z = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const dieRadius = 1.65;
    const diceColors = ["#8f1111", "#6d1226"];
    const diceBodies = [];

    for (let i = 0; i < diceCount; i++) {
      const mesh = buildD20Mesh(THREE, dieRadius, diceColors[i % diceColors.length]);
      const startX = (i - (diceCount - 1) * 0.5) * 3.2;
      const startY = 1.5;
      const startZ = 4.5;

      mesh.position.set(startX, startY, startZ);
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      scene.add(mesh);

      diceBodies.push({
        mesh,
        pos: new THREE.Vector3(startX, startY, startZ),
        vel: new THREE.Vector3(0, 0, 0),
        angVel: new THREE.Vector3(2.2, 2.5, 1.8)
      });
    }

    const hintTag = document.createElement("div");
    hintTag.style.cssText = `
      position: fixed;
      left: 50%;
      top: 76px;
      transform: translateX(-50%);
      background: rgba(11, 15, 35, 0.92);
      border: 1px solid rgba(167, 139, 250, 0.5);
      color: #e9d5ff;
      padding: 7px 15px;
      border-radius: 999px;
      font-family: system-ui, sans-serif;
      font-size: 0.78rem;
      font-weight: 700;
      box-shadow: 0 8px 24px rgba(0,0,0,0.65);
      pointer-events: none;
      z-index: 9997;
    `;
    hintTag.textContent = "🖱️ Arrastra y suelta con el mouse para lanzar";
    overlay.appendChild(hintTag);

    const banner = document.createElement("div");
    banner.style.cssText = `
      position: fixed;
      left: 50%;
      bottom: 26px;
      transform: translateX(-50%);
      display: none;
      background: rgba(11, 15, 35, 0.96);
      border: 1.5px solid #38bdf8;
      color: #f8fafc;
      padding: 10px 20px;
      border-radius: 12px;
      font-family: Consolas, monospace;
      font-size: 0.86rem;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.9);
      text-align: center;
      pointer-events: none;
      z-index: 9996;
    `;
    overlay.appendChild(banner);

    let animId = null;
    let thrown = false;
    let settled = false;
    let quietFrames = 0;
    let lastTime = performance.now();

    let isDragging = false;
    let lastPointer = null;
    let dragVelWorld = { x: 0, y: 0 };

    function onPointerDown(e) {
      if (settled) {
        cleanup();
        return;
      }
      if (thrown) return;

      isDragging = true;
      overlay.style.cursor = "grabbing";
      lastPointer = { x: e.clientX, y: e.clientY, t: performance.now() };
      dragVelWorld = { x: 0, y: 0 };

      const wPos = screenToWorld(e.clientX, e.clientY, frustumHalfW, frustumHalfH);
      diceBodies.forEach((b, idx) => {
        b.pos.set(wPos.x + (idx - (diceCount - 1) * 0.5) * 1.9, wPos.y, 4.5);
        b.vel.set(0, 0, 0);
        b.angVel.set(3.5, 3.5, 2.2);
      });
    }

    function onPointerMove(e) {
      if (!isDragging || !lastPointer || thrown) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastPointer.t) / 1000);

      const prevWorld = screenToWorld(lastPointer.x, lastPointer.y, frustumHalfW, frustumHalfH);
      const currWorld = screenToWorld(e.clientX, e.clientY, frustumHalfW, frustumHalfH);

      const instVx = (currWorld.x - prevWorld.x) / dt;
      const instVy = (currWorld.y - prevWorld.y) / dt;

      dragVelWorld.x = dragVelWorld.x * 0.5 + instVx * 0.5;
      dragVelWorld.y = dragVelWorld.y * 0.5 + instVy * 0.5;

      diceBodies.forEach((b, idx) => {
        b.pos.x = currWorld.x + (idx - (diceCount - 1) * 0.5) * 1.9;
        b.pos.y = currWorld.y;
        b.angVel.set(
          Math.max(-18, Math.min(18, dragVelWorld.y * 0.5)),
          Math.max(-18, Math.min(18, dragVelWorld.x * 0.5)),
          Math.max(-14, Math.min(14, (dragVelWorld.x - dragVelWorld.y) * 0.35))
        );
      });

      lastPointer = { x: e.clientX, y: e.clientY, t: now };
    }

    function releaseThrow(vxInput, vyInput) {
      if (thrown) return;
      thrown = true;
      isDragging = false;
      overlay.style.cursor = "default";
      hintTag.style.display = "none";

      // Tope máximo controlado para que no salgan disparados a velocidad absurda
      const clampedVx = Math.max(-22, Math.min(22, vxInput * 0.72));
      const clampedVy = Math.max(-22, Math.min(22, vyInput * 0.72));
      const speedMag = Math.hypot(clampedVx, clampedVy);

      diceBodies.forEach((b, idx) => {
        const spread = (idx - (diceCount - 1) * 0.5) * 2.1;
        b.vel.set(
          clampedVx + spread,
          clampedVy - spread * 0.45,
          -2.2 - Math.min(4.0, speedMag * 0.14)
        );
        const spinBoost = Math.max(7, Math.min(15, 7.5 + speedMag * 0.35));
        b.angVel.set(
          (Math.random() > 0.5 ? 1 : -1) * (spinBoost * 0.7 + Math.random() * 4),
          (Math.random() > 0.5 ? 1 : -1) * (spinBoost * 0.7 + Math.random() * 4),
          (Math.random() - 0.5) * spinBoost * 1.1
        );
      });
    }

    function onPointerUp() {
      if (!isDragging || thrown) return;
      releaseThrow(dragVelWorld.x, dragVelWorld.y);
    }

    overlay.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    function cleanup() {
      if (animId) cancelAnimationFrame(animId);
      overlay.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      activeCleanup = null;
    }

    activeCleanup = cleanup;

    const boundX = frustumHalfW - dieRadius * 1.15;
    const boundY = frustumHalfH - dieRadius * 1.15;
    const floorZ = dieRadius * 0.92;
    const gravityZ = -38;

    function animate(now) {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      if (!settled) {
        if (thrown) {
          for (let i = 0; i < diceBodies.length; i++) {
            const b = diceBodies[i];
            b.vel.z += gravityZ * dt;
            b.pos.addScaledVector(b.vel, dt);

            // Rebote sobre la mesa disipando energía en cada toque
            if (b.pos.z <= floorZ) {
              b.pos.z = floorZ;
              const speedXY = Math.hypot(b.vel.x, b.vel.y);

              if (Math.abs(b.vel.z) > 1.8) {
                // Rebote vertical amortiguado
                b.vel.z = Math.abs(b.vel.z) * 0.48;
                // Acoplamiento de rodadura por arista: gira acorde a la velocidad XY sin acumular infinito
                b.angVel.x = b.angVel.x * 0.65 - b.vel.y * 0.35;
                b.angVel.y = b.angVel.y * 0.65 + b.vel.x * 0.35;
                b.angVel.z *= 0.65;
              } else if (speedXY > 3.2) {
                // Pequeño brinco de esquina mientras aún rueda rápido
                b.vel.z = Math.min(2.6, speedXY * 0.22);
                b.angVel.x = b.angVel.x * 0.7 - b.vel.y * 0.3;
                b.angVel.y = b.angVel.y * 0.7 + b.vel.x * 0.3;
              } else {
                b.vel.z = 0;
              }

              // Fricción progresiva en suelo
              b.vel.x *= Math.pow(0.24, dt);
              b.vel.y *= Math.pow(0.24, dt);
              b.angVel.multiplyScalar(Math.pow(0.20, dt));
            } else {
              b.angVel.multiplyScalar(Math.pow(0.78, dt));
            }

            // Rebote en bordes con pérdida de energía
            if (b.pos.x < -boundX) {
              b.pos.x = -boundX;
              b.vel.x = Math.abs(b.vel.x) * 0.74;
              b.angVel.y *= 0.8;
            } else if (b.pos.x > boundX) {
              b.pos.x = boundX;
              b.vel.x = -Math.abs(b.vel.x) * 0.74;
              b.angVel.y *= 0.8;
            }

            if (b.pos.y < -boundY) {
              b.pos.y = -boundY;
              b.vel.y = Math.abs(b.vel.y) * 0.74;
              b.angVel.x *= 0.8;
            } else if (b.pos.y > boundY) {
              b.pos.y = boundY;
              b.vel.y = -Math.abs(b.vel.y) * 0.74;
              b.angVel.x *= 0.8;
            }

            // Tope de seguridad en velocidad angular para evitar giros desbocados
            b.angVel.clampLength(0, 18);
          }

          // Colisión elástica amortiguada entre dados
          for (let i = 0; i < diceBodies.length; i++) {
            for (let j = i + 1; j < diceBodies.length; j++) {
              const a = diceBodies[i];
              const b = diceBodies[j];
              const diff = new THREE.Vector3().subVectors(b.pos, a.pos);
              const dist = diff.length();
              const minDist = dieRadius * 1.92;

              if (dist > 0.0001 && dist < minDist) {
                const normal = diff.clone().divideScalar(dist);
                const overlap = (minDist - dist) * 0.5;
                a.pos.addScaledVector(normal, -overlap);
                b.pos.addScaledVector(normal, overlap);

                const relVel = new THREE.Vector3().subVectors(b.vel, a.vel);
                const velAlongNormal = relVel.dot(normal);
                if (velAlongNormal < 0) {
                  const impulse = -1.65 * velAlongNormal * 0.5;
                  a.vel.addScaledVector(normal, -impulse);
                  b.vel.addScaledVector(normal, impulse);
                  a.vel.z = Math.max(a.vel.z, 1.5);
                  b.vel.z = Math.max(b.vel.z, 1.5);
                  a.angVel.multiplyScalar(0.82);
                  b.angVel.multiplyScalar(0.82);
                }
              }
            }
          }
        }

        let maxMotion = 0;
        for (let i = 0; i < diceBodies.length; i++) {
          const b = diceBodies[i];
          b.mesh.position.copy(b.pos);

          const dq = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(b.angVel.x * dt, b.angVel.y * dt, b.angVel.z * dt)
          );
          b.mesh.quaternion.premultiply(dq).normalize();

          const onFloor = b.pos.z <= floorZ + 0.02 && Math.abs(b.vel.z) < 0.15;
          const speedXY = Math.hypot(b.vel.x, b.vel.y);
          const spinSpeed = b.angVel.length();
          const bodyMotion = onFloor ? (speedXY + spinSpeed * 0.35) : (speedXY + Math.abs(b.vel.z) + spinSpeed * 0.4);
          if (bodyMotion > maxMotion) maxMotion = bodyMotion;
        }

        if (thrown && maxMotion <= 0.32) {
          quietFrames++;
        } else {
          quietFrames = 0;
        }

        if (quietFrames >= 6) {
          settled = true;

          const rolls = diceBodies.map(b => {
            b.vel.set(0, 0, 0);
            b.angVel.set(0, 0, 0);
            const num = getTopFaceNumber(THREE, b.mesh);
            snapTopFaceFlat(THREE, b.mesh, num);
            return num;
          });

          const bestDie = Math.max(...rolls);
          const total = bestDie + mod;
          const isCrit = bestDie === 20;
          const isFumble = bestDie === 1;
          const success = dc != null ? (isCrit || (!isFumble && total >= dc)) : true;
          const modStr = mod >= 0 ? `+${mod}` : `${mod}`;

          banner.style.borderColor = isCrit ? "#22c55e" : isFumble ? "#ef4444" : "#38bdf8";
          banner.innerHTML = `
            <div style="font-weight:800; color:#c4b5fd;">${label}</div>
            <div style="margin-top:3px;">
              Dados: <b>[${rolls.join(", ")}]</b> &rarr; Mejor: <b>${bestDie}</b> ${modStr} = <b style="color:#38bdf8;">${total}</b>
              ${dc != null ? `&bull; <b style="color:${success ? "#34d399" : "#f87171"};">${success ? `¡ÉXITO vs CD ${dc}!` : `FALLO vs CD ${dc}`}</b>` : ""}
            </div>
            <div style="font-size:0.72rem; color:#94a3b8; margin-top:4px;">Haz clic en cualquier lugar de la pantalla para retirar los dados</div>
          `;
          banner.style.display = "block";

          if (onSettled) {
            onSettled({ rolls, d20: bestDie, mod, total, dc, isCrit, isFumble, success });
          }
        }
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    }

    animId = requestAnimationFrame(animate);
  }

  return { roll };
})();