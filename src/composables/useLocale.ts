import { reactive } from "vue";
import { useI18n } from "vue-i18n";
import { locale, type Locale } from "../i18n";
import { getCityNameIn, getSavedCityName } from "../services/getWeather";

const names = reactive(new Map<string, string>());
const pending = new Set<string>();

const loadCityName = async (city: string, language: Locale, key: string) => {
  if (pending.has(key)) return;
  pending.add(key);
  try {
    names.set(key, await getCityNameIn(city, language));
  } catch {
    // Sin la traducción se sigue mostrando el nombre en inglés
  } finally {
    pending.delete(key);
  }
};

/**
 * Nombre para mostrar. La app identifica a las ciudades por su nombre en inglés ("London"); en
 * otro idioma se muestra ese hasta que llega el traducido ("Londres").
 */
const cityName = (city: string): string => {
  const language = locale.value;
  if (language === "en") return city;

  const key = `${language}|${city}`;
  const name = names.get(key) ?? getSavedCityName(city, language);
  if (!name) loadCityName(city, language, key);
  return name ?? city;
};

/** Los países los traduce el navegador, a partir de su código. */
const countryName = (code: string | undefined, fallback = ""): string => {
  if (!code) return fallback;
  try {
    return new Intl.DisplayNames(locale.value, { type: "region" }).of(code) ?? fallback;
  } catch {
    return fallback;
  }
};

const DATE_LOCALES: Record<Locale, string> = { en: "en-GB", es: "es" };

const formatDate = (date: Date | number, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(DATE_LOCALES[locale.value], options).format(date);

/** "Friday, 25 December 2026" o "Viernes, 25 de diciembre de 2026" */
const formatLongDate = (date: Date): string => {
  const text = formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** 12.5 en inglés, 12,5 en español */
const formatNumber = (value: number): string =>
  new Intl.NumberFormat(DATE_LOCALES[locale.value], { useGrouping: false }).format(value);

export const useLocale = () => {
  const { t } = useI18n();
  return { t, locale, cityName, countryName, formatDate, formatLongDate, formatNumber };
};
