import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from "@lucide/vue";
import type { Component } from "vue";

// label es la clave del texto, que está en src/i18n
type Weather = { label: string; icon: Component };

const drizzle: Weather = { label: "weather.drizzle", icon: CloudDrizzle };
const freezingDrizzle: Weather = { label: "weather.freezingDrizzle", icon: CloudDrizzle };
const rain: Weather = { label: "weather.rain", icon: CloudRain };
const freezingRain: Weather = { label: "weather.freezingRain", icon: CloudRain };
const showers: Weather = { label: "weather.showers", icon: CloudRain };
const snow: Weather = { label: "weather.snow", icon: Snowflake };
const snowShowers: Weather = { label: "weather.snowShowers", icon: Snowflake };
const thunderstorm: Weather = { label: "weather.thunderstorm", icon: CloudLightning };
const hailstorm: Weather = { label: "weather.hailstorm", icon: CloudLightning };

// Códigos WMO (World Meteorological Organization) que usa Open-Meteo
const weatherByCode: Record<number, Weather> = {
  0: { label: "weather.sunny", icon: Sun },
  1: { label: "weather.mostlySunny", icon: CloudSun },
  2: { label: "weather.partlyCloudy", icon: CloudSun },
  3: { label: "weather.cloudy", icon: Cloud },
  45: { label: "weather.fog", icon: CloudFog },
  48: { label: "weather.fog", icon: CloudFog },
  51: drizzle,
  53: drizzle,
  55: drizzle,
  56: freezingDrizzle,
  57: freezingDrizzle,
  61: rain,
  63: rain,
  65: { label: "weather.heavyRain", icon: CloudRain },
  66: freezingRain,
  67: freezingRain,
  71: snow,
  73: snow,
  75: { label: "weather.heavySnow", icon: Snowflake },
  77: snow,
  80: showers,
  81: showers,
  82: { label: "weather.heavyShowers", icon: CloudRain },
  85: snowShowers,
  86: snowShowers,
  95: thunderstorm,
  96: hailstorm,
  97: thunderstorm,
  99: hailstorm,
};

// De noche no hay sol: cambian solo los climas que lo muestran o lo nombran
const nightByCode: Record<number, Weather> = {
  0: { label: "weather.clear", icon: Moon },
  1: { label: "weather.mostlyClear", icon: CloudMoon },
  2: { label: "weather.partlyCloudy", icon: CloudMoon },
};

const unknown: Weather = { label: "weather.unknown", icon: Cloud };

/** Clave del texto e ícono de un código de clima. */
export const getWeather = (code: number, isDay = true): Weather =>
  (!isDay && nightByCode[code]) || weatherByCode[code] || unknown;
