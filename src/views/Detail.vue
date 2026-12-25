<template>
  <div class="py-6 sm:py-8">
    <div v-if="error" class="text-center text-red-500">
      <p>{{ t(error) }}</p>
    </div>
    
    <!-- Mostrar skeleton mientras carga -->
    <div v-if="loading" class="mb-6 sm:mb-12">
      <SkeletonWeatherCard />
    </div>
    
    <!-- El clima actual y el pronóstico llegan juntos, en el mismo pedido -->
    <div v-else-if="weatherData">
      <CurrentWeatherCard 
        class="mb-6 sm:mb-12"
        :country="countryName(weatherData.countryCode, weatherData.country)"
        :city="weatherData.city"
        :temperature="weatherData.temperature"
        :weatherCode="weatherData.weatherCode"
        :isDay="weatherData.isDay"
        :show-details-button="false"
        :date="formatLongDate(new Date())"
      />
      
      <div class="grid grid-cols-3 gap-3 sm:gap-6 w-full max-w-[60rem] mx-auto mb-10 sm:mb-14">
          <div class="flex flex-col justify-center items-center bg-[var(--mega-light-blue)] min-w-0 px-1 py-5 sm:py-8 rounded-3xl sm:rounded-[30px]">
            <div class="flex justify-center items-center rounded-full size-10 sm:size-[3.125rem] bg-[var(--light-blue)] mb-3">
              <img src="../assets/humidity.svg" alt="" />
            </div>
            <span class="uppercase text-center text-[.6875rem] sm:text-[.875rem] text-[var(--grey)] font-bold">{{ t('detail.humidity') }}</span>
            <span class="text-black font-bold text-[1.25rem] sm:text-[1.875rem] whitespace-nowrap">{{ formatNumber(weatherData.humidity) }}<span class="text-[.75rem] sm:text-[1.125rem] text-[var(--dark-grey)] ml-1">%</span></span>
          </div>
          
          <div class="flex flex-col justify-center items-center bg-[var(--mega-light-blue)] min-w-0 px-1 py-5 sm:py-8 rounded-3xl sm:rounded-[30px]">
            <div class="flex justify-center items-center rounded-full size-10 sm:size-[3.125rem] bg-[var(--light-blue)] mb-3">
              <img src="../assets/wind.svg" alt="" />
            </div>
            <span class="uppercase text-center text-[.6875rem] sm:text-[.875rem] text-[var(--grey)] font-bold">{{ t('detail.wind') }}</span>
            <span class="text-black font-bold text-[1.25rem] sm:text-[1.875rem] whitespace-nowrap">{{ formatNumber(weatherData.windSpeed) }}<span class="text-[.75rem] sm:text-[1.125rem] text-[var(--dark-grey)] ml-1">km/h</span></span>
          </div>
          
          <div class="flex flex-col justify-center items-center bg-[var(--mega-light-blue)] min-w-0 px-1 py-5 sm:py-8 rounded-3xl sm:rounded-[30px]">
            <div class="flex justify-center items-center rounded-full size-10 sm:size-[3.125rem] bg-[var(--light-blue)] mb-3">
              <img src="../assets/pressure.svg" alt=""/>
            </div>
            <span class="uppercase text-center text-[.6875rem] sm:text-[.875rem] text-[var(--grey)] font-bold">{{ t('detail.pressure') }}</span>
            <span class="text-black font-bold text-[1.25rem] sm:text-[1.875rem] whitespace-nowrap">{{ formatNumber(weatherData.pressure) }}<span class="text-[.75rem] sm:text-[1.125rem] text-[var(--dark-grey)] ml-1">hPa</span></span>
          </div>
      </div>
    </div>
    
    <!-- Mostrar mensaje de no datos si no hay nada -->
    <div v-else-if="!error" class="text-center">
      <p>{{ t('detail.noData') }}</p>
    </div>
    
    <!-- Mostrar pronóstico solo cuando está cargado. El primer día es hoy, en el horario de la ciudad -->
    <div v-if="!loading && forecastData.length" class="mb-6 sm:mb-8">
      <h2 class="text-[1.5rem] sm:text-[1.875rem] font-black">{{ t('detail.forecastTitle') }}</h2>
      <p class="text-[var(--dark-grey)]">{{ t('detail.forecastSubtitle') }}</p>
    </div>
    <div v-if="!loading && forecastData.length" class="relative flex lg:grid lg:grid-cols-7 gap-3 sm:gap-4 xl:gap-6 overflow-x-auto snap-x scroll-px-4 sm:scroll-px-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 pb-3">
      <MiniWeatherCard 
        v-for="(day, index) in forecastData" 
        :key="index"
        :date="day.date"
        :max-temp="day.maxTemp"
        :min-temp="day.minTemp"
        :weather-code="day.weatherCode"
        :rain-chance="day.rainChance"
        :is-today="index === 0"
      />
    </div>    
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getCityWeather, getErrorKey, type CityWeather, type WeatherCurrent } from '../services/getWeather';
import { useLocale } from '../composables/useLocale';
import CurrentWeatherCard from '../components/features/CurrentWeatherCard.vue';
import SkeletonWeatherCard from '../components/features/SkeletonWeatherCard.vue';
import MiniWeatherCard from '../components/features/MiniWeatherCard.vue';

const { t, countryName, formatLongDate, formatNumber } = useLocale();
const route = useRoute();

const weatherData = ref<(WeatherCurrent & { city: string; country: string; countryCode: string }) | null>(null);
const loading = ref(false);
const error = ref('');
type ForecastDay = {
  date: Date;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  rainChance: number | null;
};

const forecastData = ref<ForecastDay[]>([]);

// Si se cambia de ciudad antes de que llegue la respuesta, solo vale la última
let lastSlug = '';

const loadWeatherData = async (slug: string) => {
  lastSlug = slug;

  try {
    loading.value = true;
    error.value = '';

    // Si se viene de la búsqueda, la respuesta ya está guardada y no hay un pedido nuevo
    const result = await getCityWeather(slug.replace(/-/g, ' '));
    if (slug !== lastSlug) return;

    weatherData.value = {
      city: result.city,
      country: result.country,
      countryCode: result.countryCode,
      ...result.current,
    };
    processForecastData(result);
  } catch (err) {
    if (slug !== lastSlug) return;

    error.value = getErrorKey(err);
    weatherData.value = null;
    forecastData.value = [];
  } finally {
    if (slug === lastSlug) loading.value = false;
  }
};

const processForecastData = ({ daily }: CityWeather) => {
  forecastData.value = daily.time.map((time, i) => ({
    // Con la hora, la fecha se lee en el horario local. Sin ella se toma como UTC, y en
    // América quedaba en el día anterior
    date: new Date(`${time}T00:00`),
    maxTemp: Math.round(daily.tempMax[i]),
    minTemp: Math.round(daily.tempMin[i]),
    weatherCode: daily.weatherCode[i],
    rainChance: daily.rainChance[i] ?? null,
  }));
};

// Cargar datos al entrar y cada vez que cambia la ciudad de la URL
watch(
  () => route.params.slug,
  (slug) => {
    if (slug) loadWeatherData(slug as string);
  },
  { immediate: true }
);
</script>
