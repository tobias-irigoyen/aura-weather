<template>
  <SearchBar class="mt-[32px] mb-[50px]" :search="search" />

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
import CurrentWeatherCard from "./CurrentWeatherCard.vue";
import SearchBar from "./SearchBar.vue";
import SkeletonWeatherCard from "./SkeletonWeatherCard.vue";
import { useRecentSearchesStore } from "../../stores/useRecentSearches";
import RecentSearches from "./RecentSearches.vue";
import { toSlug } from "../../utils/formatters";


const recentStore = useRecentSearchesStore();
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
