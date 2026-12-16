// ============================================================================
// PLANTILLA DE RAZA / LINAJE — WIKI DE HUMMUN
// Genera automáticamente el índice lateral, secciones y subsecciones en articulo.html
// ============================================================================

(function () {
  const RAZA_ENTRY = {
    id: "id-de-la-raza",
    category: "raza",
    template: "encyclopedia",
    date: "Razas y Linajes • Hummun",
    title: "Nombre de la Raza",
    subtitle: "Subtítulo o lema racial en Hummun",
    coverImage: "https://drive.google.com/file/d/ID_PORTADA/view?usp=drive_link",
    secondaryImage: "", // Opcional: mapa de distribución o arte anatómico
    secondaryCaption: "",
    description: "Párrafo introductorio que aparece en la tarjeta de la Wiki y en el encabezado del artículo.",
    datosClave: {
      creador: "Deidad o evento de origen (ej. Yurfolk / Ménfirum)",
      region: "Región o hábitat principal",
      longevidad: "Esperanza de vida aproximada",
      tamano: "Pequeño / Mediano / Grande"
    },
    sections: [
      {
        id: "origen-historia",
        heading: "🧬 Origen e Historia en Hummun",
        body: "Relato de cómo surgió esta raza durante las Eras de Hummun.",
        subsections: [
          {
            id: "sub-linajes",
            title: "🌿 Subrazas y Variantes",
            text: "Descripción de las variantes o linajes dentro de Hummun."
          }
        ]
      },
      {
        id: "biologia-cultura",
        heading: "🏛️ Biología, Sociedad y Cultura",
        body: "• Rasgo físico o cultural 1\n• Rasgo físico o cultural 2\n• Relación con otras naciones y deidades"
      },
      {
        id: "rasgos-mecanicos",
        heading: "⚔️ Rasgos Raciales (D&D 5e / Hummun)",
        body: "• Mejora de Características / Velocidad / Sentidos\n• Habilidad innata 1\n• Habilidad innata 2"
      }
    ]
  };

  /* Descomenta al crear una raza real:
  if (typeof window.HummunWikiRegister === "function") {
    window.HummunWikiRegister(RAZA_ENTRY);
  } else {
    window.WIKI_CATALOG = (window.WIKI_CATALOG || []).concat([RAZA_ENTRY]);
  }
  */
})();