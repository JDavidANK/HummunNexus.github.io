// ============================================================================
// PLANTILLA DE DEIDAD O ENTIDAD — WIKI DE HUMMUN
// Genera automáticamente el índice lateral, secciones y subsecciones en articulo.html
// ============================================================================

(function () {
  const DEIDAD_ENTRY = {
    id: "id-de-la-deidad",
    category: "religion",
    template: "encyclopedia",
    date: "Religiones y Deidades • Panteón de Hummun",
    title: "Nombre de la Deidad o Entidad",
    subtitle: "Título divino y Dogma principal",
    coverImage: "https://drive.google.com/file/d/ID_PORTADA/view?usp=drive_link",
    secondaryImage: "",
    secondaryCaption: "",
    description: "Resumen del papel cósmico y divino de esta entidad en Hummun.",
    datosClave: {
      rango: "Dios Fractal / Anti-Dios / Entidad Primordial",
      dogma: "Dogma o principio",
      dominios: "Dominios clericales y esfera de influencia",
      creaciones: "Razas, campeones o reliquias asociadas"
    },
    sections: [
      {
        id: "dogma-mandamientos",
        heading: "🛐 Dogma y Mandamientos",
        body: "Principios que rigen a sus clérigos, paladines y fieles.\n• Mandamiento 1\n• Mandamiento 2"
      },
      {
        id: "mitologia-eras",
        heading: "⚡ Mitología y Participación en las Eras",
        body: "Actos durante la Era de Firos, la Guerra de la Grieta o la Gran Guerra Mágica.",
        subsections: [
          {
            id: "sub-campeones-reliquias",
            title: "👑 Campeones y Reliquias Sagradas",
            text: "Detalle sobre sus 6 campeones fractales, avatares o artefactos divinos."
          }
        ]
      }
    ]
  };

  /* Descomenta al crear una deidad real:
  if (typeof window.HummunWikiRegister === "function") {
    window.HummunWikiRegister(DEIDAD_ENTRY);
  } else {
    window.WIKI_CATALOG = (window.WIKI_CATALOG || []).concat([DEIDAD_ENTRY]);
  }
  */
})();