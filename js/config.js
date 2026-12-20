window.HUMMUN_CONFIG = {
  siteName: "Crónicas de Hummun",
  tagline: "El Nexo del Aventurero • Comunidad D&D",
  // Cambia este valor cada vez que subas cambios grandes a GitHub
  buildVersion: "2026-12-20-v1",
  links: {
    discord: "https://discord.gg/yFsbZTShg9",
    whatsapp: "https://chat.whatsapp.com/JRRjnoypzTCKgyOqzuRCb7",
    youtube: "https://www.youtube.com/channel/UCp9HVkIdRV8Q6YXoB98HylQ",
    twitch: "https://www.twitch.tv/lavandraz",
    instagram: "https://www.instagram.com/dnd_hummun/?next=%2F",
    tiktok: "https://www.tiktok.com/@mundohummun"
  },
  // Configuración para edición de la Wiki y DMs desde la web vía GitHub API
  githubRepo: {
    owner: "TU_USUARIO_GITHUB",
    repo: "hummun-nexus",
    branch: "main"
  },
  // Lista de correos o usuarios autorizados como Editores de la Wiki
  authorizedEditors: [
    "mundohummun@gmail.com",
    "josedavidbolandipadilla@gmail.com"
  ]
};

// =========================================================================
// SINCRONIZACIÓN GLOBAL DE VERSIÓN (Limpia cachés locales obsoletas)
// =========================================================================
(function syncHummunSiteVersion() {
  const currentBuild = window.HUMMUN_CONFIG.buildVersion;
  if (!currentBuild) return;

  try {
    const lastBuild = localStorage.getItem("hummun_site_build");
    if (lastBuild !== currentBuild) {
      localStorage.removeItem("hummun_custom_wiki");
      localStorage.setItem("hummun_site_build", currentBuild);
      console.log(`[Hummun] Sitio actualizado a la versión ${currentBuild}`);
    }
  } catch (err) {
    console.warn("[Hummun] No se pudo verificar localStorage:", err);
  }
})();