import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "@lucide/vue";
import type { Component } from "vue";

type Weather = { label: string; icon: Component };

const drizzle: Weather = { label: "Drizzle", icon: CloudDrizzle };
const freezingDrizzle: Weather = { label: "Freezing drizzle", icon: CloudDrizzle };
const rain: Weather = { label: "Rain", icon: CloudRain };
const freezingRain: Weather = { label: "Freezing rain", icon: CloudRain };
const showers: Weather = { label: "Showers", icon: CloudRain };
const snow: Weather = { label: "Snow", icon: CloudSnow };
const snowShowers: Weather = { label: "Snow showers", icon: CloudSnow };
const thunderstorm: Weather = { label: "Thunderstorm", icon: CloudLightning };
const hailstorm: Weather = { label: "Storm with hail", icon: CloudLightning };

// Códigos WMO (World Meteorological Organization) que usa Open-Meteo
const weatherByCode: Record<number, Weather> = {
  0: { label: "Sunny", icon: Sun },
  1: { label: "Mostly sunny", icon: CloudSun },
  2: { label: "Partly cloudy", icon: CloudSun },
  3: { label: "Cloudy", icon: Cloud },
  45: { label: "Fog", icon: CloudFog },
  48: { label: "Fog", icon: CloudFog },
  51: drizzle,
  53: drizzle,
  55: drizzle,
  56: freezingDrizzle,
  57: freezingDrizzle,
  61: rain,
  63: rain,
  65: { label: "Heavy rain", icon: CloudRain },
  66: freezingRain,
  67: freezingRain,
  71: snow,
  73: snow,
  75: { label: "Heavy snow", icon: CloudSnow },
  77: snow,
  80: showers,
  81: showers,
  82: { label: "Heavy showers", icon: CloudRain },
  85: snowShowers,
  86: snowShowers,
  95: thunderstorm,
  96: hailstorm,
  97: thunderstorm,
  99: hailstorm,
};

// De noche no hay sol: cambian solo los climas que lo muestran o lo nombran
const nightByCode: Record<number, Weather> = {
  0: { label: "Clear", icon: Moon },
  1: { label: "Mostly clear", icon: CloudMoon },
  2: { label: "Partly cloudy", icon: CloudMoon },
};

const unknown: Weather = { label: "Unknown", icon: Cloud };

/** Texto e ícono de un código de clima. */
export const getWeather = (code: number, isDay = true): Weather =>
  (!isDay && nightByCode[code]) || weatherByCode[code] || unknown;
