<template>
  <section class="mt-6">
    <div class="flex flex-wrap justify-between items-end gap-x-6 gap-y-3">
      <div>
        <h2 class="text-[clamp(2.25rem,7vw,3.5rem)] leading-tight font-black">{{ t('history.title') }}</h2>
        <p class="text-[var(--dark-grey)]">{{ t('history.subtitle') }}</p>
      </div>
      <button
        v-if="recentStore.searches.length"
        type="button"
        class="--hovered-btn shrink-0 font-semibold"
        @click="showModal = true"
      >
        {{ t('history.clearAll') }}
      </button>
    </div>

    <!-- Una vez abierto, el buscador queda a mano para sumar más ciudades -->
    <div v-if="isSearching && recentStore.searches.length" class="mt-8">
      <SearchBar :search="search" :loading="searching" />
      <p v-if="searchError" class="mt-3 text-center text-[var(--dark-red)]" role="alert">{{ t(searchError) }}</p>
    </div>

    <p v-if="hasError && recentStore.searches.length" class="mt-8" role="alert">
      {{ t('history.loadError') }}
      <button type="button" class="text-[var(--dark-blue)] font-semibold underline cursor-pointer" @click="load">{{ t('common.tryAgain') }}</button>
    </p>

    <div v-for="group in groups" :key="group.title" class="mt-10">
      <h3 class="uppercase tracking-[2px] text-[var(--ultra-dark-grey)] text-[.875rem] font-semibold mb-4">{{ group.title }}</h3>
      <div class="flex flex-col gap-4">
        <HistorySearchCard
          v-for="item in group.items"
          :key="item.city"
          :city="item.city"
          :date="item.date"
          :weather="weatherByCity[item.city]"
          :loading="loading"
          @delete="recentStore.removeSearch"
        />
      </div>
    </div>

    <div
      v-if="!recentStore.searches.length"
      class="mt-10 py-16 px-4 sm:px-6 rounded-[40px] border-dashed border-2 border-[var(--light-grey)] flex flex-col items-center text-center"
    >
      <div class="flex items-center justify-center w-[60px] h-[60px] rounded-full bg-white mb-4">
        <i class="pi pi-history text-[1.25rem] text-[var(--dark-blue)]"></i>
      </div>
      <h3 class="font-bold text-[1.25rem]">{{ t('history.emptyTitle') }}</h3>
      <p class="text-[var(--dark-grey)] mb-6">{{ t('history.emptyBody') }}</p>
      <div v-if="isSearching" class="w-full">
        <SearchBar ref="searchBar" :search="search" :loading="searching" />
        <p v-if="searchError" class="mt-3 text-center text-[var(--dark-red)]" role="alert">{{ t(searchError) }}</p>
      </div>
      <button
        v-else
        type="button"
        class="bg-[var(--dark-blue)] text-white px-8 py-3 rounded-full font-semibold cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200"
        @click="openSearch"
      >
        {{ t('search.label') }}
      </button>
    </div>

    <Modal
      :show-modal="showModal"
      :confirm-action="recentStore.clear"
      :modal-title="t('history.clearTitle')"
      :modal-body="t('history.clearBody')"
      :confirm-button-text="t('history.clearConfirm')"
      :cancel-button-text="t('history.clearCancel')"
      @close="showModal = false"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRecentSearchesStore } from "../stores/useRecentSearches";
import {
  getCitySummaries,
  getCitySummary,
  getErrorKey,
  saveCity,
  type CitySuggestion,
  type CitySummary,
} from "../services/getWeather";
import { useLocale } from "../composables/useLocale";
import HistorySearchCard from "../components/features/HistorySearchCard.vue";
import SearchBar from "../components/features/SearchBar.vue";
import Modal from "../components/common/Modal.vue";

const { t, formatDate } = useLocale();
const recentStore = useRecentSearchesStore();

// Un solo pedido para todas las tarjetas, en lugar de que cada una haga el suyo
const weatherByCity = ref<Record<string, CitySummary>>({});
const loading = ref(false);
const hasError = ref(false);
const showModal = ref(false);

const load = async () => {
  loading.value = true;
  hasError.value = false;

  try {
    const cities = recentStore.searches.map(({ city }) => city);
    const results = await getCitySummaries(cities);
    results.forEach((weather, index) => {
      if (weather) weatherByCity.value[cities[index]] = weather;
      else hasError.value = true;
    });
  } catch {
    // Sin el clima, el historial se puede usar igual
    hasError.value = true;
  } finally {
    loading.value = false;
  }
};

onMounted(load);

const searchBar = ref<InstanceType<typeof SearchBar> | null>(null);
const isSearching = ref(false);
const searching = ref(false);
const searchError = ref("");

const openSearch = async () => {
  isSearching.value = true;
  await nextTick();
  searchBar.value?.focus();
};

// Al vaciar el historial se cierra el buscador y vuelve el botón
watch(
  () => recentStore.searches.length,
  (total) => {
    if (total) return;
    isSearching.value = false;
    searchError.value = "";
  }
);

// Si se busca otra ciudad antes de que llegue la respuesta, solo vale la última búsqueda
let lastSearch = 0;

// La ciudad encontrada se suma al historial, sin salir de esta página
const search = async (query: string | CitySuggestion): Promise<boolean> => {
  const currentSearch = ++lastSearch;
  searching.value = true;
  searchError.value = "";

  try {
    const weather = await getCitySummary(typeof query === "string" ? query : await saveCity(query));
    if (currentSearch !== lastSearch) return false;

    weatherByCity.value[weather.city] = weather;
    recentStore.addSearch(weather.city);
    return true;
  } catch (err) {
    if (currentSearch === lastSearch) searchError.value = getErrorKey(err);
    return false;
  } finally {
    if (currentSearch === lastSearch) searching.value = false;
  }
};

const time = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const;

// Las búsquedas ya vienen de la más nueva a la más vieja. La fecha muestra solo lo que
// el título del grupo no dice
const groups = computed(() => {
  const now = new Date();
  const daysAgo = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days).getTime();

  const periods = [
    { title: t("history.today"), from: daysAgo(0), options: time },
    { title: t("history.yesterday"), from: daysAgo(1), options: time },
    { title: t("history.lastWeek"), from: daysAgo(6), options: { weekday: "long", ...time } as const },
    { title: t("history.older"), from: -Infinity, options: { day: "numeric", month: "long", year: "numeric" } as const },
  ];

  return periods
    .map(({ title, from, options }, index) => ({
      title,
      items: recentStore.searches
        .filter(({ searchedAt }) => searchedAt >= from && (index === 0 || searchedAt < periods[index - 1].from))
        .map(({ city, searchedAt }) => ({ city, date: formatDate(searchedAt, options) })),
    }))
    .filter(({ items }) => items.length);
});
</script>
