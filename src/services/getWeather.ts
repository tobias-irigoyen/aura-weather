// src/services/getWeather.ts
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
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
};

export type CityWeather = Location & {
  current: WeatherCurrent;
  daily: WeatherDaily;
};

/** Lo justo para una tarjeta chica: temperatura e ícono. */
export type CitySummary = {
  city: string;
  country: string;
  temperature: number;
  weatherCode: number;
  isDay: boolean;
};

type GeocodingResponse = {
  results?: {
    name: string;
    country?: string;
    country_code?: string;
    latitude: number;
    longitude: number;
  }[];
};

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
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// La API actualiza el clima actual cada 15 minutos: pedirlo más seguido no trae nada nuevo
const WEATHER_TTL = 10 * 60 * 1000;

/** La búsqueda funcionó, pero no hay ninguna ciudad con ese nombre. */
export class CityNotFoundError extends Error {
  constructor(city: string) {
    super(`City not found: ${city}`);
    this.name = "CityNotFoundError";
  }
}

/** Mensaje para mostrar según lo que haya fallado. */
export const getErrorMessage = (error: unknown): string =>
  error instanceof CityNotFoundError
    ? "This city does not exist"
    : "The weather service is not responding. Please try again.";

// 🔹 1. Obtener coordenadas + país
// Una ciudad no cambia de lugar, así que sus coordenadas se guardan en el navegador
// y se piden una sola vez.

const LOCATIONS_KEY = "city-locations";

// Las ciudades populares de la Home ya vienen resueltas
const defaultLocations: Record<string, Location> = {
  paris: { city: "Paris", country: "France", countryCode: "FR", latitude: 48.85341, longitude: 2.3488 },
  dubai: { city: "Dubai", country: "United Arab Emirates", countryCode: "AE", latitude: 25.07725, longitude: 55.30927 },
  kyoto: { city: "Kyoto", country: "Japan", countryCode: "JP", latitude: 35.02107, longitude: 135.75385 },
  london: { city: "London", country: "United Kingdom", countryCode: "GB", latitude: 51.50853, longitude: -0.12574 },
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

const getLocation = async (city: string): Promise<Location> => {
  const key = toKey(city);
  const saved = locations.get(key);
  if (saved) return saved;

  // La API no busca con menos de 2 letras
  if (key.length < 2) throw new CityNotFoundError(city);

  const params = new URLSearchParams({ name: city.trim(), count: "1" });
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`);

  const result = data.results?.[0];
  if (!result) throw new CityNotFoundError(city);

  const location = {
    city: result.name,
    country: result.country ?? "",
    countryCode: result.country_code ?? "",
    latitude: result.latitude,
    longitude: result.longitude,
  };
  saveLocation(key, location);

  // También con su nombre oficial: si se busca "nueva york", "New York" ya queda resuelta
  const officialKey = toKey(location.city);
  if (!locations.has(officialKey)) saveLocation(officialKey, location);

  return location;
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
