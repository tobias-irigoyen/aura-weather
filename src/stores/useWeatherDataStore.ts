import { defineStore } from 'pinia';

type WeatherData = {
  city: string;
  country: string;
  temperature: number;
  weatherCode: number;
  weatherLabel: string;
  weatherIcon: string;
  slug: string;
  fullData?: any; // Para guardar todos los datos del clima si es necesario
};

export const useWeatherDataStore = defineStore('weatherData', {
  state: () => ({
    currentWeather: null as WeatherData | null,
    weatherCache: {} as Record<string, WeatherData>,
    loadingState: false as boolean,
    fullWeatherData: null as any,
  }),

  actions: {
    setCurrentWeather(data: WeatherData) {
      this.currentWeather = data;
      // También guardar en cache
      this.weatherCache[data.slug] = data;
    },

    getWeatherBySlug(slug: string): WeatherData | null {
      // Primero intentar del cache
      const cached = this.weatherCache[slug];
      if (cached) {
        this.currentWeather = cached;
        return cached;
      }
      return null;
    },

    clearCurrentWeather() {
      this.currentWeather = null;
    },

    setLoading(isLoading: boolean) {
      // Este método se usará para manejar el estado de loading global
      if (!this.loadingState) {
        this.loadingState = false;
      }
      this.loadingState = isLoading;
    },

    setFullWeatherData(fullData: any) {
      // Guardar datos completos del clima (incluyendo pronóstico)
      this.fullWeatherData = fullData;
    }
  },
});
