<template>
  <div class="container mx-auto px-4 py-8">
    <div v-if="loading" class="flex justify-center items-center h-64">
      <i class="pi pi-spin pi-spinner text-4xl text-[var(--primary-color)]"></i>
    </div>
    
    <div v-else-if="error" class="text-center text-red-500">
      <p>{{ error }}</p>
    </div>
    
    <div v-else-if="weatherData">
      <CurrentWeatherCard 
        :country="weatherData.country"
        :city="weatherData.city"
        :temperature="weatherData.temperature"
        :weatherCode="weatherData.weatherCode"
        :weatherLabel="weatherData.weatherLabel"
        :weatherIcon="weatherData.weatherIcon"
        :slug="weatherData.slug"
        :date="formatDate(new Date())"
      />
    </div>
    
    <div v-else class="text-center">
      <p>No weather data available</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getCityWeather, getWeatherIcon, getWeatherLabel } from '../services/getWeather';
import CurrentWeatherCard from '../components/features/CurrentWeatherCard.vue';
import { useWeatherDataStore } from '../stores/useWeatherDataStore';

const route = useRoute();
const weatherDataStore = useWeatherDataStore();

const weatherData = ref<any>(null);
const loading = ref(false);
const error = ref('');

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

const toSlug = (value: string) => {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
};

const loadWeatherData = async (slug: string) => {
  try {
    loading.value = true;
    error.value = '';

    // Primero intentar obtener del store
    const cachedData = weatherDataStore.getWeatherBySlug(slug);
    if (cachedData) {
      weatherData.value = cachedData;
      return;
    }

    // Si no está en el cache, intentar obtener el nombre de la ciudad del slug
    // y hacer la llamada a la API
    const cityName = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const result = await getCityWeather(cityName);
    
    const newWeatherData = {
      city: result.city,
      country: result.country || 'Unknown',
      temperature: result.current.temperature,
      weatherCode: result.current.weatherCode,
      weatherLabel: getWeatherLabel(result.current.weatherCode),
      weatherIcon: getWeatherIcon(result.current.weatherCode),
      slug: toSlug(result.city),
    };

    weatherData.value = newWeatherData;
    weatherDataStore.setCurrentWeather(newWeatherData);

  } catch (err) {
    error.value = 'Weather data not found for this location';
    weatherData.value = null;
  } finally {
    loading.value = false;
  }
};

// Cargar datos cuando el componente se monta o cuando cambia el slug
onMounted(() => {
  const slug = route.params.slug as string;
  if (slug) {
    loadWeatherData(slug);
  }
});

watch(() => route.params.slug, (newSlug) => {
  if (newSlug) {
    loadWeatherData(newSlug as string);
  }
});
</script>