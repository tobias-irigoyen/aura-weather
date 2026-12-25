<template>
  <form class="mb-[50px]" @submit.prevent="handleSearch()">
    <div
      class="relative flex justify-between items-center bg-[var(--ultra-light-blue)] rounded-full p-2 sm:px-[18px] gap-2 sm:gap-3 max-w-[48rem] mx-auto mt-[32px]"
    >
      <span class="hidden sm:block"><i class="pi pi-search text-[var(--primary-color)]"></i></span>

      <CityInput
        v-model="searchText"
        class="w-full py-2.5 sm:py-[14px] px-3 sm:px-[16px] focus:outline-0"
        placeholder="Search for a city..."
        aria-label="Search for a city"
        @select="handleSearch"
      />

      <button
        type="submit"
        aria-label="Search"
        class="bg-[var(--dark-blue)] text-white shrink-0 size-11 sm:size-auto sm:px-10 sm:py-3 rounded-full uppercase font-semibold text-[.875rem] cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200"
      >
        <span class="hidden sm:inline">Search</span>
        <span class="sm:hidden"><i class="pi pi-search"></i></span>
      </button>
    </div>
  </form>

  <div v-if="error">
    <p>{{ error }}</p>
  </div>
  
  <div v-else-if="loading">
    <!-- Mostrar skeleton durante la carga inicial -->
    <SkeletonWeatherCard class="mb-[50px]" />
  </div>
  
  <div v-else-if="weather" class="mb-[50px]">
    <CurrentWeatherCard 
      :slug="citySlug" 
      :city="weather.city" 
      :temperature="weather.current.temperature" 
      :weatherCode="weather.current.weatherCode" 
      :isDay="weather.current.isDay" 
      :date="formatDate(new Date())" 
      :country="weather.country" 
      :show-details-button="true" 
    />
  </div>
  <RecentSearches v-if="recentStore.searches.length" @city-selected="handleSearchFromHistory" />
  
</template>

<script setup lang="ts">
import { ref } from "vue";
import { getCityWeather, getErrorMessage, saveCity, type CitySuggestion, type CityWeather } from "../../services/getWeather";
import CityInput from "../common/CityInput.vue";
import CurrentWeatherCard from "./CurrentWeatherCard.vue";
import SkeletonWeatherCard from "./SkeletonWeatherCard.vue";
import { useRecentSearchesStore } from "../../stores/useRecentSearches";
import RecentSearches from "./RecentSearches.vue";
import { toSlug } from "../../utils/formatters";


const recentStore = useRecentSearchesStore();
const searchText = ref("");
const weather = ref<CityWeather | null>(null);
const loading = ref(false);
const error = ref("");
const citySlug = ref("null");

// Si se busca otra ciudad antes de que llegue la respuesta, solo vale la última búsqueda
let lastSearch = 0;

// Recibe un texto o una ciudad elegida de las sugerencias
const search = async (query: string | CitySuggestion): Promise<boolean> => {
  const currentSearch = ++lastSearch;

  try {
    loading.value = true;
    error.value = "";

    const city = typeof query === "string" ? query : await saveCity(query);
    const result = await getCityWeather(city);
    if (currentSearch !== lastSearch) return false;

    citySlug.value = toSlug(city);
    weather.value = result;
    recentStore.addSearch(result.city);
    return true;
  } catch (err) {
    if (currentSearch !== lastSearch) return false;

    weather.value = null;
    error.value = getErrorMessage(err);
    return false;
  } finally {
    if (currentSearch === lastSearch) loading.value = false;
  }
};

const handleSearch = async (selected?: CitySuggestion) => {
  const text = searchText.value;
  if (!text.trim()) return;

  const wasFound = await search(selected ?? text.trim());
  // Si mientras tanto se empezó a escribir otra ciudad, no se borra
  if (wasFound && searchText.value === text) searchText.value = "";
};

const handleSearchFromHistory = (city: string) => search(city);

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};
</script>
