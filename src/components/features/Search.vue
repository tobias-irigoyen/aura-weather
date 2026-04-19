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
        class="bg-[var(--dark-blue)] text-white px-10 py-3 rounded-full uppercase font-semibold text-[14px]"
      >
        Search
      </button>
    </div>
  </form>

  <div v-if="loading">
    <i class="pi pi-spin pi-spinner text-2xl"></i>
  </div>
  
  <CurrentWeatherCard v-else-if="weather" class="mb-[50px]" :city="weather.city" :temperature="weather.current.temperature" :weatherLabel="getWeatherLabel(weather.current.weatherCode)" :weatherIcon="getWeatherIcon(weather.current.weatherCode)" :weatherCode="weather.current.weatherCode" :date="formatDate(new Date())" />

  <div v-else-if="error">
    <p>{{ error }}</p>
  </div>
  
</template>

<script setup lang="ts">
import { ref } from "vue";
import { getCityWeather, getWeatherIcon, getWeatherLabel } from "../../services/getWeather";
import CurrentWeatherCard from './CurrentWeatherCard.vue';

const searchInput = ref<HTMLInputElement | null>(null);
const weather = ref<any>(null);
const loading = ref(false);
const error = ref("");

const handleSearch = async () => {
  try {
    loading.value = true;
    error.value = "";

    weather.value = await getCityWeather(searchInput.value?.value || "");
  } catch (e) {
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
