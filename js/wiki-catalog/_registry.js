// js/wiki-catalog/_registry.js
window.WIKI_CATALOG = window.WIKI_CATALOG || [];
window.WIKI_CHARACTERS = window.WIKI_CHARACTERS || {};

window.HummunWikiRegister = function (entryOrList) {
  const list = Array.isArray(entryOrList) ? entryOrList : [entryOrList];
  const seen = new Set(window.WIKI_CATALOG.map(x => x && x.id).filter(Boolean));

  list.forEach(item => {
    if (!item || !item.id) return;

    // Si es un dossier completo de personaje (con sheet o forms), guardarlo en WIKI_CHARACTERS
    if (item.sheet || Array.isArray(item.forms)) {
      window.WIKI_CHARACTERS[item.id] = item;
    }

    // Si tiene title/category, añadir su entrada de catálogo si no existe aún
    if (item.title && item.category && !seen.has(item.id)) {
      window.WIKI_CATALOG.push(item);
      seen.add(item.id);
    }
  });
};