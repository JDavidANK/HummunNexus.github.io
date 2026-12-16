// ============================================================================
// PLANTILLA DE MUNDO, ERA, CONTINENTE, NACIÓN O CULTURA — WIKI DE HUMMUN
// Genera automáticamente el índice lateral, secciones y subsecciones en articulo.html
// ============================================================================

(function () {
  const MUNDO_ENTRY = {
    id: "id-del-lugar-o-cultura",
    category: "mundo", // Usar "mundo" o "cultura"
    template: "encyclopedia",
    date: "Mundo y Cosmología • Hummun",
    title: "Nombre del Lugar, Era o Cultura",
    subtitle: "Subtítulo descriptivo del territorio o periodo",
    coverImage: "https://drive.google.com/file/d/ID_PORTADA/view?usp=drive_link",
    secondaryImage: "", // Opcional: mapa regional o ciudad
    secondaryCaption: "",
    description: "Párrafo introductorio sobre su relevancia en Hummun.",
    datosClave: {
      continente: "Continente o plano",
      epoca: "Era o periodo histórico",
      facciones: "Gobierno, gremios o culturas dominantes",
      peligrosidad: "Nivel de amenaza de la región"
    },
    sections: [
      {
        id: "geografia-ambiente",
        heading: "🌍 Geografía y Ambiente",
        body: "Descripción del clima, terreno, recursos (ej. Arkanio, Llarif) y arquitectura."
      },
      {
        id: "historia-conflictos",
        heading: "📜 Historia y Conflictos",
        body: "Sucesos clave que moldearon esta región o cultura.",
        subsections: [
          {
            id: "sub-lugares-clave",
            title: "🏰 Enclaves y Puntos de Interés",
            text: "• Ciudad / Fortaleza 1: Descripción\n• Ruina / Santuario 2: Descripción"
          }
        ]
      },
      {
        id: "sociedad-facciones",
        heading: "⚖️ Sociedad, Leyes y Facciones",
        body: "Estructura política, religión predominante y rumores para aventureros."
      }
    ]
  };

  /* Descomenta al crear un lugar/cultura real:
  if (typeof window.HummunWikiRegister === "function") {
    window.HummunWikiRegister(MUNDO_ENTRY);
  } else {
    window.WIKI_CATALOG = (window.WIKI_CATALOG || []).concat([MUNDO_ENTRY]);
  }
  */
})();