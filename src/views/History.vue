<template>
  <div class="mt-6">
    <h2 class="text-[3.5rem] font-black">History</h2>
    <p class="text-[var(--dark-grey)]">Review your atmospheric journeys across the globe.</p>
    <div class="flex flex-col gap-2 mt-6">
      <h3 class="uppercase tracking-[2px] text-[var(--ultra-dark-grey)] text-[.875rem] font-semibold mb-4 mt-4">Recent Searches</h3>
      <HistorySearchCard v-for="item in recentStore.searches"  :key="item.searchedAt" :searchedAt="item.searchedAt" @delete="deleteCard" :city="item.city" :date="formatDate(new Date(item.searchedAt)) + ', ' + formatTime(item.searchedAt)" />
    </div>
  </div>
</template> 

<script setup lang="ts">
import { useRecentSearchesStore } from "../stores/useRecentSearches";
import HistorySearchCard from "../components/features/HistorySearchCard.vue";

const recentStore = useRecentSearchesStore();

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};  

const deleteCard = (searchedAt: number) => {
  recentStore.searches = recentStore.searches.filter(
    item => item.searchedAt !== searchedAt
  );
};

</script>

<style scoped>
</style>