// src/services/weather.ts

// 🔹 TYPES
export type WeatherCurrent = {
  temperature: number;
  weatherCode: number;
};

export type WeatherHourly = {
  time: string[];
  temperature: number[];
  weatherCode: number[];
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
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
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
    },

    hourly: {
      time: data.hourly.time,
      temperature: data.hourly.temperature_2m,
      weatherCode: data.hourly.weathercode,
    },

    daily: {
      time: data.daily.time,
      tempMax: data.daily.temperature_2m_max,
      tempMin: data.daily.temperature_2m_min,
      weatherCode: data.daily.weathercode,
    },
  };
};

// 🔹 3. Mapear códigos de clima → iconos (PrimeIcons)
export const getWeatherIcon = (code: number): string => {
  if (code === 0) return "pi pi-sun";           // despejado
  if (code <= 3) return "pi pi-cloud";          // nublado
  if (code < 70) return "pi pi-cloud-rain";     // lluvia
  if (code < 80) return "pi pi-snowflake";      // nieve
  return "pi pi-bolt";                          // tormenta
};

// 🔹 4. (Opcional) Texto descriptivo del clima
export const getWeatherLabel = (code: number): string => {
  if (code === 0) return "Sunny";
  if (code <= 3) return "Cloudy";
  if (code < 70) return "Rainy";
  if (code < 80) return "Snow";
  return "Storm";
};