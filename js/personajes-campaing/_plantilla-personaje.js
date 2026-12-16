// ============================================================================
// PLANTILLA REUTILIZABLE DE PERSONAJE — WIKI DE HUMMUN
// 1. Copia este archivo en js/personajes-campaing/<campana>/<nombre>-data.js
// 2. Enlázalo con <script src="..."> en Wiki/index.html y Wiki/articulo.html
// 3. Al cargarse, se registra automáticamente en la portada y en articulo.html
// ============================================================================

(function () {
  const CHAR_DOSSIER = {
    id: "id-del-personaje",
    campaign: "Nombre de la Campaña", // Ej: "Escape de Prisión" o "Los Chascarrillos"
    name: "Nombre del Personaje",
    quote: "\"Frase o lema icónico del personaje.\"",
    // Tema visual en articulo.html: "blood" (carmesí) | "arcane" (azul/lavanda) | "gold" (dorado)
    theme: "arcane",
    meta: {
      origin: "Ciudad / Nación / Plano de Origen",
      archetype: "Título o Arquetipo Narrativo",
      race: "Raza / Linaje",
      classLevel: "Clase y Subclase Nivel X",
      alignment: "Alineamiento",
      status: "Estado actual en la campaña"
    },
    sheet: {
      ac: 15,
      hp: "100 / 100",
      initiative: "+3",
      speed: "30 ft (9 m)",
      pb: "+4",
      spellDc: 16,
      spellAttack: "+8",
      sorceryPoints: "Recursos de clase (Ki, Furia, Puntos de Hechicería, etc.)",
      abilities: [
        { stat: "FUE", score: 10, mod: "+0" },
        { stat: "DES", score: 16, mod: "+3" },
        { stat: "CON", score: 14, mod: "+2" },
        { stat: "INT", score: 12, mod: "+1" },
        { stat: "SAB", score: 14, mod: "+2" },
        { stat: "CAR", score: 10, mod: "+0" }
      ],
      saves: "Salvaciones capacitadas",
      arsenalNote: "Armas principales y equipamiento destacado"
    },
    forms: [
      {
        id: "forma-base",
        label: "Forma Base",
        tag: "Apariencia Principal",
        desc: "Descripción breve de su apariencia principal.",
        image: "https://drive.google.com/file/d/ID_RETRATO/view?usp=drive_link",
        fullBodyImage: "https://drive.google.com/file/d/ID_CUERPO_COMPLETO/view?usp=drive_link"
      }
    ],
    timelinePhases: [
      {
        phase: "📜 I. Origen y Trasfondo",
        period: "Etapa / Región",
        text: "Relato de su origen e historia.\n\n• Punto clave 1\n• Punto clave 2"
      }
    ],
    abilities: [
      {
        name: "⚔️ Nombre de Habilidad o Rasgo",
        meta: "Rango · Tiempo · Coste · Salvación",
        effect: "Descripción detallada de cómo funciona."
      }
    ],
    items: [
      {
        name: "🎒 Nombre del Objeto",
        rarity: "Rareza / Tipo",
        effect: "Efecto mecánico y descripción.",
        image: "https://drive.google.com/file/d/ID_ITEM/view?usp=drive_link"
      }
    ],
    conceptArt: [
      // "https://drive.google.com/file/d/ID_ARTE_CONCEPTUAL/view?usp=drive_link"
    ]
  };

  const CHAR_CATALOG_CARD = {
    id: CHAR_DOSSIER.id,
    category: "personaje",
    template: "character",
    campaign: CHAR_DOSSIER.campaign,
    date: `${CHAR_DOSSIER.meta.classLevel} • ${CHAR_DOSSIER.meta.alignment}`,
    title: CHAR_DOSSIER.name,
    subtitle: CHAR_DOSSIER.quote,
    race: CHAR_DOSSIER.meta.race,
    className: CHAR_DOSSIER.meta.classLevel,
    culture: CHAR_DOSSIER.campaign,
    deity: CHAR_DOSSIER.meta.origin,
    coverImage: (CHAR_DOSSIER.forms[0] && (CHAR_DOSSIER.forms[0].fullBodyImage || CHAR_DOSSIER.forms[0].image)) || "",
    description: "Breve resumen para la tarjeta principal de la Wiki."
  };

  // Dejarla comentada en _plantilla-personaje.js para que no aparezca una ficha vacía en la Wiki;
  // al copiar este archivo para un personaje real, descomenta las líneas de abajo:
  /*
  window.WIKI_CHARACTERS = window.WIKI_CHARACTERS || {};
  window.WIKI_CHARACTERS[CHAR_DOSSIER.id] = CHAR_DOSSIER;

  if (typeof window.HummunWikiRegister === "function") {
    window.HummunWikiRegister(CHAR_CATALOG_CARD);
  } else {
    window.WIKI_CATALOG = (window.WIKI_CATALOG || []).concat([CHAR_CATALOG_CARD]);
  }
  */
})();