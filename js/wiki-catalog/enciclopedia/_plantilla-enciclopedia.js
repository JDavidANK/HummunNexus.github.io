// ============================================================================
// PLANTILLA DE CLASE, REGLA, ARTEFACTO O CRIATURA/PNJ — WIKI DE HUMMUN
// Genera automáticamente el índice lateral, secciones y subsecciones en articulo.html
// ============================================================================

(function () {
  const ENCICLOPEDIA_ENTRY = {
    id: "id-de-la-entrada",
    category: "clase", // Usar "clase" o "cronicas"
    template: "encyclopedia",
    date: "Archivo de Saber y Reglas • Hummun",
    title: "Nombre de la Clase, Regla, Artefacto o Criatura",
    subtitle: "Clasificación o subtítulo",
    coverImage: "https://drive.google.com/file/d/ID_PORTADA/view?usp=drive_link",
    secondaryImage: "",
    secondaryCaption: "",
    description: "Resumen introductorio de esta entrada.",
    datosClave: {
      tipo: "Clase / Subclase / Regla / Artefacto / PNJ",
      requisito: "Prerrequisitos o fuente de poder",
      origen: "Región o tradición asociada"
    },
    sections: [
      {
        id: "descripcion-lore",
        heading: "📖 Descripción y Lore",
        body: "Contexto narrativo y función dentro del mundo de Hummun."
      },
      {
        id: "mecanicas-rasgos",
        heading: "⚔️ Mecánicas, Rasgos o Efectos",
        body: "• Efecto / Rasgo 1\n• Efecto / Rasgo 2",
        subsections: [
          {
            id: "sub-variantes-notas",
            title: "✨ Subclases, Niveles o Notas de Campaña",
            text: "Desglose adicional por niveles, variantes o reglas de mesa."
          }
        ]
      }
    ]
  };

  /* Descomenta al crear una entrada real:
  if (typeof window.HummunWikiRegister === "function") {
    window.HummunWikiRegister(ENCICLOPEDIA_ENTRY);
  } else {
    window.WIKI_CATALOG = (window.WIKI_CATALOG || []).concat([ENCICLOPEDIA_ENTRY]);
  }
  */
})();