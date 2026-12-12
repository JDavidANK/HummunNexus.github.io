// js/github-cms.js
async function publishFileToGitHub(filePath, newContent, commitMessage) {
  const token = localStorage.getItem("hummun_gh_token");
  const { owner, repo, branch } = window.HUMMUN_CONFIG.githubRepo;

  if (!token) {
    // Descarga local si no hay token configurado
    const blob = new Blob([newContent], { type: "application/javascript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filePath.split("/").pop();
    a.click();
    alert("📥 Archivo actualizado descargado. Súbelo a tu carpeta /js/data/ en GitHub.");
    return;
  }

  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  const headers = {
    "Authorization": `Bearer ${token}`,
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json"
  };

  // 1. Obtener SHA actual del archivo
  const getRes = await fetch(`${apiUrl}?ref=${branch}`, { headers });
  const fileData = await getRes.json();

  // 2. Codificar en Base64 compatible con UTF-8 (emojis y tildes)
  const encoded = btoa(unescape(encodeURIComponent(newContent)));

  // 3. Hacer commit en GitHub
  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: encoded,
      sha: fileData.sha,
      branch
    })
  });

  if (putRes.ok) {
    alert("✅ ¡Guardado en GitHub! GitHub Pages actualizará la Wiki en ~30 segundos.");
  } else {
    alert("❌ Error al guardar en GitHub. Verifica permisos del token (Contents: Read & Write).");
  }
}