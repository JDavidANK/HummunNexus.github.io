document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;
  const inSubfolder = path.includes("/Wiki/") || path.includes("/Legal/");
  const prefix = inSubfolder ? "../" : "";
  const currentFile = path.split("/").pop() || "index.html";
  const user = window.HummunAuth ? window.HummunAuth.getCurrentUser() : null;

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
        <a href="${prefix}campanas.html" class="nav-item ${currentFile === "campanas.html" ? "active" : ""}">Campañas</a>
        <a href="${prefix}personaje.html" class="nav-item ${currentFile === "personaje.html" ? "active" : ""}">Crear Ficha</a>
        <a href="${prefix}demo-combate-hummun.html" class="nav-item ${currentFile === "demo-combate-hummun.html" ? "active" : ""}">Arena 5e</a>
        <a href="${prefix}Wiki/index.html" class="nav-item ${path.includes("/Wiki/index.html") ? "active" : ""}">Wiki</a>
        <a href="${prefix}media.html" class="nav-item ${currentFile === "media.html" ? "active" : ""}">Media</a>
        <a href="${prefix}dms.html" class="nav-item ${currentFile === "dms.html" ? "active" : ""}">DMs</a>
        <a href="${prefix}Wiki/historia.html" class="nav-item ${currentFile === "historia.html" ? "active" : ""}">Historia</a>
        <a href="${prefix}mapa-mundi.html" class="nav-item ${currentFile === "mapa-mundi.html" ? "active" : ""}">Mapa Mundi</a>
        <a href="${prefix}Wiki/guias.html" class="nav-item ${currentFile === "guias.html" ? "active" : ""}">Guías</a>
      </nav>

      <div class="nav-auth-zone">
        ${user
          ? `<button class="btn btn-neon-outline" onclick="openAccountModal('profile')">${user.displayName}</button>`
          : `<button class="btn btn-outline" onclick="openAccountModal('login')">Iniciar Sesión</button>
             <button class="btn btn-lavender" onclick="openAccountModal('register')">Registrarse</button>`
        }
      </div>
    `;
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