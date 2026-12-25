<template>
  <article
    class="relative flex flex-wrap sm:flex-nowrap justify-between items-center gap-3 sm:gap-4 bg-white py-4 px-4 sm:px-6 rounded-[40px] border-2 border-transparent hover:border-[var(--light-blue)] focus-within:border-[var(--light-blue)] transition-colors duration-200"
  >
    <div class="flex gap-3 sm:gap-5 items-center w-full sm:w-auto min-w-0">
      <div class="flex justify-center items-center shrink-0 rounded-full bg-[var(--ultra-light-blue)] size-10 sm:size-[3.25rem] text-[var(--dark-blue)]">
        <i v-if="loading" class="pi pi-spin pi-spinner text-[1rem]"></i>
        <WeatherIcon v-else-if="weather" :code="weather.weatherCode" :is-day="weather.isDay" :size="28" />
        <i v-else class="pi pi-map-marker text-[1.25rem]"></i>
      </div>

      <div class="min-w-0">
        <h4 class="font-bold text-[1.125rem] sm:text-[1.25rem] leading-tight mb-1 wrap-anywhere">
          <!-- El enlace se estira sobre toda la tarjeta; los botones quedan por encima -->
          <router-link
            :to="{ name: 'details', params: { slug: toSlug(city) } }"
            class="focus:outline-0 after:absolute after:inset-0 after:rounded-[40px]"
          >{{ cityName(city) }}</router-link>
        </h4>
        <p class="text-[var(--dark-grey)] text-[.875rem]">
          <template v-if="weather">{{ countryName(weather.countryCode, weather.country) }} · </template>{{ date }}
        </p>
      </div>
    </div>

    <div class="flex items-center justify-end gap-3 sm:gap-4 w-full sm:w-auto pl-[3.25rem] sm:pl-0 shrink-0">
      <template v-if="weather">
        <span class="hidden md:block rounded-full bg-[var(--light-blue)] text-[var(--dark-blue)] font-bold px-5 py-1">
          {{ t(getWeather(weather.weatherCode, weather.isDay).label) }}
        </span>
        <!-- "Ahora" aclara que es el clima actual y no el del momento de la búsqueda -->
        <div class="flex items-baseline sm:items-end sm:flex-col gap-2 sm:gap-0 mr-auto sm:min-w-[84px] sm:mr-4">
          <span class="uppercase tracking-[1px] text-[.75rem] font-semibold text-[var(--dark-grey)] leading-none">{{ t('history.now') }}</span>
          <span class="text-[1.5rem] sm:text-[1.75rem] font-black text-[var(--dark-blue)] leading-tight">{{ formatNumber(weather.temperature) }}°</span>
        </div>
      </template>

      <button
        type="button"
        class="relative z-10 p-1 cursor-pointer text-[var(--dark-blue)] hover:text-[var(--ultra-dark-blue)]"
        :aria-label="t(isFavorite ? 'favorites.remove' : 'favorites.add', { city: cityName(city) })"
        :aria-pressed="isFavorite"
        @click="favoritesStore.toggleFavorite(city)"
      >
        <i class="pi text-[1.25rem]" :class="isFavorite ? 'pi-heart-fill' : 'pi-heart'"></i>
      </button>
      <button
        type="button"
        class="relative z-10 p-1 cursor-pointer hover:text-[var(--dark-red)]"
        :aria-label="t('history.remove', { city: cityName(city) })"
        @click="showModal = true"
      >
        <i class="pi pi-trash text-[1.25rem]"></i>
      </button>
    </div>
  </article>
  <Modal :show-modal="showModal" :confirm-action="handleDelete" @close="showModal = false" :modal-title="t('history.modalTitle')" :modal-body="t('history.modalBody')" :confirm-button-text="t('common.confirmDelete')" :cancel-button-text="t('common.cancelDelete')" />
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import Modal from "../common/Modal.vue";
import WeatherIcon from "../common/WeatherIcon.vue";
import type { CitySummary } from "../../services/getWeather";
import { useLocale } from "../../composables/useLocale";
import { useFavoritesStore } from "../../stores/useFavoritesStore";
import { toSlug } from "../../utils/formatters";
import { getWeather } from "../../utils/weatherCodes";

const { t, cityName, countryName, formatNumber } = useLocale();

const props = defineProps<{
  city: string;
  date: string;
  weather?: CitySummary;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "delete", city: string): void;
}>();

const favoritesStore = useFavoritesStore();
const isFavorite = computed(() => favoritesStore.isFavorite(props.city));
const showModal = ref(false);

const handleDelete = () => emit("delete", props.city);
</script>
