<template>
  <article
    class="bg-[linear-gradient(to_right,_#0058BA_60%,_#6C9FFF_100%)] w-full rounded-[2rem] md:rounded-[40px] px-6 py-6 md:px-10 md:py-8 flex flex-col md:flex-row justify-between md:items-center gap-6"
  >
    <div class="flex flex-col gap-3 md:gap-4 min-w-0">
      <header class="flex items-center justify-between md:justify-start gap-4">
        <div class="flex flex-col items-start justify-start min-w-0">
          <h2 v-if="country" class="text-[1.125rem] md:text-[1.5rem] text-white">{{ country }}</h2>
          <h3 class="font-black text-[clamp(1.75rem,8vw,3rem)] md:text-[clamp(2.25rem,3.6vw,3rem)] leading-tight text-white wrap-anywhere">{{ cityName(city) }}</h3>
        </div>
        <button
          type="button"
          class="shrink-0 rounded-full bg-[rgba(171_214_255_/_0.6)] w-[3.125rem] h-[3.125rem] flex items-center justify-center cursor-pointer"
          :aria-label="t(isFavorite ? 'favorites.remove' : 'favorites.add', { city: cityName(city) })"
          :aria-pressed="isFavorite"
          @click="toggleFavorite"
        >
          <i class="pi text-white text-[2rem]" :class="isFavorite ? 'pi-heart-fill' : 'pi-heart'"></i>
        </button>
      </header>
      <span class="text-white mb-auto">{{ date }}</span>
      <div
        class="text-[var(--dark-blue)] rounded-full bg-[var(--light-blue)] px-5 py-1 md:mt-6 max-w-max uppercase tracking-[1px] font-semibold"
      >
        {{ t(getWeather(weatherCode, isDay).label) }}
      </div>
    </div>
    <div class="flex flex-col justify-center gap-4 md:items-end shrink-0">
      <div class="flex justify-between md:justify-center items-center">
        <span class="text-[clamp(3.5rem,18vw,6rem)] md:text-[clamp(5rem,10vw,10rem)] leading-none text-white font-bold"
          >{{ formatNumber(temperature) }}°</span
        >
        <WeatherIcon :code="weatherCode" :is-day="isDay" class="ml-4 size-14 md:size-[clamp(3.5rem,6vw,5.5rem)] shrink-0 text-white" />
      </div>
      <router-link 
        v-if="slug && showDetailsButton"
        :to="`/${slug}`"
        class="text-white px-6 py-3 rounded-full font-semibold text-[.875rem] hover:bg-white hover:text-[var(--dark-blue)] transition-colors flex items-center justify-center gap-2 border border-white border-2 cursor-pointer"
      >
      {{ t('detail.viewDetails') }}
      </router-link>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import WeatherIcon from "../common/WeatherIcon.vue";
import { getWeather } from "../../utils/weatherCodes";
import { useLocale } from "../../composables/useLocale";
import { useFavoritesStore } from "../../stores/useFavoritesStore";

const { t, cityName, formatNumber } = useLocale();

const props = defineProps<{
  country: string;
  city: string;
  temperature: number;
  weatherCode: number;
  date: string;
  isDay: boolean;
  slug?: string;
  showDetailsButton?: boolean;
}>();

const favoritesStore = useFavoritesStore();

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
</script>

<style scoped></style>
