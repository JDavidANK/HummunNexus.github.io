document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;
  const inSubfolder = path.includes("/Wiki/") || path.includes("/Legal/");
  const prefix = inSubfolder ? "../" : "";
  const currentFile = path.split("/").pop() || "index.html";
  const user = window.HummunAuth ? window.HummunAuth.getCurrentUser() : null;
  const buildVer = (window.HUMMUN_CONFIG && window.HUMMUN_CONFIG.buildVersion) || "";
  const verQuery = buildVer ? `?v=${encodeURIComponent(buildVer)}` : "";

  if (!document.getElementById("hummunGlobalAmbientStyle")) {
    const ambientStyle = document.createElement("style");
    ambientStyle.id = "hummunGlobalAmbientStyle";
    ambientStyle.textContent = `
      html, body {
        scrollbar-width: thin;
        scrollbar-color: rgba(167, 139, 250, 0.45) #080b18;
      }
      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      ::-webkit-scrollbar-track {
        background: #080b18;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(167, 139, 250, 0.42);
        border-radius: 999px;
        border: 1px solid rgba(56, 189, 248, 0.25);
      }
      ::-webkit-scrollbar-thumb:hover {
        background: rgba(56, 189, 248, 0.65);
      }

      /* Evitar selección/arrastre fácil de imágenes */
      img {
        -webkit-user-drag: none;
        user-select: none;
      }

      body { position: relative; }
      body::before {
        content: "";
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        opacity: 0.065;
        background-repeat: repeat;
        background-size: 165px 165px;
        transition: background-image 0.8s ease, opacity 0.8s ease;
      }
      body.bg-theme-celestial::before {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%23f59e0b' stroke-width='1.5'%3E%3Ccircle cx='40' cy='40' r='12'/%3E%3Cpath d='M40 18v8M40 54v8M18 40h8M54 40h8M25 25l6 6M49 49l6 6M55 25l-6 6M31 49l-6 6'/%3E%3Cpath d='M120 104 Q120 118 134 118 Q120 118 120 132 Q120 118 106 118 Q120 118 120 104 Z'/%3E%3C/g%3E%3C/svg%3E");
      }
      body.bg-theme-war::before {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%23ef4444' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M25 25l34 34M59 25L25 59M22 50l12 12M62 50L50 62'/%3E%3Cpath d='M120 98l18 7v14c0 12-8 21-18 25-10-4-18-13-18-25v-14l18-7z'/%3E%3C/g%3E%3C/svg%3E");
      }
      body.bg-theme-arcane::before {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%23a78bfa' stroke-width='1.5'%3E%3Ccircle cx='40' cy='40' r='18' stroke-dasharray='5 4'/%3E%3Ccircle cx='40' cy='40' r='8'/%3E%3Cpath d='M124 104a15 15 0 1 0 14 21 12 12 0 1 1-14-21z'/%3E%3C/g%3E%3C/svg%3E");
      }
      body.bg-theme-pirate::before {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%2338bdf8' stroke-width='1.5'%3E%3Ccircle cx='42' cy='42' r='20'/%3E%3Cpolygon points='42,26 47,42 42,58 37,42'/%3E%3Cpath d='M120 96v34M106 116c0 10 28 10 28 0M112 104h16'/%3E%3C/g%3E%3C/svg%3E");
      }
      body.bg-theme-adventure::before {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%2334d399' stroke-width='1.5'%3E%3Cpolygon points='42,18 64,31 64,55 42,68 20,55 20,31'/%3E%3Cpolygon points='42,18 64,55 20,55'/%3E%3Cpolygon points='120,96 142,109 142,133 120,146 98,133 98,109'/%3E%3C/g%3E%3C/svg%3E");
      }
    `;
    document.head.appendChild(ambientStyle);
  }

  const ambientThemes = [
    "bg-theme-celestial",
    "bg-theme-war",
    "bg-theme-arcane",
    "bg-theme-pirate",
    "bg-theme-adventure"
  ];
  let themeIdx = 0;

  function applyTimedTheme(idx) {
    document.body.classList.remove(...ambientThemes);
    document.body.classList.add(ambientThemes[idx % ambientThemes.length]);
  }

  applyTimedTheme(themeIdx);
  setInterval(() => {
    themeIdx = (themeIdx + 1) % ambientThemes.length;
    applyTimedTheme(themeIdx);
  }, 8000);

  const header = document.getElementById("global-header");
  if (header) {
    header.innerHTML = `
      <a href="${prefix}index.html" class="brand">
        <div class="brand-mark">H</div>
        <div class="brand-info">
          <span>Crónicas de Hummun</span>
          <small>Archivo &amp; Nexo de Campañas</small>
        </div>
      </a>

      <nav class="nav-menu">
        <a href="${prefix}index.html" class="nav-item ${!inSubfolder && currentFile === "index.html" ? "active" : ""}">Inicio</a>
        <a href="${prefix}noticias.html" class="nav-item ${currentFile === "noticias.html" ? "active" : ""}">Noticias</a>
        <a href="${prefix}campanas.html" class="nav-item ${currentFile === "campanas.html" ? "active" : ""}">Campañas</a>
        <a href="${prefix}personaje.html" class="nav-item ${currentFile === "personaje.html" ? "active" : ""}">Crear Ficha</a>
        <a href="${prefix}demo-combate-hummun.html" class="nav-item ${currentFile === "demo-combate-hummun.html" ? "active" : ""}">Arena 5e</a>
        <a href="${prefix}Wiki/index.html" class="nav-item ${path.includes("/Wiki/index.html") || path.includes("/Wiki/articulo.html") ? "active" : ""}">Wiki</a>
        <a href="${prefix}media.html" class="nav-item ${currentFile === "media.html" ? "active" : ""}">Media</a>
        <a href="${prefix}dms.html" class="nav-item ${currentFile === "dms.html" ? "active" : ""}">DMs</a>
        <a href="${prefix}Wiki/historia.html" class="nav-item ${currentFile === "historia.html" ? "active" : ""}">Historia</a>
        <a href="${prefix}mapa-mundi.html" class="nav-item ${currentFile === "mapa-mundi.html" ? "active" : ""}">Mapa Mundi</a>
        <a href="${prefix}Wiki/guias.html" class="nav-item ${currentFile === "guias.html" ? "active" : ""}">Guías</a>
      </nav>

      <div class="nav-auth-zone">
        <a href="${prefix}noticias.html" id="navBellBtn" onclick="markAllNewsAsRead()" title="Noticias"
           style="position:relative; display:inline-grid; place-items:center; width:38px; height:38px; border-radius:10px; background:rgba(255,255,255,0.05); border:1px solid rgba(56,189,248,0.28); text-decoration:none; font-size:1.05rem; transition:all 0.2s ease;">
          🔔
          <span id="navBellBadge" style="display:none; position:absolute; top:-5px; right:-5px; min-width:18px; height:18px; padding:0 5px; border-radius:999px; background:#ef4444; color:#ffffff; font-size:0.68rem; font-weight:800; line-height:18px; text-align:center; box-shadow:0 0 10px rgba(239,68,68,0.75); border:1.5px solid #070812;">0</span>
        </a>

        ${user
          ? `<button class="btn btn-neon-outline" onclick="openAccountModal('profile')">${user.displayName}</button>`
          : `<button class="btn btn-outline" onclick="openAccountModal('login')">Iniciar Sesión</button>
             <button class="btn btn-lavender" onclick="openAccountModal('register')">Registrarse</button>`
        }
      </div>
    `;
  }

  // Aviso de derechos de autor en el footer si aún no está presente
  const footer = document.querySelector("footer.site-footer");
  if (footer && !footer.textContent.includes("©")) {
    footer.innerHTML += ` &bull; &copy; ${new Date().getFullYear()} Crónicas de Hummun — Todos los derechos reservados`;
  }

  if (window.HUMMUN_NEWS) {
    evaluateNewsBell(currentFile === "noticias.html");
  } else {
    const s = document.createElement("script");
    s.src = `${prefix}js/data/noticias-data.js${verQuery}`;
    s.onload = () => evaluateNewsBell(currentFile === "noticias.html");
    document.head.appendChild(s);
  }

  const modalHtml = `
    <div id="authModal" class="modal-backdrop">
      <div class="modal-box">
        ${user ? `
          <h3 style="font-family:Georgia,serif; margin-bottom:0.5rem;">Cuenta Activa</h3>
          <p style="color:var(--text-muted); font-size:0.88rem; margin-bottom:1rem;">
            Usuario: <b>${user.displayName}</b> (${user.email})<br>
            Rol: <b>${user.role === "admin" ? "Administrador / Maestro de Saber" : (user.role === "dm" ? "Dungeon Master" : "Jugador")}</b>
          </p>
          ${(user.role === "admin" || user.role === "dm") ? `
            <label>GitHub Personal Access Token (Opcional para publicar directo)</label>
            <input id="ghTokenInput" type="password" placeholder="ghp_..." value="${localStorage.getItem("hummun_gh_token") || ""}" />
            <button class="btn btn-neon-outline" style="width:100%; margin-top:0.65rem;" onclick="saveAdminToken()">Guardar Token</button>
          ` : ""}
          <div style="display:flex; gap:0.5rem; margin-top:1rem;">
            <button class="btn btn-lavender" style="flex:1;" onclick="window.HummunAuth.logout()">Cerrar Sesión</button>
            <button class="btn btn-outline" onclick="closeAccountModal()">Cerrar</button>
          </div>
        ` : `
          <div style="display:flex; gap:0.5rem; margin-bottom:1rem;">
            <button id="tabLoginBtn" class="btn btn-lavender" style="flex:1;" onclick="switchAuthTab('login')">Iniciar Sesión</button>
            <button id="tabRegBtn" class="btn btn-outline" style="flex:1;" onclick="switchAuthTab('register')">Registrarse</button>
          </div>

          <form id="loginForm" onsubmit="handleLoginSubmit(event)">
            <label>Correo o Usuario</label>
            <input id="loginId" required placeholder="tu@correo.com" />
            <label>Contraseña</label>
            <input id="loginPass" type="password" required placeholder="••••••••" />
            <div style="display:flex; gap:0.5rem; margin-top:1.15rem;">
              <button type="submit" class="btn btn-lavender" style="flex:1;">Entrar</button>
              <button type="button" class="btn btn-outline" onclick="closeAccountModal()">Cancelar</button>
            </div>
          </form>

          <form id="registerForm" style="display:none;" onsubmit="handleRegisterSubmit(event)">
            <label>Nombre de Aventurero</label>
            <input id="regUser" required placeholder="Ej: Fawn" />
            <label>Correo Electrónico</label>
            <input id="regEmail" type="email" required placeholder="jugador@gmail.com" />
            <label>Contraseña</label>
            <input id="regPass" type="password" required minlength="6" placeholder="Mínimo 6 caracteres" />
            <div style="display:flex; gap:0.5rem; margin-top:1.15rem;">
              <button type="submit" class="btn btn-lavender" style="flex:1;">Crear Cuenta</button>
              <button type="button" class="btn btn-outline" onclick="closeAccountModal()">Cancelar</button>
            </div>
          </form>
        `}
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHtml);
});

function evaluateNewsBell(isOnNewsPage) {
  const newsList = window.HUMMUN_NEWS || [];
  const currentIds = newsList.map(n => n.id);
  const badge = document.getElementById("navBellBadge");
  if (!badge) return;

  const storedRaw = localStorage.getItem("hummun_seen_news_ids");

  if (storedRaw === null) {
    localStorage.setItem("hummun_seen_news_ids", JSON.stringify(currentIds));
    badge.style.display = "none";
    return;
  }

  if (isOnNewsPage) {
    localStorage.setItem("hummun_seen_news_ids", JSON.stringify(currentIds));
    badge.style.display = "none";
    return;
  }

  let seenIds = [];
  try { seenIds = JSON.parse(storedRaw) || []; } catch (e) { seenIds = []; }

  const unreadCount = currentIds.filter(id => !seenIds.includes(id)).length;
  if (unreadCount > 0) {
    badge.textContent = unreadCount;
    badge.style.display = "inline-block";
  } else {
    badge.style.display = "none";
  }
}

function markAllNewsAsRead() {
  const currentIds = (window.HUMMUN_NEWS || []).map(n => n.id);
  localStorage.setItem("hummun_seen_news_ids", JSON.stringify(currentIds));
  const badge = document.getElementById("navBellBadge");
  if (badge) badge.style.display = "none";
}

function openAccountModal(tab = "login") {
  document.getElementById("authModal").style.display = "grid";
  if (tab === "login" || tab === "register") switchAuthTab(tab);
}
function closeAccountModal() { document.getElementById("authModal").style.display = "none"; }

function switchAuthTab(mode) {
  const loginForm = document.getElementById("loginForm");
  const regForm = document.getElementById("registerForm");
  if (!loginForm || !regForm) return;
  loginForm.style.display = mode === "login" ? "block" : "none";
  regForm.style.display = mode === "register" ? "block" : "none";
  document.getElementById("tabLoginBtn").className = mode === "login" ? "btn btn-lavender" : "btn btn-outline";
  document.getElementById("tabRegBtn").className = mode === "register" ? "btn btn-lavender" : "btn btn-outline";
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const res = window.HummunAuth.login(
    document.getElementById("loginId").value,
    document.getElementById("loginPass").value
  );
  if (!res.ok) return alert(res.msg);
  location.reload();
}

function handleRegisterSubmit(e) {
  e.preventDefault();
  const res = window.HummunAuth.register(
    document.getElementById("regUser").value,
    document.getElementById("regEmail").value,
    document.getElementById("regPass").value
  );
  if (!res.ok) return alert(res.msg);
  location.reload();
}

function saveAdminToken() {
  const val = document.getElementById("ghTokenInput").value.trim();
  if (val) localStorage.setItem("hummun_gh_token", val);
  else localStorage.removeItem("hummun_gh_token");
  alert("Token actualizado.");
}

// ============================================================================
// PROTECCIÓN GLOBAL CONTRA AUTOCOMPLETADO ACCIDENTAL DE CORREO EN INPUTS
// ============================================================================
(function installGlobalAutofillGuard() {
  const userTypedInputs = new WeakSet();

  document.addEventListener("input", e => {
    if (e.target && e.target.tagName === "INPUT" && e.isTrusted) {
      userTypedInputs.add(e.target);
    }
  }, true);

  function isInsideAuthModal(inp) {
    return !!(inp && inp.closest && inp.closest("#authModal"));
  }

  function isRealAuthInput(inp) {
    if (!inp) return false;
    const type = (inp.type || "text").toLowerCase();
    const id = (inp.id || "").toLowerCase();
    if (type === "password" || type === "file" || type === "hidden" || type === "checkbox" || type === "radio") {
      return true;
    }
    return isInsideAuthModal(inp) && (id === "loginid" || id === "regemail");
  }

  function protectAndCleanInputs() {
    if (document.body && !document.getElementById("hummunGlobalAutofillTrap")) {
      const trap = document.createElement("div");
      trap.id = "hummunGlobalAutofillTrap";
      trap.setAttribute("aria-hidden", "true");
      trap.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;";
      trap.innerHTML = `
        <input type="text" name="username" autocomplete="username" tabindex="-1" />
        <input type="password" name="password" autocomplete="current-password" tabindex="-1" />
      `;
      document.body.insertBefore(trap, document.body.firstChild);
    }

    const user = window.HummunAuth && typeof window.HummunAuth.getCurrentUser === "function"
      ? window.HummunAuth.getCurrentUser()
      : null;
    const sessionEmail = user && user.email ? user.email.toLowerCase() : "";

    document.querySelectorAll("input").forEach(inp => {
      if (isRealAuthInput(inp)) return;

      inp.setAttribute("autocomplete", "off");
      inp.setAttribute("data-lpignore", "true");

      if (!userTypedInputs.has(inp)) {
        const val = (inp.value || "").trim().toLowerCase();
        if (val && (val === sessionEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))) {
          inp.value = "";
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    protectAndCleanInputs();
    let ticks = 0;
    const watcher = setInterval(() => {
      protectAndCleanInputs();
      ticks++;
      if (ticks >= 16) clearInterval(watcher);
    }, 250);
  });
})();

// ============================================================================
// PROTECCIÓN DISUASORIA BÁSICA (CLIC DERECHO, ATAJOS Y ARRASTRE DE IMÁGENES)
// ============================================================================
(function installBasicContentGuard() {
  document.addEventListener("contextmenu", e => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    e.preventDefault();
  });

  document.addEventListener("keydown", e => {
    const key = (e.key || "").toLowerCase();
    const ctrlOrCmd = e.ctrlKey || e.metaKey;

    if (
      key === "f12" ||
      (ctrlOrCmd && key === "u") ||
      (ctrlOrCmd && key === "s") ||
      (ctrlOrCmd && e.shiftKey && ["i", "j", "c"].includes(key))
    ) {
      e.preventDefault();
    }
  });

  document.addEventListener("dragstart", e => {
    if (e.target && e.target.tagName === "IMG") {
      e.preventDefault();
    }
  });
})();