let uploadedImageFilename = "";
let targetCampaignName = "";

document.addEventListener("DOMContentLoaded", () => {
  populateSelect("charRace", window.ROLL20_CATALOG.races);
  populateSelect("charClass", Object.keys(window.ROLL20_CATALOG.classes));
  populateSelect("charBg", window.ROLL20_CATALOG.backgrounds);
  populateSelect("charCulture", window.ROLL20_CATALOG.cultures);
  populateSelect("charReligion", window.ROLL20_CATALOG.religions);

  // Mostrar formulario de registro de DM únicamente si es Administrador
  if (window.HummunAuth && window.HummunAuth.isAdmin()) {
    const adminDmBox = document.getElementById("adminAddDmBlock");
    if (adminDmBox) adminDmBox.style.display = "block";
  }

  renderDmSelector();
  updateSubclasses();
  updateStatsPreview();
});

function populateSelect(id, items) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = items.map(i => `<option value="${i}">${i}</option>`).join("");
}

function updateSubclasses() {
  const cls = document.getElementById("charClass").value;
  const subs = window.ROLL20_CATALOG.classes[cls] || [];
  document.getElementById("charSubclass").innerHTML = subs.map(s => `<option value="${s}">${s}</option>`).join("");
}

function updateStatsPreview() {
  const clsRaw = document.getElementById("charClass").value;
  const cleanCls = clsRaw.replace(/^[^\wáéíóúñÁÉÍÓÚÑ]+/i, "").trim();
  const st = window.ROLL20_CATALOG.statsBase[cleanCls];
  const box = document.getElementById("statsPreview");
  if (!st || !box) return;
  box.innerHTML =
    `<b>Standard Array Base (${cleanCls} — Dado ${st.hd}):</b><br>` +
    `FUE ${st.str} | DES ${st.dex} | CON ${st.con} | INT ${st.int} | SAB ${st.wis} | CAR ${st.cha}<br>` +
    `<span style="color:var(--text-muted);">Salvaciones: ${st.saves} (+ Bonos raciales automáticos en Roll20)</span>`;
}

function previewCharacterImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  uploadedImageFilename = file.name;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById("charImagePreview").src = e.target.result;
    document.getElementById("charImageName").textContent = `Archivo seleccionado: ${file.name} (Arrástralo al correo de Gmail que se abrirá al enviar)`;
    document.getElementById("imagePreviewBox").style.display = "block";
  };
  reader.readAsDataURL(file);
}

function renderDmSelector() {
  const sel = document.getElementById("dmSelect");
  if (!sel) return;
  sel.innerHTML = window.HUMMUN_DMS.map(dm =>
    `<option value="${dm.id}">${dm.name} (${dm.gmail})</option>`
  ).join("");

  // Preseleccionar DM y campaña si viene desde el destacado del inicio (?dm=...&camp=...)
  const params = new URLSearchParams(window.location.search);
  const preDm = params.get("dm");
  const preCamp = params.get("camp");

  if (preDm && window.HUMMUN_DMS.some(d => d.id === preDm)) {
    sel.value = preDm;
  }
  if (preCamp) {
    targetCampaignName = preCamp;
  }

  updateSelectedDmInfo();
}

function updateSelectedDmInfo() {
  const dmId = document.getElementById("dmSelect").value;
  const dm = window.HUMMUN_DMS.find(d => d.id === dmId);
  const infoBox = document.getElementById("selectedDmInfo");
  if (dm && infoBox) {
    const campBadge = targetCampaignName
      ? `<br>Campaña seleccionada: <b style="color:var(--blue-neon);">${targetCampaignName}</b>`
      : "";
    infoBox.innerHTML = `Gmail vinculado: <b>${dm.gmail}</b> &bull; Discord: <b>${dm.discord || "N/A"}</b>${campBadge}`;
  }
}

function addNewDmFromForm() {
  if (!window.HummunAuth || !window.HummunAuth.isAdmin()) {
    return alert("Solo cuentas de Administrador pueden registrar DMs.");
  }
  const name = document.getElementById("newDmName").value.trim();
  const gmail = document.getElementById("newDmGmail").value.trim();
  const discord = document.getElementById("newDmDiscord").value.trim();
  const whatsapp = document.getElementById("newDmWa").value.trim();

  if (!name || !gmail) return alert("Nombre y Gmail del DM son obligatorios.");
  window.HUMMUN_DMS.push({
    id: "dm-" + Date.now(),
    name,
    role: "Dungeon Master de Campañas",
    quote: "Narrador de aventuras en el mundo de Hummun.",
    avatar: "",
    gmail,
    discord,
    whatsapp
  });
  renderDmSelector();
  document.getElementById("newDmName").value = "";
  document.getElementById("newDmGmail").value = "";
  document.getElementById("newDmDiscord").value = "";
  document.getElementById("newDmWa").value = "";
  alert(`DM "${name}" agregado y vinculado a ${gmail}.`);
}

function copyRoll20Commands() {
  const cmds = [
    `!Básicos`,
    `!race ${document.getElementById("charRace").value}`,
    `!instalsub ${document.getElementById("charSubclass").value}`,
    `!trasfondo-set ${encodeURIComponent(document.getElementById("charBg").value)}`,
    `!culture ${document.getElementById("charCulture").value}`,
    `!religion ${document.getElementById("charReligion").value}`,
    `!Magia`
  ].join("\n");
  navigator.clipboard.writeText(cmds);
  alert("Comandos copiados al portapapeles:\n\n" + cmds);
}

function sendSheetToDmGmail() {
  const dmId = document.getElementById("dmSelect").value;
  const dm = window.HUMMUN_DMS.find(d => d.id === dmId);
  if (!dm) return alert("Selecciona un DM primero.");

  const charName = document.getElementById("charName").value.trim() || "Nuevo Aventurero";
  const race = document.getElementById("charRace").value;
  const sub = document.getElementById("charSubclass").value;
  const bg = document.getElementById("charBg").value;
  const culture = document.getElementById("charCulture").value;
  const religion = document.getElementById("charReligion").value;

  const commands = [
    `!Básicos`,
    `!race ${race}`,
    `!instalsub ${sub}`,
    `!trasfondo-set ${encodeURIComponent(bg)}`,
    `!culture ${culture}`,
    `!religion ${religion}`,
    `!Magia`
  ].join("\n");

  const imgNote = uploadedImageFilename
    ? `Imagen adjunta: ${uploadedImageFilename} (por favor arrastra el archivo al correo antes de enviar)`
    : `(Sin imagen seleccionada)`;

  const campaignLine = targetCampaignName
    ? `• Campaña solicitada: ${targetCampaignName}\n`
    : "";

  const subject = encodeURIComponent(
    targetCampaignName
      ? `[Hummun - ${targetCampaignName}] Inscripción y Ficha: ${charName} (${race})`
      : `[Hummun] Nueva Ficha: ${charName} (${race})`
  );

  const body = encodeURIComponent(
    `Hola ${dm.name},\n\n` +
    `Envío mi ficha para revisión e invitación a campaña en Hummun:\n\n` +
    campaignLine +
    `• Personaje: ${charName}\n` +
    `• Raza: ${race}\n` +
    `• Clase/Subclase: ${sub}\n` +
    `• Trasfondo: ${bg}\n` +
    `• Cultura: ${culture}\n` +
    `• Religión: ${religion}\n` +
    `• Retrato / Token: ${imgNote}\n\n` +
    `--- COMANDOS PARA IMPORTAR EN ROLL20 ---\n` +
    `${commands}\n`
  );

  localStorage.setItem("npc_approved_char", charName);
  if (uploadedImageFilename) {
    alert(`Se abrirá Gmail con tus datos.\n\nNo olvides adjuntar tu archivo "${uploadedImageFilename}" en el correo antes de darle Enviar.`);
  }
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(dm.gmail)}&su=${subject}&body=${body}`, "_blank");
}