window.HUMMUN_MAP_DATA = {
  worldMapUrl: "img/hummun-mapa.png",
  worldTitle: "Mapa Mundi de Hummun",

  locations: [
    {
      id: "domus",
      name: "Domus",
      type: "Región Central",
      icon: "🏛️",
      x: 50.2,
      y: 34.5,
      // Forma aproximada de la frontera en porcentaje (0–100)
      polygon: [
        [45.5, 31.5], [50.0, 29.8], [55.2, 31.5],
        [56.2, 35.8], [52.8, 39.2], [47.2, 39.0], [44.8, 35.5]
      ],
      zoomScale: 2.35,
      description: "Punto de referencia central de Hummun. Haz clic para acercarte o abrir su sub-mapa regional.",
      previewImage: "img/hummun-mapa.png",
      regionMapUrl: "https://drive.google.com/file/d/18uBav0wH_lHc4rGhYpWY1z2LhM2Ujtz7/view?usp=drive_link",
      regionTitle: "Vista Regional de Domus",
      wikiUrl: "Wiki/articulo.html?id=aeiou"
    },
    {
      id: "yingen",
      name: "Yingen",
      type: "Continente Occidental",
      icon: "🌲",
      x: 18.0,
      y: 34.0,
      polygon: [
        [3.5, 19.5], [16.5, 16.5], [27.0, 23.0], [32.5, 32.0],
        [28.5, 42.5], [21.0, 44.5], [12.5, 46.5], [2.5, 42.0]
      ],
      zoomScale: 2.0,
      description: "Región de prueba con frontera poligonal transparente.",
      previewImage: "img/hummun-mapa.png"
    },
    {
      id: "talowelin",
      name: "Talówelin",
      type: "Región Occidental",
      icon: "⚔️",
      x: 11.5,
      y: 54.0,
      polygon: [
        [2.0, 43.0], [16.0, 46.0], [21.5, 52.0],
        [18.0, 62.0], [8.5, 65.5], [2.0, 59.0]
      ],
      zoomScale: 2.2,
      description: "Región costera occidental.",
      previewImage: "img/hummun-mapa.png"
    },
    {
      id: "latgosine",
      name: "Latgosine",
      type: "Región Sur-Occidental",
      icon: "🌿",
      x: 22.0,
      y: 65.0,
      polygon: [
        [11.0, 63.0], [24.0, 59.5], [32.0, 67.0],
        [35.0, 77.0], [28.0, 82.0], [16.0, 75.5]
      ],
      zoomScale: 2.2,
      description: "Región de bosques y ríos al sur de Talówelin.",
      previewImage: "img/hummun-mapa.png"
    },
    {
      id: "yanfiros",
      name: "Yánfiros",
      type: "Región Nor-Oriental",
      icon: "🔥",
      x: 84.0,
      y: 33.0,
      polygon: [
        [70.0, 22.0], [82.0, 17.5], [96.5, 22.0],
        [96.0, 40.5], [84.0, 43.5], [71.5, 39.5]
      ],
      zoomScale: 2.1,
      description: "Tierras septentrionales del continente oriental.",
      previewImage: "img/hummun-mapa.png"
    },
    {
      id: "numorik",
      name: "Númorik",
      type: "Región Oriental",
      icon: "🛡️",
      x: 83.0,
      y: 47.0,
      polygon: [
        [70.5, 40.5], [85.0, 42.5], [95.0, 44.0],
        [95.5, 58.0], [84.0, 61.5], [72.0, 55.0]
      ],
      zoomScale: 2.1,
      description: "Región central del este.",
      previewImage: "img/hummun-mapa.png"
    },
    {
      id: "driminalia",
      name: "Driminalia",
      type: "Región Sur-Oriental",
      icon: "🏔️",
      x: 78.0,
      y: 74.0,
      polygon: [
        [66.0, 64.0], [82.0, 62.0], [92.5, 68.5],
        [89.0, 82.0], [74.0, 86.0], [63.0, 77.0]
      ],
      zoomScale: 2.1,
      description: "Región montañosa y fría del sur oriental.",
      previewImage: "img/hummun-mapa.png"
    }
  ]
};