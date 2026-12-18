(function () {
  let currentMode = "anvil"; // "anvil" | "codex"
  let selectedEraId = "all";
  let selectedType = "all";
  let activeCodexEventId = null;
  let activeCalendarMonthIdx = 0;
  let isTurningPage = false;

  const FRACTAL_NAMES = [
    "Haeiouz", "Firos", "Goslande", "Hummun", "Yurfolk", "Driminas",
    "Grossmuck", "Marounge", "Ménfirum", "Menfirum", "Tantil", "Yúwelin",
    "Yuwelin", "Coscana", "Ringen", "Kuthulu", "Logos", "Nyssa"
  ];

  const CALENDAR_WEEKDAYS = [
    { name: "Ognimod", color: "#16a34a", arkano: "Azelaru — la Arkana de la preservación natural" },
    { name: "Senul", color: "#2563eb", arkano: "Marrunsil — el Arkano de la Introspección" },
    { name: "Setram", color: "#dc2626", arkano: "Firorum — el Arkano de la Ira" },
    { name: "Selocreim", color: "#0f172a", arkano: "Suhfungel — el Arkano de la sombra" },
    { name: "Seveuj", color: "#64748b", arkano: "Hilionaia — la Arkana del amor" },
    { name: "Senreiv", color: "#ea580c", arkano: "Kutras — el Arkano de lo raro" },
    { name: "Odabas", color: "#7c3aed", arkano: "Optalia — la Arkana de la Fiesta" }
  ];

  const CALENDAR_MONTHS = [
    {
      name: "UNUARIO", icon: "🐉", deity: "Dios Goslande", zodiac: "Mes del Caos · Signo Draco · Dios Goslande",
      festivals: {
        1: "✨ Apertura del Ciclo de Firos (se encienden luces sagradas y se bendicen todos los inicios)",
        3: "☀️ Procesión Solar (sacerdotes recorren ciudades otorgando bendiciones menores)",
        5: "🔥 Juramento Lumínico (paladines y héroes hacen votos sagrados)",
        7: "🕯️ Vigilia del Alba (los fieles pasan la noche en oración esperando el amanecer)",
        12: "⚜️ Día de los Justos (se reconocen actos heroicos públicamente)",
        15: "🌕 Ritual Solar (energía divina se canaliza en templos)",
        18: "🛡️ Marcha Radiante (ejércitos desfilan demostrando su poder)"
      }
    },
    {
      name: "DUARIO", icon: "🎨", deity: "Dios Marounge", zodiac: "Mes del Arte · Signo Colorum · Dios Marounge",
      festivals: {
        1: "✨ Nuevo Fénix",
        2: "🌩️ Despertar de Tormentas (magos invocan relámpagos rituales)",
        4: "⚡ Danza de Rayos (la magia se vuelve caótica e impredecible)",
        6: "🌊 Llamado del Mar (marineros hacen ofrendas para protección)",
        9: "🌪️ Vórtice Arcano (pequeños portales aparecen brevemente)",
        12: "⚡ Prueba Eléctrica (hechiceros compiten controlando energía)",
        15: "⛈️ Gran Tempestad (tormentas naturales se intensifican)",
        20: "🌊 Pacto de Mareas (se realizan alianzas marítimas)",
        25: "⚡ Ruptura Celestial (se debilita la barrera entre planos)"
      }
    },
    {
      name: "TRINIL", icon: "💎", deity: "Dios Yúwelin", zodiac: "Mes de la Paz · Signo Gemma · Dios Yúwelin",
      festivals: {
        1: "🎨 Inicio Creativo (toda persona crea una obra artística)",
        3: "🎭 Festival de Formas (la gente usa disfraces y cambia identidades)",
        6: "🎶 Gran Concierto (la música puede alterar emociones)",
        8: "🖌️ Pintura Viva (algunas obras cobran vida temporalmente)",
        11: "🎼 Sinfonía Viva (conciertos con efectos mágicos reales)",
        13: "🃏 Día de los Chascarrillos",
        15: "🌈 Día del Color (explosiones mágicas de colores llenan el cielo)",
        18: "🧵 Tejido de Historias (narradores crean relatos colectivos)",
        23: "🎭 Máscaras Verdaderas (secretos personales se revelan)"
      }
    },
    {
      name: "QUADRIN", icon: "⚔️", deity: "Diosa Dríminas", zodiac: "Mes de la Guerra · Signo Gladius · Diosa Dríminas",
      festivals: {
        1: "✨ Nuevo Fénix",
        2: "🕊️ Día de la Paz (está prohibido cualquier conflicto)",
        5: "🌸 Jardines Sagrados (se plantan flores mágicas)",
        7: "☯️ Armonía Total (meditación colectiva en ciudades)",
        10: "✨ Serenidad (rituales de equilibrio espiritual)",
        14: "🌿 Bendición (sanadores curan enfermedades)",
        15: "🌕 Equilibrio Lunar (balance entre mente y cuerpo)",
        19: "🤫 Silencio (nadie puede hablar durante todo el día)",
        25: "🌸 Flores Eternas (se intercambian regalos simbólicos)"
      }
    },
    {
      name: "PENTAL", icon: "🔨", deity: "Diosa Coscana", zodiac: "Mes de la Forja · Signo Martelus · Diosa Coscana",
      festivals: {
        1: "⚔️ Reclutamiento (se forman ejércitos en todas las regiones)",
        3: "🩸 Duelo de Honor (combates rituales entre guerreros)",
        6: "⚔️ Batallas (entrenamientos militares intensivos)",
        13: "🛡️ Defensa (prácticas de estrategia y fortificación)",
        15: "🌕 Luna de Guerra (se cree que favorece el combate)",
        20: "⚔️ Campeones (torneos entre los mejores luchadores)",
        28: "🩸 Caídos (se honra a los muertos en batalla)"
      }
    },
    {
      name: "SEIKOS", icon: "🏮", deity: "Dios Hummun", zodiac: "Mes de la Magia · Signo Lucerna · Dios Hummun",
      festivals: {
        1: "✨ Nuevo Fénix",
        2: "🔨 Encendido de Forjas (todas las forjas comienzan a trabajar)",
        4: "⚙️ Día del Inventor (se crean nuevos artefactos)",
        7: "🛠️ Obra Maestra (artesanos intentan crear piezas únicas)",
        10: "🔥 Metal Vivo (objetos mágicos son imbuidos con poder)",
        15: "🌕 Forja Lunar (armas encantadas bajo la luna)",
        18: "⚙️ Innovación (se prueban nuevas tecnologías)",
        22: "🔩 Ensamble (trabajo colectivo de construcción)",
        27: "🔨 Martillo Sagrado (pruebas de fuerza y resistencia)"
      }
    },
    {
      name: "SEPTIL", icon: "☠️", deity: "Diosa Tantil", zodiac: "Mes de la Muerte · Signo Osseus · Diosa Tantil",
      festivals: {
        1: "📚 Apertura del Saber (academias y bibliotecas abren)",
        4: "🔮 Visiones Arcanas (magos buscan conocimiento oculto)",
        8: "📖 Escritura Viva (se crean nuevos grimorios)",
        12: "🧠 Iluminación (revelaciones mentales ocurren)",
        15: "🌕 Sabiduría Lunar (rituales de expansión mental)",
        24: "📜 Día de Archimago (se reconocen grandes magos)",
        28: "🔮 Revelación Final (secretos ocultos salen a la luz)"
      }
    },
    {
      name: "OCTOBRIL", icon: "🌚", deity: "Diosa Ringen", zodiac: "Mes de la Luna · Signo Luna · Diosa Ringen",
      festivals: {
        1: "✨ Nuevo Fénix",
        2: "💀 Llamado de las Almas (espíritus responden a invocaciones)",
        5: "🕯️ Vigilia de los Caídos (se honra a los difuntos)",
        7: "⚰️ Paso de las Almas (funerales rituales masivos)",
        10: "☠️ Ritual Oscuro (magia necromántica es más fuerte)",
        15: "🌕 Luna de los Muertos (espíritus caminan entre vivos)",
        18: "🕸️ Red Espiritual (conexión con el más allá)",
        23: "👁️ Mirada del Vacío (visiones de la muerte)",
        27: "💀 Silencio Mortal (respeto absoluto a los muertos)"
      }
    },
    {
      name: "NOVAIEM", icon: "🌞", deity: "Dios Firos", zodiac: "Mes del Sol · Signo Corona · Dios Firos",
      festivals: {
        1: "🌑 Inicio del Crepúsculo (la oscuridad simbólica comienza)",
        3: "🌘 Susurros Sombríos (visiones en la oscuridad)",
        6: "🌌 Caminata Nocturna (viajes seguros en la noche)",
        9: "🌒 Portal Oscuro (breves aperturas dimensionales)",
        15: "🌕 Dualidad (luz y sombra en equilibrio)",
        20: "🕯️ Ritual de Penumbra (magia oscura aumenta)",
        26: "🌑 Fin del Velo (la oscuridad pierde poder)"
      }
    },
    {
      name: "DECAMBRE", icon: "💸", deity: "Dios Grossmuck", zodiac: "Mes del Dinero · Signo Fortuna · Dios Grossmuck",
      festivals: {
        1: "✨ Nuevo Fénix",
        2: "🎲 Día de la Suerte (resultados impredecibles)",
        5: "💰 Mercado Dorado (gran actividad comercial)",
        7: "🃏 Día de Mentiras (nadie dice la verdad)",
        10: "🎭 Máscaras de Engaño (identidades ocultas)",
        14: "💎 Fortuna Oculta (tesoros aparecen)",
        15: "🌕 Azar Lunar (la suerte domina decisiones)",
        19: "🪙 Intercambio (trueques masivos)",
        25: "🎲 Caos del Destino (eventos aleatorios ocurren)"
      }
    },
    {
      name: "UNIDECAMBRE", icon: "👺", deity: "Diosa Ménfirum", zodiac: "Mes del Juicio · Signo Serpens · Diosa Ménfirum",
      festivals: {
        1: "⛓️ Decreto Supremo (se imponen leyes)",
        4: "⚖️ Juicio Inicial (juicios importantes)",
        8: "📜 Ley Absoluta (cambios legales)",
        12: "🔗 Control Total (orden social reforzado)",
        15: "🌕 Orden Lunar (disciplina máxima)",
        20: "⛓️ Dominio (autoridad absoluta)",
        28: "🔗 Juramento Eterno (promesas vinculantes)"
      }
    },
    {
      name: "DUODECAMBRE", icon: "🍃", deity: "Dios Yurfolk", zodiac: "Mes de la Naturaleza · Signo Arbor · Dios Yurfolk",
      festivals: {
        1: "✨ Nuevo Fénix",
        2: "🌿 Despertar Natural (la naturaleza se intensifica)",
        5: "🐾 Llamado Salvaje (animales migran)",
        7: "🌳 Crecimiento (plantas crecen rápidamente)",
        10: "🌱 Renovación (ciclos de vida se reinician)",
        15: "🌕 Luna Verde (energía natural aumenta)",
        22: "🐉 Unión de Criaturas (bestias cooperan)",
        27: "🌲 Espíritu del Bosque (conexión espiritual natural)"
      }
    },
    {
      name: "TREZERIUM", icon: "🎭", deity: "Diosa Aqua", zodiac: "Mes del Cambio · Signo Oceano · Diosa Aqua",
      festivals: {
        1: "☄️ Recuerdo del Origen (se estudia la historia del mundo)",
        4: "🌀 Eco Antiguo (energías del pasado emergen)",
        7: "✨ Resonancia (magia primordial activa)",
        10: "🌠 Visión Primordial (sueños proféticos)",
        15: "🌕 Luna Primigenia (energía antigua poderosa)",
        20: "💎 Fragmento Antiguo (reliquias aparecen)",
        25: "☄️ Cambio de Destino (eventos alteran el futuro)",
        28: "♾️ Cierre del Ciclo (fin del año y reinicio simbólico)"
      }
    }
  ];

  const ICONS_SVG = {
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    swords: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>`,
    disaster: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
    mishap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="M5 12l5 2 2 7M19 10l-5 4-4-2"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    anvil: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 7h16v3c0 2.2-1.8 4-4 4h-2v3h4v3H6v-3h4v-3H8c-2.2 0-4-1.8-4-4V7z"/></svg>`,
    compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor"/></svg>`,
    biohazard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 3a6 6 0 0 1 5.2 9M12 3a6 6 0 0 0-5.2 9M4.2 16.5a6 6 0 0 0 10.4 0M19.8 16.5a6 6 0 0 1-10.4 0"/></svg>`,
    temple: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7v2h20V7L12 2zm-7 9v7H3v2h18v-2h-2v-7h-2v7h-4v-7h-2v7H7v-7H5z"/></svg>`,
    revolution: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15 8 21 9 17 14 18 20 12 17 6 20 7 14 3 9 9 8 12 2"/></svg>`,
    migration: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    hearts: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 5.65-7 10-7 10z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    hand: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 8a1.5 1.5 0 0 0-1.5 1.5V13h-1V6.5a1.5 1.5 0 0 0-3 0V13h-1V5.5a1.5 1.5 0 0 0-3 0V13h-1V7.5a1.5 1.5 0 0 0-3 0v8.2c0 3.48 2.82 6.3 6.3 6.3h2.4c3.48 0 6.3-2.82 6.3-6.3V9.5A1.5 1.5 0 0 0 18 8z"/></svg>`,
    spiral: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 12c0-1.1.9-2 2-2 2.2 0 4 1.8 4 4 0 3.3-2.7 6-6 6-4.4 0-8-3.6-8-8 0-5.5 4.5-10 10-10 6.6 0 12 5.4 12 12"/></svg>`,
    tower: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 2v3h2V2h2v3h2V2h2v3h2V2h2v5l-2 2v11h2v2H5v-2h2V9L5 7V2h2z"/></svg>`,
    spirit: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9 9 0 0 0-9 9v11l3-2 3 2 3-2 3 2 3-2 3 2V11a9 9 0 0 0-9-9zm-3 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>`,
    skull: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C7.58 2 4 5.58 4 10c0 2.86 1.5 5.36 3.76 6.78L8 21h8l.24-4.22C18.5 15.36 20 12.86 20 10c0-4.42-3.58-8-8-8zm-3 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>`,
    coin: `<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="8" rx="8" ry="4"/><path d="M4 12v4c0 2.21 3.58 4 8 4s8-1.79 8-4v-4c0 2.21-3.58 4-8 4s-8-1.79-8-4z"/></svg>`,
    flask: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2v2h1v4.5L5.2 16.5C4.5 17.7 5.3 19 6.7 19h10.6c1.4 0 2.2-1.3 1.5-2.5L14 8.5V4h1V2H9z"/></svg>`,
    amphora: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2h6v2h-1v2.2c2.3.8 4 3 4 5.8 0 3.5-2.5 6.5-6 7v3H8v-3c-3.5-.5-6-3.5-6-7 0-2.8 1.7-5 4-5.8V4H9V2z"/></svg>`
  };

  const R20_CORNER_SEAL_SVG = `
    <svg viewBox="0 0 120 120" class="book-corner-d20-seal" title="Crónicas de Hummun — D20">
      <defs>
        <linearGradient id="pageD20CornerGrad" x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stop-color="#6d28d9"/>
          <stop offset="52%" stop-color="#c026d3"/>
          <stop offset="100%" stop-color="#9333ea"/>
        </linearGradient>
      </defs>
      <polygon points="60,5 108,32 108,88 60,115 12,88 12,32" fill="url(#pageD20CornerGrad)"/>
      <polygon points="60,21 93,40 93,80 60,99 27,80 27,40" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="60,21 80,48 40,48" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="40,48 80,48 60,82" fill="#ffffff" stroke="#a21caf" stroke-width="2" stroke-linejoin="round"/>
      <line x1="60" y1="21" x2="60" y2="48" stroke="#ffffff" stroke-width="2.4"/>
      <line x1="27" y1="40" x2="40" y2="48" stroke="#ffffff" stroke-width="2.4"/>
      <line x1="93" y1="40" x2="80" y2="48" stroke="#ffffff" stroke-width="2.4"/>
      <line x1="27" y1="80" x2="60" y2="82" stroke="#ffffff" stroke-width="2.4"/>
      <line x1="93" y1="80" x2="60" y2="82" stroke="#ffffff" stroke-width="2.4"/>
      <line x1="40" y1="48" x2="60" y2="82" stroke="#ffffff" stroke-width="2"/>
      <line x1="80" y1="48" x2="60" y2="82" stroke="#ffffff" stroke-width="2"/>
      <line x1="60" y1="82" x2="60" y2="99" stroke="#ffffff" stroke-width="2.4"/>
      <text x="60" y="69" text-anchor="middle" fill="#86198f" font-family="Inter, system-ui, sans-serif" font-size="21" font-weight="900">20</text>
    </svg>
  `;

  function getSvgIcon(key) {
    return ICONS_SVG[key] || ICONS_SVG.sun;
  }

  function formatParagraphs(text) {
    return String(text || "")
      .split(/\n\s*\n/)
      .map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  function formatDateArrow(label) {
    return String(label || "").replace(/>/g, `<span class="tl-arrow">&rsaquo;</span>`);
  }

  function renderSideNav() {
    const dockList = document.getElementById("eraNavItems");
    const eras = window.HUMMUN_ERAS || [];

    if (dockList) {
      dockList.innerHTML = `
        <button type="button" class="era-nav-btn ${selectedEraId === "all" ? "active" : ""}"
          style="--era-accent: #38bdf8;"
          onclick="window.HummunHistoria.selectEra('all')">
          <span class="era-dot" style="background:#38bdf8;"></span>
          <span class="era-label">Todas las Eras</span>
        </button>
        ${eras.map(er => `
          <button type="button" class="era-nav-btn ${selectedEraId === er.id ? "active" : ""}"
            style="--era-accent: ${er.accent};"
            onclick="window.HummunHistoria.selectEra('${er.id}')">
            <span class="era-dot" style="background:${er.accent};"></span>
            <span class="era-label">${er.name.replace("La ", "").replace(" y Gran Guerra Mágica", "")}</span>
          </button>
        `).join("")}
      `;
    }
  }

  function getFilteredEvents() {
    const q = (document.getElementById("historiaSearch")?.value || "").trim().toLowerCase();
    return (window.HISTORIA_HUMMUN || []).filter(ev => {
      const matchEra = selectedEraId === "all" || ev.eraId === selectedEraId;
      const matchType =
        selectedType === "all" ||
        (selectedType === "war" && (ev.type === "war" || ev.type === "battle" || ev.type === "revolution")) ||
        (selectedType === "celestial" && (ev.type === "celestial" || ev.type === "metaphysical" || ev.type === "supernatural")) ||
        (selectedType === "campaign" && ev.type === "campaign") ||
        (selectedType === "era" && ev.type === "era");
      const matchQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.era.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.dateLabel.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q);
      return matchEra && matchType && matchQuery;
    });
  }

  function renderRightEventRail(list) {
    const railList = document.getElementById("rightEventRailList");
    if (!railList) return;

    if (!list.length) {
      railList.innerHTML = `<div style="font-size:0.75rem; color:var(--text-muted); padding:0.5rem;">Sin eventos.</div>`;
      return;
    }

    railList.innerHTML = list.map(ev => {
      const isSelected = currentMode === "codex" && ev.id === activeCodexEventId;
      return `
        <button type="button" class="right-event-item ${isSelected ? "active" : ""}"
          onclick="window.HummunHistoria.jumpToEvent('${ev.id}')" title="Año ${ev.yearStart}: ${ev.title}">
          <span class="right-event-year">Año ${ev.yearStart}</span>
          <span class="right-event-title">${ev.title}</span>
        </button>
      `;
    }).join("");
  }

  function renderAnvilTimeline(list) {
    const container = document.getElementById("timelineViewport");
    if (!list.length) {
      container.innerHTML = `<div class="empty-state">No se encontraron acontecimientos con esos filtros.</div>`;
      return;
    }

    let sideToggle = 0;
    const itemsHtml = list.map(ev => {
      if (ev.type === "era") {
        return `
          <article id="${ev.id}" class="wa-era-card">
            <div class="wa-era-badge">${getSvgIcon(ev.icon)}</div>
            <div class="wa-era-dates">${formatDateArrow(ev.dateLabel)}</div>
            <h3 class="wa-era-title">${ev.title}</h3>
            <div class="wa-era-cat">${ev.category}</div>
            <div class="wa-era-body">${formatParagraphs(ev.summary)}</div>
          </article>
        `;
      }

      const side = sideToggle % 2 === 0 ? "right" : "left";
      sideToggle++;
      const colorClass = `wa-color-${ev.color || "gold"}`;

      return `
        <div id="${ev.id}" class="wa-row wa-${side} ${colorClass}">
          <div class="wa-spine-node"></div>
          <article class="wa-card">
            <div class="wa-card-top">
              <div class="wa-dates">${formatDateArrow(ev.dateLabel)}</div>
              <div class="wa-icon-circle">${getSvgIcon(ev.icon)}</div>
            </div>
            <h4 class="wa-title">${ev.title}</h4>
            <div class="wa-cat">${ev.category}</div>
            <div class="wa-body">${formatParagraphs(ev.summary)}</div>
          </article>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="wa-parchment-board">
        <div class="wa-board-header">
          <h2>HISTORIA DE HUMMUN</h2>
          <span>Al principio de los tiempos</span>
          <div class="wa-chevron">&#8964;</div>
        </div>
        <div class="wa-timeline-axis">
          ${itemsHtml}
        </div>
      </div>
    `;
  }

  function detectMentionedDeities(text) {
    const found = [];
    FRACTAL_NAMES.forEach(name => {
      if (text.includes(name) && !found.includes(name)) found.push(name);
    });
    return found.length ? found : ["Aeiou", "Panteón Fractal"];
  }

  function getThreatTier(ev) {
    if (ev.type === "era") return { label: "Cambio de Era Mundial", cd: 10, color: "#c4b5fd" };
    if (ev.color === "red") return { label: "Cataclismo / Conflicto Divino", cd: 18, color: "#f87171" };
    if (ev.color === "gold") return { label: "Crónica Mayor de los Reinos", cd: 14, color: "#fde047" };
    return { label: "Registro Arcano / Intriga", cd: 12, color: "#38bdf8" };
  }

  function renderCodexTimeline(list) {
    const container = document.getElementById("timelineViewport");
    if (!list.length) {
      container.innerHTML = `<div class="empty-state">No se encontraron acontecimientos con esos filtros.</div>`;
      return;
    }

    if (!activeCodexEventId || !list.some(e => e.id === activeCodexEventId)) {
      activeCodexEventId = list[0].id;
    }

    const currentIdx = list.findIndex(e => e.id === activeCodexEventId);
    const activeEv = list[currentIdx];
    const prevEv = currentIdx > 0 ? list[currentIdx - 1] : null;
    const nextEv = currentIdx < list.length - 1 ? list[currentIdx + 1] : null;

    const deities = detectMentionedDeities(activeEv.summary + " " + activeEv.title);
    const tier = getThreatTier(activeEv);

    container.innerHTML = `
      <div class="dnd-tome-wrapper">
        <div class="grimoire-3d-scene" id="grimoireScene">
          <div id="turningLeaf" class="grimoire-turning-leaf"></div>

          <div class="grimoire-open-book">
            <div class="book-spine-shadow"></div>

            <div class="book-page book-page-left">
              <div class="book-page-header">
                <span>${activeEv.era}</span>
                <span>Folio ${currentIdx * 2 + 1}</span>
              </div>

              <div class="book-seal-emblem">
                ${getSvgIcon(activeEv.icon)}
              </div>

              <div class="book-year-tag">Año ${formatDateArrow(activeEv.dateLabel)}</div>
              <h2 class="book-chapter-title">${activeEv.title}</h2>

              <div class="book-dnd-statbox">
                <div><b>Clasificación:</b> ${activeEv.category}</div>
                <div><b>Magnitud Planar:</b> <span style="color:${tier.color}; font-weight:700;">${tier.label}</span></div>
                <div style="margin-top:0.5rem;">
                  <b>Fractales y Figuras Clave:</b>
                  <div class="book-tags-wrap">
                    ${deities.map(d => `<span class="book-entity-chip">${d}</span>`).join("")}
                  </div>
                </div>
              </div>

              <div class="book-dice-panel">
                <div style="font-size:0.84rem; font-weight:800; color:#fde047; margin-bottom:0.55rem;">
                  Check de Inteligencia (Historia / Arcana) — CD ${tier.cd}
                </div>
                <button type="button" class="btn btn-lavender" style="width:100%; padding:0.55rem; font-size:0.82rem;"
                  onclick="window.HummunHistoria.roll3dDiceCheck(${tier.cd}, '${activeEv.title.replace(/'/g, "")}', '${deities.join(", ")}')">
                  🎲 Tirar el check
                </button>
                <div id="loreCheckResult" class="book-lore-output hidden"></div>
              </div>
            </div>

            <div class="book-page book-page-right">
              <div>
                <div class="book-page-header">
                  <span>Archivo del Levituario</span>
                  <span>Folio ${currentIdx * 2 + 2}</span>
                </div>

                <div class="book-prose-content">
                  ${formatParagraphs(activeEv.summary)}
                </div>
              </div>

              <div class="book-right-bottom">
                <div class="book-turn-controls">
                  <button type="button" class="btn btn-outline" style="font-size:0.75rem; padding:0.45rem 0.85rem;"
                    ${!prevEv ? "disabled style='opacity:0.35; pointer-events:none;'" : ""}
                    onclick="window.HummunHistoria.turnBookTo('${prevEv ? prevEv.id : ""}', 'prev')">
                    &larr; Página Anterior
                  </button>

                  <button type="button" class="btn btn-neon-outline" style="font-size:0.75rem; padding:0.45rem 0.85rem;"
                    ${!nextEv ? "disabled style='opacity:0.35; pointer-events:none;'" : ""}
                    onclick="window.HummunHistoria.turnBookTo('${nextEv ? nextEv.id : ""}', 'next')">
                    Pasar Página &rarr;
                  </button>
                </div>

                ${R20_CORNER_SEAL_SVG}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function turnBookTo(eventId, direction = "next") {
    if (!eventId || isTurningPage || eventId === activeCodexEventId) return;
    const leaf = document.getElementById("turningLeaf");
    if (!leaf) {
      activeCodexEventId = eventId;
      renderHistoria();
      return;
    }

    isTurningPage = true;
    leaf.className = `grimoire-turning-leaf active ${direction === "prev" ? "flip-prev" : "flip-next"}`;

    setTimeout(() => {
      activeCodexEventId = eventId;
      renderHistoria();
      isTurningPage = false;
    }, 440);
  }

  function roll3dDiceCheck(dc, title, deitiesStr) {
    const box = document.getElementById("loreCheckResult");
    if (!box) return;
    box.classList.add("hidden");

    if (!window.HummunDice3D) return;

    window.HummunDice3D.roll({
      count: 2,
      mod: 5,
      dc,
      label: `Check de Inteligencia — ${title}`,
      onSettled: ({ rolls, d20, total, success, isCrit, isFumble }) => {
        box.classList.remove("hidden");
        box.innerHTML = success
          ? `<span style="color:#34d399; font-weight:800;">[${rolls.join(", ")} &rarr; ${d20} + 5 = ${total} vs CD ${dc} — ${isCrit ? "¡ÉXITO CRÍTICO!" : "¡ÉXITO!"}]</span>
             <p style="margin:0.3rem 0 0 0;">Conexión lograda con <b>${deitiesStr}</b> en <i>"${title}"</i>.</p>`
          : `<span style="color:#f87171; font-weight:800;">[${rolls.join(", ")} &rarr; ${d20} + 5 = ${total} vs CD ${dc} — ${isFumble ? "¡PIFIA!" : "FALLO"}]</span>
             <p style="margin:0.3rem 0 0 0;">No se logró descifrar el detalle oculto de este registro.</p>`;
      }
    });
  }

  function getMoonPhaseHtml(day) {
    const phase = day % 8;
    if (phase === 1 || phase === 2) return `<span title="Luna Nueva">🌑</span>`;
    if (phase === 3 || phase === 4) return `<span title="Cuarto Creciente">🌓</span>`;
    if (phase === 5 || phase === 6) return `<span title="Luna Llena">🌕</span>`;
    return `<span title="Cuarto Menguante">🌗</span>`;
  }

  function renderCalendarModalContent() {
    const body = document.getElementById("calendarDynamicBody");
    if (!body) return;

    const m = CALENDAR_MONTHS[activeCalendarMonthIdx] || CALENDAR_MONTHS[0];
    const dayColors = ["#22c55e", "#3b82f6", "#ef4444", "#cbd5e1", "#94a3b8", "#f97316", "#a855f7"];

    const monthTabsHtml = CALENDAR_MONTHS.map((item, idx) => `
      <button type="button" class="cal-tab-pill ${idx === activeCalendarMonthIdx ? "active" : ""}"
        onclick="window.HummunHistoria.setCalendarMonth(${idx})">
        ${idx + 1}. ${item.name}
      </button>
    `).join("");

    let cellsHtml = "";
    for (let d = 1; d <= 28; d++) {
      const colIdx = (d - 1) % 7;
      const numColor = dayColors[colIdx];
      const hasFest = !!m.festivals[d];
      cellsHtml += `
        <div class="cal-day-cell ${hasFest ? "has-fest" : ""}" title="${hasFest ? m.festivals[d] : `Día ${d} de ${m.name}`}">
          <div class="cal-day-num" style="color:${numColor};">${d}</div>
          <div class="cal-day-icons">
            ${getMoonPhaseHtml(d)}
            ${hasFest ? `<span>🎉</span>` : ""}
          </div>
        </div>
      `;
    }

    const festListHtml = Object.keys(m.festivals).map(dayKey => {
      const d = Number(dayKey);
      const weekdayName = CALENDAR_WEEKDAYS[(d - 1) % 7].name;
      return `<li>📅 <b>${d} - ${weekdayName}:</b> ${m.festivals[d]}</li>`;
    }).join("");

    body.innerHTML = `
      <div class="cal-month-selector-bar">
        ${monthTabsHtml}
      </div>

      <div class="cal-sheet-header">
        <button type="button" class="btn btn-outline" style="padding:0.4rem 0.75rem;"
          onclick="window.HummunHistoria.stepCalendarMonth(-1)">&lsaquo; Anterior</button>

        <div style="text-align:center;">
          <div style="font-size:0.78rem; color:#94a3b8; font-weight:700;">Calendario · Mes ${activeCalendarMonthIdx + 1} de 13</div>
          <h2 style="font-family:Georgia,serif; font-size:1.75rem; color:#ffffff; margin:0.15rem 0;">
            ${m.icon} ${m.name}
          </h2>
          <div style="font-size:0.88rem; color:#38bdf8; font-weight:700;">📅 Año 6050re</div>
          <div style="font-size:0.8rem; color:#cbd5e1; font-style:italic; margin-top:0.15rem;">${m.zodiac}</div>
        </div>

        <button type="button" class="btn btn-outline" style="padding:0.4rem 0.75rem;"
          onclick="window.HummunHistoria.stepCalendarMonth(1)">Siguiente &rsaquo;</button>
      </div>

      <div class="cal-grid-frame">
        <div class="cal-weekdays-header">
          ${CALENDAR_WEEKDAYS.map(w => `<div style="background:${w.color};" title="${w.name}: ${w.arkano}">${w.name}</div>`).join("")}
        </div>
        <div class="cal-days-grid">
          ${cellsHtml}
        </div>
      </div>

      <div class="cal-festivals-box">
        <h4>🎉 Festividades de ${m.name}</h4>
        <ul>${festListHtml}</ul>
        <div class="cal-lunar-legend" style="margin-top:0.9rem;">
          <b style="color:#fde047;">🌟 Los 7 días y sus Arkanos:</b><br/>
          ${CALENDAR_WEEKDAYS.map(w => `<b>${w.name}</b> (${w.arkano})`).join(" &bull; ")}
        </div>
        <div class="cal-lunar-legend">
          🌑 Luna Nueva &bull; 🌓 Cuarto Creciente &bull; 🌕 Luna Llena &bull; 🌗 Cuarto Menguante &bull; 🎉 Festividad Sagrada
        </div>
      </div>
    `;
  }

  function setCalendarMonth(idx) {
    activeCalendarMonthIdx = (idx + 13) % 13;
    renderCalendarModalContent();
  }

  function stepCalendarMonth(delta) {
    setCalendarMonth(activeCalendarMonthIdx + delta);
  }

  function renderHistoria() {
    renderSideNav();
    const list = getFilteredEvents();
    const countBadge = document.getElementById("historiaCountBadge");
    if (countBadge) countBadge.textContent = `${list.length} registros`;

    renderRightEventRail(list);

    if (currentMode === "anvil") {
      renderAnvilTimeline(list);
    } else {
      renderCodexTimeline(list);
    }
  }

  function switchTimelineMode(mode) {
    currentMode = mode;
    const btnAnvil = document.getElementById("btnModeAnvil");
    const btnCodex = document.getElementById("btnModeCodex");
    if (btnAnvil && btnCodex) {
      btnAnvil.classList.toggle("active", mode === "anvil");
      btnCodex.classList.toggle("active", mode === "codex");
    }
    renderHistoria();
  }

  function selectEra(eraId) {
    selectedEraId = eraId;
    renderHistoria();
  }

  function selectCategoryFilter(type) {
    selectedType = type;
    renderHistoria();
  }

  function jumpToEvent(eventId) {
    if (!eventId) return;

    if (currentMode === "codex") {
      activeCodexEventId = eventId;
      renderHistoria();
    } else {
      renderHistoria();
      setTimeout(() => {
        const el = document.getElementById(eventId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("wa-highlight-flash");
          setTimeout(() => el.classList.remove("wa-highlight-flash"), 1600);
        }
      }, 60);
    }
  }

  function openCalendarModal() {
    const modal = document.getElementById("calendarModal");
    if (modal) {
      renderCalendarModalContent();
      modal.style.display = "grid";
    }
  }

  function closeCalendarModal() {
    const modal = document.getElementById("calendarModal");
    if (modal) modal.style.display = "none";
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeCalendarModal();
    if (currentMode !== "codex" || document.activeElement.tagName === "INPUT") return;
    const list = getFilteredEvents();
    const idx = list.findIndex(ev => ev.id === activeCodexEventId);
    if (e.key === "ArrowRight" && idx >= 0 && idx < list.length - 1) {
      turnBookTo(list[idx + 1].id, "next");
    } else if (e.key === "ArrowLeft" && idx > 0) {
      turnBookTo(list[idx - 1].id, "prev");
    }
  });

  window.HummunHistoria = {
    renderHistoria,
    switchTimelineMode,
    selectEra,
    selectCategoryFilter,
    jumpToEvent,
    turnBookTo,
    roll3dDiceCheck,
    openCalendarModal,
    closeCalendarModal,
    setCalendarMonth,
    stepCalendarMonth
  };

  document.addEventListener("DOMContentLoaded", renderHistoria);
})();