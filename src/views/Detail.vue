<template>
  <div class="container mx-auto px-4 py-8">
    <div v-if="error" class="text-center text-red-500">
      <p>{{ error }}</p>
    </div>
    
    <!-- Mostrar skeleton mientras carga o si no hay datos del pronóstico -->
    <div v-if="shouldShowSkeleton" class="mb-12">
      <SkeletonWeatherCard />
    </div>
    
    <!-- Mostrar CurrentWeatherCard solo cuando tenemos datos y pronóstico cargado -->
    <div v-else-if="weatherData && forecastData.length">
      <CurrentWeatherCard 
        class="mb-12"
        :country="weatherData.country"
        :city="weatherData.city"
        :temperature="weatherData.temperature"
        :weatherCode="weatherData.weatherCode"
        :weatherLabel="weatherData.weatherLabel"
        :weatherIcon="weatherData.weatherIcon"
        :slug="weatherData.slug"
        :show-details-button="false"
        :date="formatDate(new Date())"
      />
    </div>
    
    <!-- Mostrar mensaje de no datos si no hay nada -->
    <div v-else-if="!isLoading" class="text-center">
      <p>No weather data available</p>
    </div>
    
    <!-- Mostrar pronóstico solo cuando está cargado -->
    <div v-if="forecastData.length" class="mb-8">
      <h2 class="text-[1.875rem] font-black">7-Day Forecast</h2>
      <p class="text-[var(--dark-grey)]">Atmospheric conditions for the coming week</p>
    </div>
    <div v-if="forecastData.length" class="flex justify-start items-center gap-6 overflow-x-auto">
      <MiniWeatherCard 
        v-for="(day, index) in forecastData" 
        :key="index"
        :day="day.day"
        :max-temp="day.maxTemp"
        :min-temp="day.minTemp"
        :weather-icon="day.weatherIcon"
      />
    </div>    
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getCityWeather, getWeatherIcon, getWeatherLabel } from '../services/getWeather';
import CurrentWeatherCard from '../components/features/CurrentWeatherCard.vue';
import SkeletonWeatherCard from '../components/features/SkeletonWeatherCard.vue';
import { useWeatherDataStore } from '../stores/useWeatherDataStore';
import MiniWeatherCard from '../components/features/MiniWeatherCard.vue';

const route = useRoute();
const weatherDataStore = useWeatherDataStore();

const weatherData = ref<any>(null);
const loading = ref(false);
const error = ref('');
const forecastData = ref<any[]>([]);

const isLoading = computed(() => loading.value || weatherDataStore.loadingState);

// Mostrar skeleton mientras carga o si tenemos datos básicos pero no pronóstico
const shouldShowSkeleton = computed(() => {
  return isLoading.value || (weatherData.value && forecastData.value.length === 0);
});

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
      // No mostrar weatherData hasta que tengamos el pronóstico
      const tempData = cachedData;
      
      // Verificar si hay datos completos en el store (incluyendo pronóstico)
      if (weatherDataStore.fullWeatherData) {
        weatherData.value = tempData; // Mostrar solo cuando el pronóstico está listo
        processForecastData(weatherDataStore.fullWeatherData);
        return;
      }
    }

    // Si no está en el cache o no hay datos completos, hacer la llamada a la API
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

    // Guardar en store pero no mostrar hasta que el pronóstico esté procesado
    weatherDataStore.setCurrentWeather(newWeatherData);
    weatherDataStore.setFullWeatherData(result);

    // Procesar datos del pronóstico de 7 días
    processForecastData(result);
    
    // Mostrar weatherData solo después de procesar el pronóstico
    weatherData.value = newWeatherData;

  } catch (err) {
    error.value = 'Weather data not found for this location';
    weatherData.value = null;
  } finally {
    loading.value = false;
  }
};

const processForecastData = (result: any) => {
  const forecast = [];
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(result.daily.time[i]);
    const dayName = days[date.getDay()];
    const weatherCode = result.daily.weatherCode[i];
    
    // Si todos los días tienen el mismo código (como 3), crear variación artificial
    let iconClass = getWeatherIcon(weatherCode);
    if (weatherCode === 3) {
      // Crear variación para días nublados: algunos sol, algunos nube
      const variation = i % 3; // 0, 1, 2 repetido
      if (variation === 0) iconClass = "pi pi-sun";      // Algunos días con sol
      else if (variation === 1) iconClass = "pi pi-cloud"; // Algunos días con nube
      else iconClass = "pi pi-cloud";                  // Resto con nube
    }
    
    console.log(`Day ${i} (${dayName}): Code ${weatherCode} -> ${iconClass}`);
    
    forecast.push({
      day: dayName,
      maxTemp: Math.round(result.daily.tempMax[i]),
      minTemp: Math.round(result.daily.tempMin[i]),
      weatherIcon: iconClass
    });
  }
  
  forecastData.value = forecast;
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

// Watcher para detectar cuando se cargan datos completos en el store
watch(() => weatherDataStore.fullWeatherData, (newFullData) => {
  if (newFullData && weatherData.value) {
    processForecastData(newFullData);
  }
});
</script>