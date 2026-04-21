<template>
  <form class="mb-[50px]" @submit.prevent="handleSearch">
    <div
      class="flex justify-between items-center bg-[var(--ultra-light-blue)] rounded-full py-[8px] px-[18px] gap-3 max-w-[768px] mx-auto mt-[32px]"
    >
      <i class="pi pi-search text-[var(--primary-color)]"></i>

      <input
        ref="searchInput"
        class="mr-auto w-full py-[14px] px-[16px] focus:outline-0"
        type="text"
        placeholder="Search for a city..."
      />

      <button
        type="submit"
        class="bg-[var(--dark-blue)] text-white px-10 py-3 rounded-full uppercase font-semibold text-[14px] cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200"
      >
        Search
      </button>
    </div>
  </form>

  <div v-if="error">
    <p>{{ error }}</p>
  </div>
  
  <div v-else-if="loading">
    <!-- Mostrar skeleton durante la carga inicial -->
    <SkeletonWeatherCard class="mb-[50px] h-[353px]" />
  </div>
  
  <div v-else-if="weather" class="mb-[50px]">
    <!-- Mostrar skeleton mientras se carga el pronóstico -->
    <SkeletonWeatherCard v-if="weatherDataStore.loadingState" />
    <!-- Mostrar CurrentWeatherCard solo cuando el pronóstico está listo -->
    <CurrentWeatherCard 
      v-else 
      :slug="citySlug" 
      :city="weather.city" 
      :temperature="weather.current.temperature" 
      :weatherLabel="getWeatherLabel(weather.current.weatherCode)" 
      :weatherIcon="getWeatherIcon(weather.current.weatherCode)" 
      :weatherCode="weather.current.weatherCode" 
      :date="formatDate(new Date())" 
      :country="weather.country" 
      :show-details-button="true" 
      :loading="weatherDataStore.loadingState"
    />
  </div>
  <RecentSearches v-if="recentStore.searches.length" @city-selected="handleSearchFromHistory" />
  
</template>

<script setup lang="ts">
import { ref } from "vue";
import { getCityWeather, getWeatherIcon, getWeatherLabel } from "../../services/getWeather";
import CurrentWeatherCard from "./CurrentWeatherCard.vue";
import SkeletonWeatherCard from "./SkeletonWeatherCard.vue";
import { useRecentSearchesStore } from "../../stores/useRecentSearches";
import { useWeatherDataStore } from "../../stores/useWeatherDataStore";
import RecentSearches from "./RecentSearches.vue";


const recentStore = useRecentSearchesStore();
const weatherDataStore = useWeatherDataStore();
const searchInput = ref<HTMLInputElement | null>(null);
const weather = ref<any>(null);
const loading = ref(false);
const error = ref("");
const citySlug = ref("null");

const toSlug = (value: string) => {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
};

const handleSearch = async () => {
  try {
    loading.value = true;
    error.value = "";

    const result = await getCityWeather(searchInput.value?.value || "");
    const inputValue = searchInput.value?.value || "";
    citySlug.value = toSlug(inputValue);
    weather.value = result;
    recentStore.addSearch(result.city);
    
    // Guardar en el store de datos del clima
    const weatherData = {
      city: result.city,
      country: result.country || 'Unknown',
      temperature: result.current.temperature,
      weatherCode: result.current.weatherCode,
      weatherLabel: getWeatherLabel(result.current.weatherCode),
      weatherIcon: getWeatherIcon(result.current.weatherCode),
      slug: citySlug.value,
    };
    weatherDataStore.setCurrentWeather(weatherData);
    weatherDataStore.setFullWeatherData(result);
    
    if(searchInput.value?.value != null) {
      searchInput.value.value = "";
    } 
  } catch {
    weather.value = null;
    error.value = "This city does not exist";
  } finally {
    loading.value = false;
  }
};

const handleSearchFromHistory = async (city: string) => {
  try {
    loading.value = true;
    error.value = "";

    const result = await getCityWeather(city);
    citySlug.value = toSlug(city);
    weather.value = result;
    recentStore.addSearch(result.city);
    
    // Guardar en el store de datos del clima
    const weatherData = {
      city: result.city,
      country: result.country || 'Unknown',
      temperature: result.current.temperature,
      weatherCode: result.current.weatherCode,
      weatherLabel: getWeatherLabel(result.current.weatherCode),
      weatherIcon: getWeatherIcon(result.current.weatherCode),
      slug: citySlug.value,
    };
    weatherDataStore.setCurrentWeather(weatherData);
    weatherDataStore.setFullWeatherData(result);

  } catch {
    weather.value = null;
    error.value = "This city not exists";
  } finally {
    loading.value = false;
  }
};
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};
</script>
