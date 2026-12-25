// src/services/getWeather.ts
import { i18n, type Locale } from "../i18n";
import { ApiError, getJson } from "./apiClient";

// 🔹 TYPES
export type WeatherCurrent = {
  temperature: number;
  weatherCode: number;
  isDay: boolean;
  humidity: number;
  windSpeed: number;
  pressure: number;
};

export type WeatherDaily = {
  time: string[];
  tempMax: number[];
  tempMin: number[];
  weatherCode: number[];
  // En porcentaje. Null si la API no tiene el dato para ese día
  rainChance: (number | null)[];
};

type Location = {
  // Nombre en inglés. Identifica a la ciudad en favoritos, historial y URL
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  id?: number;
  // Nombre en otros idiomas, a medida que hacen falta
  names?: Partial<Record<Locale, string>>;
};

export type CityWeather = Location & {
  current: WeatherCurrent;
  daily: WeatherDaily;
};

/** Lo justo para una tarjeta chica: temperatura e ícono. */
export type CitySummary = {
  city: string;
  country: string;
  countryCode: string;
  temperature: number;
  weatherCode: number;
  isDay: boolean;
};

/** Una ciudad tal como la devuelve el buscador de Open-Meteo. */
export type CitySuggestion = {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  feature_code?: string;
  population?: number;
  latitude: number;
  longitude: number;
  // El idioma en que se la encontró: "Londres" (es) es la misma ciudad que "London" (en)
  language?: string;
};

type GeocodingResponse = { results?: CitySuggestion[] };

type SummaryResponse = {
  current: { temperature_2m: number; weather_code: number; is_day: number };
};

type ForecastResponse = {
  current: {
    temperature_2m: number;
    weather_code: number;
    is_day: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    pressure_msl: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    precipitation_probability_max: (number | null)[];
  };
};

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const CITY_URL = "https://geocoding-api.open-meteo.com/v1/get";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// La API actualiza el clima actual cada 15 minutos: pedirlo más seguido no trae nada nuevo
const WEATHER_TTL = 10 * 60 * 1000;
// Los nombres de las ciudades casi no cambian
const CITIES_TTL = 60 * 60 * 1000;
const MAX_SUGGESTIONS = 6;

// La API solo encuentra los nombres del idioma que se le pide: en inglés, "Londres" es la de
// Catamarca. Por eso se busca en inglés, en español y en el idioma del navegador
const APP_LANGUAGE = "en";
// Primero va el idioma elegido, que es en el que se muestran las sugerencias.
const getSearchLanguages = () =>
  [
    ...new Set([
      i18n.global.locale.value,
      APP_LANGUAGE,
      "es",
      ...navigator.languages.map((tag) => tag.split("-")[0].toLowerCase()),
    ]),
  ].slice(0, 3);

/** La búsqueda funcionó, pero no hay ninguna ciudad con ese nombre. */
export class CityNotFoundError extends Error {
  constructor(city: string) {
    super(`City not found: ${city}`);
    this.name = "CityNotFoundError";
  }
}

/** Clave del texto para mostrar según lo que haya fallado. */
export const getErrorKey = (error: unknown): string =>
  error instanceof CityNotFoundError
    ? "errors.cityNotFound"
    : "errors.service";

// 🔹 1. Obtener coordenadas + país
// Una ciudad no cambia de lugar, así que sus coordenadas se guardan en el navegador
// y se piden una sola vez.

// La versión cambia cuando lo guardado deja de servir (la 2 no tenía el id)
const LOCATIONS_KEY = "city-locations-v3";

// Las ciudades populares de la Home ya vienen resueltas
const defaultLocations: Record<string, Location> = {
  paris: { city: "Paris", country: "France", countryCode: "FR", latitude: 48.85341, longitude: 2.3488, names: { es: "París" } },
  dubai: { city: "Dubai", country: "United Arab Emirates", countryCode: "AE", latitude: 25.07725, longitude: 55.30927, names: { es: "Dubái" } },
  kyoto: { city: "Kyoto", country: "Japan", countryCode: "JP", latitude: 35.02107, longitude: 135.75385, names: { es: "Kioto" } },
  london: { city: "London", country: "United Kingdom", countryCode: "GB", latitude: 51.50853, longitude: -0.12574, names: { es: "Londres" } },
};

const readLocations = (): Record<string, Location> => {
  try {
    return JSON.parse(localStorage.getItem(LOCATIONS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

const locations = new Map(Object.entries({ ...defaultLocations, ...readLocations() }));

const saveLocation = (key: string, location: Location) => {
  locations.set(key, location);
  try {
    localStorage.setItem(LOCATIONS_KEY, JSON.stringify(Object.fromEntries(locations)));
  } catch {
    // Sin espacio o sin permiso para guardar: queda en memoria hasta recargar
  }
};

// "New York", "new-york" (en la URL) y " new  york " son la misma búsqueda
const toKey = (city: string) => city.toLowerCase().replace(/[-\s]+/g, " ").trim();

// Para comparar nombres: "Île-de-France" e "ile de france" son iguales
const normalize = (value: string) =>
  toKey(value.normalize("NFD").replace(/\p{Diacritic}/gu, ""));

const searchIn = async (language: string, name: string, count: number): Promise<CitySuggestion[]> => {
  const params = new URLSearchParams({ name: name.trim(), count: String(count), language });
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, CITIES_TTL);

  // La API también devuelve países, aeropuertos o montañas. PPL son los lugares poblados
  return (data.results ?? [])
    .filter(({ feature_code }) => feature_code?.startsWith("PPL") ?? true)
    .map((city) => ({ ...city, language }));
};

/**
 * Ciudades cuyo nombre empieza con el texto, en cualquiera de los idiomas, de la más a la
 * menos probable. También acepta "Paris, Texas".
 */
const findCities = async (text: string, count = 20): Promise<CitySuggestion[]> => {
  const responses = await Promise.allSettled(
    getSearchLanguages().map((language) => searchIn(language, text, count))
  );
  // Si falla un idioma, alcanza con los demás
  const found = responses.flatMap((response) => (response.status === "fulfilled" ? [response.value] : []));
  if (!found.length) throw (responses[0] as PromiseRejectedResult).reason;

  // La misma ciudad puede venir en varios idiomas: queda el primero, que es el elegido
  const unique = new Map<number, CitySuggestion>();
  for (const city of found.flat()) if (!unique.has(city.id)) unique.set(city.id, city);

  // Primero las más pobladas. El nombre exacto suma, pero no tanto como para que un pueblo
  // llamado "Lon" le gane a London
  const name = normalize(text.split(",")[0]);
  const getScore = (city: CitySuggestion) =>
    (city.population ?? 0) * (normalize(city.name) === name ? 20 : 1);
  return [...unique.values()].sort((a, b) => getScore(b) - getScore(a));
};

const getCityById = async (id: number, language: string): Promise<CitySuggestion> => {
  const params = new URLSearchParams({ id: String(id), language });
  const city = await getJson<CitySuggestion>(`${CITY_URL}?${params}`, CITIES_TTL);
  return { ...city, language };
};

/** La misma ciudad en otro idioma. Las que se guardan van siempre en inglés. */
const translate = async (city: CitySuggestion, language: string = APP_LANGUAGE): Promise<CitySuggestion> =>
  !city.language || city.language === language ? city : getCityById(city.id, language);

/**
 * Sugerencias para mostrar mientras se escribe, sin repetir las que se verían iguales. Van en el
 * idioma elegido, aunque se haya escrito en otro: en español, "london" sugiere "Londres".
 */
export const searchCities = async (text: string): Promise<CitySuggestion[]> => {
  const language = i18n.global.locale.value;
  const cities = (await findCities(text)).slice(0, MAX_SUGGESTIONS + 2);
  const translated = await Promise.all(cities.map((city) => translate(city, language).catch(() => city)));

  const unique = new Map<string, CitySuggestion>();
  for (const city of translated) {
    const id = [city.name, city.admin1, city.country].join("|");
    if (!unique.has(id)) unique.set(id, city);
  }
  return [...unique.values()].slice(0, MAX_SUGGESTIONS);
};

const toLocation = (result: CitySuggestion, city = result.name): Location => ({
  city,
  country: result.country ?? "",
  countryCode: result.country_code ?? "",
  latitude: result.latitude,
  longitude: result.longitude,
  id: result.id,
});

const isSamePlace = (a: Location, b: Location) =>
  a.countryCode === b.countryCode &&
  Math.abs(a.latitude - b.latitude) < 0.1 &&
  Math.abs(a.longitude - b.longitude) < 0.1;

/** Lo que distingue a una ciudad de otra con el mismo nombre: su región o, si se llama igual, su país. */
const getQualifier = ({ name, admin1, country }: CitySuggestion) =>
  (admin1 && normalize(admin1) !== normalize(name) ? admin1 : country) ?? "";

/**
 * Guarda una ciudad elegida y devuelve el nombre con el que se la identifica en toda la app.
 * "Paris" es la de Francia; la otra queda como "Paris, Texas", para que no se mezclen en
 * favoritos, en el historial ni en la URL.
 */
export const saveCity = async (selected: CitySuggestion): Promise<string> => {
  const result = await translate(selected);
  const main = await getLocation(result.name).catch((error) => {
    if (error instanceof CityNotFoundError) return null;
    throw error;
  });

  const location = toLocation(result);
  if (main && isSamePlace(main, location)) return main.city;

  const qualifier = getQualifier(result);
  if (main && qualifier) location.city = `${result.name}, ${qualifier}`;

  saveLocation(toKey(location.city), location);
  return location.city;
};

const findQualified = async (city: string): Promise<CitySuggestion | undefined> => {
  const [match] = await findCities(city);
  if (match) return match;

  // La API compara la región de forma exacta, y en la URL los guiones se pierden
  const [name, qualifier] = city.split(",").map(normalize);
  const results = await findCities(name, 100);
  return results.find(
    (result) => normalize(result.name) === name && normalize(getQualifier(result)) === qualifier
  );
};

const getLocation = async (city: string): Promise<Location> => {
  const key = toKey(city);
  const saved = locations.get(key);
  if (saved) return saved;

  // La API no busca con menos de 2 letras
  if (key.length < 2) throw new CityNotFoundError(city);

  if (city.includes(",")) {
    const result = await findQualified(city);
    if (!result) throw new CityNotFoundError(city);

    const location = locations.get(toKey(await saveCity(result))) ?? toLocation(result);
    saveLocation(key, location);
    return location;
  }

  const [match] = await findCities(city);
  if (!match) throw new CityNotFoundError(city);

  // Si se la buscó con otro nombre ("londres", "nueva york"), se guarda también con el oficial
  const result = await translate(match);
  const isOfficialName = normalize(result.name) === normalize(city);
  const location = isOfficialName
    ? toLocation(result)
    : locations.get(toKey(await saveCity(result))) ?? toLocation(result);

  saveLocation(key, location);
  return location;
};

/** Nombre ya guardado de una ciudad en otro idioma, si está. */
export const getSavedCityName = (city: string, language: Locale): string | undefined =>
  locations.get(toKey(city))?.names?.[language];

/** Nombre de una ciudad en otro idioma. Se pide una sola vez y queda guardado. */
export const getCityNameIn = async (city: string, language: Locale): Promise<string> => {
  const location = await getLocation(city);
  const saved = location.names?.[language];
  if (saved) return saved;
  if (!location.id) return location.city;

  const translated = await getCityById(location.id, language);
  const qualifier = location.city.includes(",") ? getQualifier(translated) : "";
  const name = qualifier ? `${translated.name}, ${qualifier}` : translated.name;

  saveLocation(toKey(city), { ...location, names: { ...location.names, [language]: name } });
  return name;
};

// 🔹 2. Obtener clima completo de una ciudad (búsqueda y detalle)
export const getCityWeather = async (city: string): Promise<CityWeather> => {
  const location = await getLocation(city);

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,weather_code,is_day,relative_humidity_2m,wind_speed_10m,pressure_msl",
    daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
    forecast_days: "7",
    timezone: "auto",
  });
  const { current, daily } = await getJson<ForecastResponse>(
    `${FORECAST_URL}?${params}`,
    WEATHER_TTL
  );

  return {
    ...location,

    current: {
      temperature: current.temperature_2m,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      pressure: current.pressure_msl,
    },

    daily: {
      time: daily.time,
      tempMax: daily.temperature_2m_max,
      tempMin: daily.temperature_2m_min,
      weatherCode: daily.weather_code,
      rainChance: daily.precipitation_probability_max,
    },
  };
};

// 🔹 3. Obtener temperatura e ícono de varias ciudades (Home, favoritos e historial)
// Van todas en un solo pedido. El resultado respeta el orden de la lista, con null
// en las ciudades que no se pudieron encontrar.
const summaries = new Map<string, { data: CitySummary; expiresAt: number }>();

export const getCitySummaries = async (cities: string[]): Promise<(CitySummary | null)[]> => {
  const found = await Promise.all(
    cities.map((city) =>
      getLocation(city).catch((error) => {
        if (error instanceof CityNotFoundError || error instanceof ApiError) return null;
        throw error;
      })
    )
  );

  const getId = ({ latitude, longitude }: Location) => `${latitude},${longitude}`;
  const isFresh = (location: Location) =>
    (summaries.get(getId(location))?.expiresAt ?? 0) > Date.now();

  // Solo se piden las que faltan, y una vez cada una
  const missing = new Map<string, Location>();
  for (const location of found) {
    if (location && !isFresh(location)) missing.set(getId(location), location);
  }

  if (missing.size) {
    const list = [...missing.values()];
    const params = new URLSearchParams({
      latitude: list.map(({ latitude }) => latitude).join(","),
      longitude: list.map(({ longitude }) => longitude).join(","),
      current: "temperature_2m,weather_code,is_day",
    });
    const response = await getJson<SummaryResponse | SummaryResponse[]>(
      `${FORECAST_URL}?${params}`
    );

    // Con una sola ciudad, la API devuelve un objeto en lugar de una lista
    const results = Array.isArray(response) ? response : [response];
    list.forEach((location, index) => {
      const result = results[index];
      if (!result) return;

      summaries.set(getId(location), {
        data: {
          city: location.city,
          country: location.country,
          countryCode: location.countryCode,
          temperature: result.current.temperature_2m,
          weatherCode: result.current.weather_code,
          isDay: result.current.is_day === 1,
        },
        expiresAt: Date.now() + WEATHER_TTL,
      });
    });
  }

  return found.map((location) => (location && summaries.get(getId(location))?.data) ?? null);
};

/** Una sola ciudad. A diferencia de la lista, avisa con un error si no existe. */
export const getCitySummary = async (city: string): Promise<CitySummary> => {
  await getLocation(city);
  const [summary] = await getCitySummaries([city]);
  if (!summary) throw new ApiError(`There is no weather data for ${city}`);
  return summary;
};
