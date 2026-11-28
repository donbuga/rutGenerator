// Nacidos vivos observados, INE (2024 y 2025 provisionales).
export const annualBirths = [
  [2010, 250643], [2011, 247358], [2012, 243635], [2013, 242005],
  [2014, 250997], [2015, 244670], [2016, 231749], [2017, 219186],
  [2018, 221731], [2019, 210188], [2020, 194978], [2021, 177273],
  [2022, 189303], [2023, 174057], [2024, 154441], [2025, 146446],
] as const;

// El RSH identifica el millón en uso, sin publicar un correlativo exacto.
export const runReference = { year: 2025 + 251 / 365, min: 28000000, max: 28999999 };

export const rutAgeSources = [
  { name: 'Registro Social de Hogares · RUN y enrolamiento (09-09-2025)', url: 'https://www.registrosocial.gob.cl/docs/Infografia_Runes_y_Enrolamiento.pdf' },
  { name: 'INE · Anuario de Estadísticas Vitales 2022, tabla 1', url: 'https://www.ine.gob.cl/docs/default-source/nacimientos-matrimonios-y-defunciones/publicaciones-y-anuarios/anuarios-de-estad%C3%ADsticas-vitales/anuario-de-estad%C3%ADsticas-vitales-2022.pdf' },
  { name: 'INE · Nacimientos observados de 2023', url: 'https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/05/27/estad%C3%ADsticas-vitales-cifras-provisionales-2025-confirman-que-los-nacimientos-en-chile-disminuyeron-un-46-9-en-32-a%C3%B1os' },
  { name: 'INE · Cifras provisionales 2024–2025', url: 'https://www.ine.gob.cl/docs/default-source/nacimientos-matrimonios-y-defunciones/publicaciones-y-anuarios/anuarios-de-estad%C3%ADsticas-vitales/estad%C3%ADsticas-vitales-cifras-provisionales-2025.pdf' },
  { name: 'ChileAtiende · Inscripción de nacimiento', url: 'https://www.chileatiende.gob.cl/fichas/3394-inscripcion-de-nacimiento' },
] as const;
