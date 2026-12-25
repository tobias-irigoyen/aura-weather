<template>
  <section class="mt-6">
    <div class="flex flex-wrap justify-between items-end gap-x-6 gap-y-3">
      <div>
        <h2 class="text-[clamp(2.25rem,7vw,3.5rem)] leading-tight font-black">History</h2>
        <p class="text-[var(--dark-grey)]">Review your atmospheric journeys across the globe.</p>
      </div>
      <button
        v-if="recentStore.searches.length"
        type="button"
        class="--hovered-btn shrink-0 font-semibold"
        @click="showModal = true"
      >
        Clear all
      </button>
    </div>

    <p v-if="hasError && recentStore.searches.length" class="mt-8" role="alert">
      We could not load the weather for some cities.
      <button type="button" class="text-[var(--dark-blue)] font-semibold underline cursor-pointer" @click="load">Try again</button>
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
      class="mt-10 py-16 px-6 rounded-[40px] border-dashed border-2 border-[var(--light-grey)] flex flex-col items-center text-center"
    >
      <div class="flex items-center justify-center w-[60px] h-[60px] rounded-full bg-white mb-4">
        <i class="pi pi-history text-[1.25rem] text-[var(--dark-blue)]"></i>
      </div>
      <h3 class="font-bold text-[1.25rem]">No searches yet</h3>
      <p class="text-[var(--dark-grey)] mb-6">The cities you search for will show up here.</p>
      <router-link
        :to="{ name: 'home' }"
        class="bg-[var(--dark-blue)] text-white px-8 py-3 rounded-full font-semibold hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200"
      >
        Search for a city
      </router-link>
    </div>

    <Modal
      :show-modal="showModal"
      :confirm-action="recentStore.clear"
      modal-title="Clear history"
      modal-body="Are you sure you want to delete all your searches?"
      confirm-button-text="Yes, delete all"
      cancel-button-text="No, keep them"
      @close="showModal = false"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRecentSearchesStore } from "../stores/useRecentSearches";
import { getCitySummaries, type CitySummary } from "../services/getWeather";
import HistorySearchCard from "../components/features/HistorySearchCard.vue";
import Modal from "../components/common/Modal.vue";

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

const format = (timestamp: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", options).format(timestamp);

const time = { hour: "2-digit", minute: "2-digit" } as const;

// Las búsquedas ya vienen de la más nueva a la más vieja. La fecha muestra solo lo que
// el título del grupo no dice
const groups = computed(() => {
  const now = new Date();
  const daysAgo = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days).getTime();

  const periods = [
    { title: "Today", from: daysAgo(0), options: time },
    { title: "Yesterday", from: daysAgo(1), options: time },
    { title: "Last 7 days", from: daysAgo(6), options: { weekday: "long", ...time } as const },
    { title: "Older", from: -Infinity, options: { day: "numeric", month: "long", year: "numeric" } as const },
  ];

  return periods
    .map(({ title, from, options }, index) => ({
      title,
      items: recentStore.searches
        .filter(({ searchedAt }) => searchedAt >= from && (index === 0 || searchedAt < periods[index - 1].from))
        .map(({ city, searchedAt }) => ({ city, date: format(searchedAt, options) })),
    }))
    .filter(({ items }) => items.length);
});
</script>
