import { watch } from "vue";
import { createI18n } from "vue-i18n";
import en from "./locales/en";
import es from "./locales/es";

export type Locale = "en" | "es";

/** Los nombres van en su propio idioma, para que cada persona reconozca el suyo. */
export const LOCALES: { code: Locale; name: string }[] = [
  { code: "es", name: "Español" },
  { code: "en", name: "English" },
];

const STORAGE_KEY = "locale";
const isLocale = (value: unknown): value is Locale => LOCALES.some(({ code }) => code === value);

// Primero lo que se eligió antes, después el idioma del navegador y, si no, inglés
const getInitialLocale = (): Locale => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // Sin permiso para leer: se sigue con el navegador
  }
  return navigator.languages.map((tag) => tag.split("-")[0].toLowerCase()).find(isLocale) ?? "en";
};

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: "en",
  messages: { en, es },
});

export const locale = i18n.global.locale;

export const setLocale = (value: Locale) => {
  locale.value = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Sin permiso para guardar: vale hasta recargar
  }
};

watch(
  locale,
  (value) => {
    document.documentElement.lang = value;
    document.title = i18n.global.t("app.title");
  },
  { immediate: true }
);
