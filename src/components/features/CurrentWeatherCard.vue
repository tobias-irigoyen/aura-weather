<template>
  <article
    class="bg-[linear-gradient(to_right,_#0058BA_60%,_#6C9FFF_100%)] w-full rounded-[40px] px-10 py-8 flex justify-between items-center"
  >
    <div class="flex flex-col gap-4">
      <header class="flex flex-start items-center gap-4">
        <div class="flex flex-col items-start justify-start">
          <h2 v-if="country != 'Unknown'" class="text-[1.5rem] text-white">{{ country }}</h2>
          <h3 class="font-black text-[3rem] text-white">{{ city }}</h3>
        </div>
        <div
          @click="toggleFavorite"
          class="rounded-full bg-[rgba(171_214_255_/_0.6)] w-[50px] h-[50px] flex items-center justify-center cursor-pointer"
        >
          <i
            v-if="isFavorite"
            class="pi pi-heart-fill text-white text-[2rem]"
          ></i>
          <i v-else class="pi pi-heart text-white text-[2rem]"></i>
        </div>
      </header>
      <span class="font-[1.125rem] text-white mb-auto">{{ date }}</span>
      <div
        class="text-[var(--dark-blue)] rounded-full bg-[var(--light-blue)] px-5 py-1 mt-6 max-w-max uppercase tracking-[1px] font-semibold"
      >
        {{ weatherLabel }}
      </div>
    </div>
    <div class="flex flex-col justify-center items-end">
      <div class="flex justify-center items-center">
        <span class="text-[10rem] text-white font-bold"
          >{{ temperature }}°</span
        >
        <i class="pi mr-1 text-white text-[5rem]" :class="weatherIcon"></i>
      </div>
      <router-link 
        v-if="slug && showDetailsButton"
        :to="`/${slug}`"
        class="text-white px-6 py-3 rounded-full font-semibold text-[14px] hover:bg-white hover:text-[var(--dark-blue)] transition-colors flex items-center gap-2 border border-white border-2 cursor-pointer"
        @click="handleViewDetails"
      >
      View Details
      </router-link>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useFavoritesStore } from "../../stores/useFavoritesStore";
import { useWeatherDataStore } from "../../stores/useWeatherDataStore";

const props = defineProps<{
  country: string;
  city: string;
  temperature: number;
  weatherCode: number;
  date: string;
  weatherLabel: string;
  weatherIcon: string;
  slug?: string;
  showDetailsButton?: boolean;
  loading?: boolean;
}>();

const favoritesStore = useFavoritesStore();
const weatherDataStore = useWeatherDataStore();

// 🔥 Computed en vez de ref
const isFavorite = computed(() =>
  favoritesStore.favorites.some(
    (c) => c.city.toLowerCase() === props.city.toLowerCase(),
  ),
);

// Acción para toggle
const toggleFavorite = () => {
  favoritesStore.toggleFavorite(props.city);
};

// Guardar datos en el store y cargar pronóstico antes de navegar
const handleViewDetails = async () => {
  if (props.slug) {
    try {
      // Establecer estado de loading global
      weatherDataStore.setLoading(true);
      
      const weatherData = {
        city: props.city,
        country: props.country,
        temperature: props.temperature,
        weatherCode: props.weatherCode,
        weatherLabel: props.weatherLabel,
        weatherIcon: props.weatherIcon,
        slug: props.slug,
      };
      
      // Guardar datos actuales
      weatherDataStore.setCurrentWeather(weatherData);
      
      // Cargar datos completos del clima (incluyendo pronóstico)
      const { getCityWeather } = await import('../../services/getWeather');
      const result = await getCityWeather(props.city);
      
      // Guardar datos completos en el store
      weatherDataStore.setFullWeatherData(result);
      
    } catch (error) {
      console.error('Error loading weather data:', error);
    } finally {
      // Limpiar estado de loading después de un breve retraso
      setTimeout(() => {
        weatherDataStore.setLoading(false);
      }, 500);
    }
  }
};
</script>

<style scoped></style>
