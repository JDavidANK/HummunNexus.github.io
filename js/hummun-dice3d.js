window.HummunDice3D = (function () {
  function ensureOverlay() {
    let overlay = document.getElementById("hummunDice3dOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "hummunDice3dOverlay";
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9990;
        pointer-events: none;
        display: none;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at center, rgba(5, 7, 15, 0.35), rgba(5, 7, 15, 0.72));
        backdrop-filter: blur(2px);
      `;
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  function roll(options = {}) {
    const mod = Number(options.mod || 0);
    const dc = options.dc != null ? Number(options.dc) : null;
    const label = options.label || "Tirada 1d20";
    const onSettled = typeof options.onSettled === "function" ? options.onSettled : null;

    const overlay = ensureOverlay();
    const finalRoll = Math.floor(Math.random() * 20) + 1;
    const total = finalRoll + mod;
    const isCrit = finalRoll === 20;
    const isFumble = finalRoll === 1;
    const success = dc != null ? (isCrit || (!isFumble && total >= dc)) : true;

    overlay.style.display = "flex";
    overlay.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:14px; transform-style:preserve-3d;">
        <div id="hummunD20Body" style="
          position:relative;
          width:136px;
          height:136px;
          display:grid;
          place-items:center;
          filter:drop-shadow(0 22px 30px rgba(0,0,0,0.9));
        ">
          <svg viewBox="0 0 120 120" style="width:100%; height:100%;">
            <defs>
              <linearGradient id="diceBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#3b1678"/>
                <stop offset="55%" stop-color="#1b1f44"/>
                <stop offset="100%" stop-color="#0b1024"/>
              </linearGradient>
            </defs>
            <polygon points="60,5 112,34 112,86 60,115 8,86 8,34" fill="url(#diceBodyGrad)" stroke="#fde047" stroke-width="2.6"/>
            <polygon points="60,5 98,42 22,42" fill="rgba(255,255,255,0.12)" stroke="#fde047" stroke-width="1.4"/>
            <polygon points="60,115 98,78 22,78" fill="rgba(0,0,0,0.32)" stroke="#fde047" stroke-width="1.4"/>
            <polygon points="22,42 98,42 60,80" fill="rgba(56,189,248,0.18)" stroke="#fde047" stroke-width="1.6"/>
            <line x1="60" y1="5" x2="60" y2="42" stroke="#fde047" stroke-width="1.2"/>
            <line x1="8" y1="34" x2="22" y2="42" stroke="#fde047" stroke-width="1.2"/>
            <line x1="112" y1="34" x2="98" y2="42" stroke="#fde047" stroke-width="1.2"/>
            <line x1="8" y1="86" x2="22" y2="78" stroke="#fde047" stroke-width="1.2"/>
            <line x1="112" y1="86" x2="98" y2="78" stroke="#fde047" stroke-width="1.2"/>
          </svg>
          <span id="hummunD20Number" style="
            position:absolute;
            font-family:Georgia,serif;
            font-size:2.1rem;
            font-weight:900;
            color:#ffffff;
            text-shadow:0 3px 10px #000, 0 0 14px rgba(253,224,71,0.55);
          ">?</span>
        </div>

        <div id="hummunD20Shadow" style="
          width:96px;
          height:18px;
          border-radius:50%;
          background:radial-gradient(ellipse, rgba(0,0,0,0.85) 0%, transparent 75%);
        "></div>

        <div id="hummunD20Banner" style="
          opacity:0;
          transform:translateY(8px);
          transition:all 0.25s ease;
          background:#0b0f23;
          border:1.5px solid ${isCrit ? "#22c55e" : isFumble ? "#ef4444" : "#38bdf8"};
          color:#f8fafc;
          padding:8px 16px;
          border-radius:10px;
          font-family:Consolas,monospace;
          font-size:0.85rem;
          box-shadow:0 12px 28px rgba(0,0,0,0.85);
          text-align:center;
        "></div>
      </div>
    `;

    const bodyEl = document.getElementById("hummunD20Body");
    const numEl = document.getElementById("hummunD20Number");
    const shadowEl = document.getElementById("hummunD20Shadow");
    const bannerEl = document.getElementById("hummunD20Banner");

    // Simulación física de caída, rebotes y frenado hasta detenerse (1150 ms)
    const duration = 1150;
    const startTime = performance.now();

    function stepPhysics(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);

      // Caída con rebotes amortiguados
      let yOffset = 0;
      if (t < 0.42) {
        const k = t / 0.42;
        yOffset = -340 * (1 - k * k);
      } else if (t < 0.68) {
        const k = (t - 0.42) / 0.26;
        yOffset = -85 * Math.sin(k * Math.PI);
      } else if (t < 0.86) {
        const k = (t - 0.68) / 0.18;
        yOffset = -28 * Math.sin(k * Math.PI);
      } else {
        const k = (t - 0.86) / 0.14;
        yOffset = -7 * Math.sin(k * Math.PI);
      }

      // Rotación 3D que se frena progresivamente hasta 0
      const spinSpeed = (1 - t) * (1 - t);
      const rotZ = Math.sin(t * Math.PI * 5) * 42 * spinSpeed;
      const rotY = (1 - t) * 540;
      const rotX = (1 - t) * 280;

      bodyEl.style.transform = `translateY(${yOffset.toFixed(1)}px) perspective(700px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`;

      const shadowScale = Math.max(0.35, 1 + yOffset / 450);
      shadowEl.style.transform = `scale(${shadowScale.toFixed(2)})`;

      // Mientras el dado sigue en movimiento, muestra caras cambiantes sin revelar el resultado final
      if (t < 0.96) {
        numEl.textContent = String(((Math.floor(elapsed / 65)) % 20) + 1);
        requestAnimationFrame(stepPhysics);
      } else {
        // Dado detenido: mostrar resultado definitivo
        bodyEl.style.transform = `translateY(0px) perspective(700px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)`;
        numEl.textContent = String(finalRoll);
        numEl.style.color = isCrit ? "#86efac" : isFumble ? "#fca5a5" : "#fde047";

        const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
        const statusText = dc != null
          ? (success ? `¡ÉXITO vs CD ${dc}!` : `FALLO vs CD ${dc}`)
          : `Total: ${total}`;

        bannerEl.innerHTML = `
          <div style="font-weight:800; color:#c4b5fd;">${label}</div>
          <div style="margin-top:2px;">
            Dado: <b>${finalRoll}</b> ${modStr} = <b style="color:#38bdf8;">${total}</b> &bull; <b>${statusText}</b>
          </div>
        `;
        bannerEl.style.opacity = "1";
        bannerEl.style.transform = "translateY(0px)";

        if (onSettled) {
          onSettled({ d20: finalRoll, mod, total, dc, isCrit, isFumble, success });
        }

        // Ocultar el overlay tras mostrar el resultado ya detenido
        setTimeout(() => {
          overlay.style.display = "none";
          overlay.innerHTML = "";
        }, 1650);
      }
    }

    requestAnimationFrame(stepPhysics);
  }

  return { roll };
})();