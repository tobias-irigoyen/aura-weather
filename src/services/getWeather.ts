// src/services/weather.ts

// 🔹 TYPES
export type WeatherCurrent = {
  temperature: number;
  weatherCode: number;
  humidity?: number;
  windSpeed?: number;
  pressure?: number;
};

export type WeatherHourly = {
  time: string[];
  temperature: number[];
  weatherCode: number[];
  humidity?: number[];
  windSpeed?: number[];
  pressure?: number[];
};

export type WeatherDaily = {
  time: string[];
  tempMax: number[];
  tempMin: number[];
  weatherCode: number[];
};

export type CityWeather = {
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  current: WeatherCurrent;
  hourly: WeatherHourly;
  daily: WeatherDaily;
};

// 🔹 1. Obtener coordenadas + país
const getCoordinates = async (city: string, countryCode?: string) => {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");

  url.searchParams.append("name", city);
  url.searchParams.append("count", "1");

  // 👉 opcional: filtrar por país si lo pasás
  if (countryCode) {
    url.searchParams.append("country", countryCode);
  }

  const res = await fetch(url.toString());
  const data = await res.json();

  if (!data.results?.length) {
    throw new Error(`City not found: ${city}`);
  }

  const result = data.results[0];

  return {
    latitude: result.latitude,
    longitude: result.longitude,
    name: result.name,
    country: result.country,
    countryCode: result.country_code,
  };
};

// 🔹 2. Obtener clima completo
export const getCityWeather = async (
  city: string
): Promise<CityWeather> => {
  const { latitude, longitude, name, country, countryCode } =
    await getCoordinates(city);

  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,weathercode,relativehumidity_2m,windspeed_10m,pressure_msl&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
  );

  const data = await res.json();

  return {
    city: name,
    country,
    countryCode,
    latitude,
    longitude,

    current: {
      temperature: data.current_weather.temperature,
      weatherCode: data.current_weather.weathercode,
      humidity: data.hourly.relativehumidity_2m?.[0], // Primer valor de humedad
      windSpeed: data.hourly.windspeed_10m?.[0],      // Primer valor de velocidad del viento
      pressure: data.hourly.pressure_msl?.[0],        // Primer valor de presión
    },

    hourly: {
      time: data.hourly.time,
      temperature: data.hourly.temperature_2m,
      weatherCode: data.hourly.weathercode,
      humidity: data.hourly.relativehumidity_2m,
      windSpeed: data.hourly.windspeed_10m,
      pressure: data.hourly.pressure_msl,
    },

    daily: {
      time: data.daily.time,
      tempMax: data.daily.temperature_2m_max,
      tempMin: data.daily.temperature_2m_min,
      weatherCode: data.daily.weathercode,
    },
  };
};

// 3. Mapear códigos de clima → iconos (PrimeIcons)
export const getWeatherIcon = (code: number): string => {
  // Manejar caso de código inválido o undefined
  if (code === undefined || code === null) {
    console.warn('Weather code is undefined or null, using default icon');
    return "pi pi-question";
  }
  
  // Códigos WMO (World Meteorological Organization) - usando iconos básicos que existen
  if (code === 0) return "pi pi-sun";                    // Clear sky
  if (code === 1) return "pi pi-sun";                  // Mainly clear
  if (code === 2) return "pi pi-cloud";                  // Partly cloudy
  if (code === 3) return "pi pi-cloud";                  // Overcast
  if (code >= 45 && code <= 48) return "pi pi-cloud";     // Fog and rime fog
  if (code >= 51 && code <= 55) return "pi pi-bolt";     // Drizzle
  if (code >= 56 && code <= 67) return "pi pi-bolt";     // Freezing Drizzle and Rain
  if (code >= 71 && code <= 77) return "pi pi-cloud";     // Snow fall
  if (code >= 80 && code <= 82) return "pi pi-bolt";     // Rain showers
  if (code >= 85 && code <= 86) return "pi pi-cloud";     // Snow showers slight and heavy
  if (code === 95) return "pi pi-bolt";                  // Thunderstorm
  if (code >= 96 && code <= 99) return "pi pi-bolt";       // Thunderstorm with hail
  
  // Fallback para códigos no manejados
  console.warn(`Unhandled weather code: ${code}, using default icon`);
  return "pi pi-cloud";
};

// 4. (Opcional) Texto descriptivo del clima
export const getWeatherLabel = (code: number): string => {
  if (code === 0) return "Sunny";
  if (code === 1) return "Sunny";
  if (code === 2) return "Cloudy";
  if (code === 3) return "Cloudy";
  if (code < 70) return "Rainy";
  if (code < 80) return "Snow";
  return "Storm";
};