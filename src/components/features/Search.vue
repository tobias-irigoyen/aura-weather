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
import { getCityWeather, getErrorMessage, type CityWeather } from "../../services/getWeather";
import CurrentWeatherCard from "./CurrentWeatherCard.vue";
import SkeletonWeatherCard from "./SkeletonWeatherCard.vue";
import { useRecentSearchesStore } from "../../stores/useRecentSearches";
import RecentSearches from "./RecentSearches.vue";
import { toSlug } from "../../utils/formatters";


const recentStore = useRecentSearchesStore();
const searchInput = ref<HTMLInputElement | null>(null);
const weather = ref<CityWeather | null>(null);
const loading = ref(false);
const error = ref("");
const citySlug = ref("null");

// Si se busca otra ciudad antes de que llegue la respuesta, solo vale la última búsqueda
let lastSearch = 0;

const search = async (city: string): Promise<boolean> => {
  const currentSearch = ++lastSearch;

  try {
    loading.value = true;
    error.value = "";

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

const handleSearch = async () => {
  const city = searchInput.value?.value.trim();
  if (!city) return;

  const wasFound = await search(city);
  if (wasFound && searchInput.value) searchInput.value.value = "";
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
