<template>
  <div class="container mx-auto px-4 py-8">
    <div v-if="error" class="text-center text-red-500">
      <p>{{ error }}</p>
    </div>
    
    <!-- Mostrar skeleton mientras carga o si no hay datos del pronóstico -->
    <div v-if="shouldShowSkeleton" class="mb-12">
      <SkeletonWeatherCard />
    </div>
    
    <!-- Mostrar CurrentWeatherCard cuando tenemos datos básicos -->
    <div v-else-if="weatherData">
      <CurrentWeatherCard 
        class="mb-12"
        :country="weatherData.country"
        :city="weatherData.city"
        :temperature="weatherData.temperature"
        :weatherCode="weatherData.weatherCode"
        :weatherLabel="weatherData.weatherLabel"
        :weatherIcon="weatherData.weatherIcon"
        :humidity="weatherData.humidity"
        :windSpeed="weatherData.windSpeed"
        :pressure="weatherData.pressure"
        :slug="weatherData.slug"
        :show-details-button="false"
        :date="formatDate(new Date())"
      />
      
      <!-- Skeleton para datos adicionales mientras carga -->
      <div v-if="!weatherData.humidity || !weatherData.windSpeed || !weatherData.pressure" class="mt-8">
        <AdditionalWeatherSkeleton />
      </div>

      <div v-else-if="weatherData.humidity || weatherData.windSpeed || weatherData.pressure" class="flex justify-between items-center w-[80%] mx-auto mb-14">
          <div class="flex flex-col justify-center items-center bg-[var(--mega-light-blue)] w-[200px] h-[200px] rounded-[30px]">
            <div class="flex justify-center items-center rounded-full w-[50px] h-[50px] bg-[var(--light-blue)] mb-3">
              <img src="../assets/humidity.svg" alt="Humidity" />
            </div>
            <span class="uppercase text-[.875rem] text-[var(--grey)] font-bold">Humidity</span>
            <span class="text-black font-bold text-[1.875rem]">{{ weatherData.humidity }}<span class="text-[1.125rem] text-[var(--dark-grey)] ml-1">%</span></span>
          </div>
          
          <div class="flex flex-col justify-center items-center bg-[var(--mega-light-blue)] w-[200px] h-[200px] rounded-[30px]">
            <div class="flex justify-center items-center rounded-full w-[50px] h-[50px] bg-[var(--light-blue)] mb-3">
              <img src="../assets/wind.svg" alt="Wind" />
            </div>
            <span class="uppercase text-[.875rem] text-[var(--grey)] font-bold">Wind Speed</span>
            <span class="text-black font-bold text-[1.875rem]">{{ weatherData.windSpeed }}<span class="text-[1.125rem] text-[var(--dark-grey)] ml-1">km/h</span></span>
          </div>
          
          <div class="flex flex-col justify-center items-center bg-[var(--mega-light-blue)] w-[200px] h-[200px] rounded-[30px]">
            <div class="flex justify-center items-center rounded-full w-[50px] h-[50px] bg-[var(--light-blue)] mb-3">
              <img src="../assets/pressure.svg" alt="Pressure"/>
            </div>
            <span class="uppercase text-[.875rem] text-[var(--grey)] font-bold">Pressure</span>
            <span class="text-black font-bold text-[1.875rem]">{{ weatherData.pressure }}<span class="text-[1.125rem] text-[var(--dark-grey)] ml-1">hPa</span></span>
          </div>
      </div>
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
    <div v-if="forecastData.length" class="flex justify-start items-center gap-10 overflow-x-auto">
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
import AdditionalWeatherSkeleton from '../components/features/AdditionalWeatherSkeleton.vue';
import { useWeatherDataStore } from '../stores/useWeatherDataStore';
import MiniWeatherCard from '../components/features/MiniWeatherCard.vue';

const route = useRoute();
const weatherDataStore = useWeatherDataStore();

const weatherData = ref<any>(null);
const loading = ref(false);
const error = ref('');
const forecastData = ref<any[]>([]);
const additionalDataLoading = ref(true);

const isLoading = computed(() => loading.value || weatherDataStore.loadingState);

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
      // Verificar si hay datos completos en el store (incluyendo pronóstico)
      if (weatherDataStore.fullWeatherData) {
        // Si el cache no tiene los datos adicionales, obtenerlos del fullWeatherData
        const enhancedData = {
          ...cachedData,
          humidity: weatherDataStore.fullWeatherData.current.humidity,
          windSpeed: weatherDataStore.fullWeatherData.current.windSpeed,
          pressure: weatherDataStore.fullWeatherData.current.pressure,
        };
        
        weatherData.value = enhancedData;
        processForecastData(weatherDataStore.fullWeatherData);
        additionalDataLoading.value = false; // Actualizar additionalDataLoading a false
        return;
      }
    }

    // Si no está en el cache o no hay datos completos, hacer la llamada a la API
    const cityName = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const result = await getCityWeather(cityName);
    
    console.log('API Response:', result);
    console.log('Current data:', result.current);
    
    const newWeatherData = {
      city: result.city,
      country: result.country || 'Unknown',
      temperature: result.current.temperature,
      weatherCode: result.current.weatherCode,
      weatherLabel: getWeatherLabel(result.current.weatherCode),
      weatherIcon: getWeatherIcon(result.current.weatherCode),
      humidity: result.current.humidity,
      windSpeed: result.current.windSpeed,
      pressure: result.current.pressure,
      slug: toSlug(result.city),
    };

    // Guardar en store pero no mostrar hasta que el pronóstico esté procesado
    weatherDataStore.setCurrentWeather(newWeatherData);
    weatherDataStore.setFullWeatherData(result);

    // Procesar datos del pronóstico de 7 días
    processForecastData(result);
    
    // Mostrar weatherData solo después de procesar el pronóstico
    weatherData.value = newWeatherData;
    
    // Datos adicionales están listos
    additionalDataLoading.value = false;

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