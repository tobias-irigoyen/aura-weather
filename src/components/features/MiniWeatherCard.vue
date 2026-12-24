<template>
  <article
    class="bg-[var(--mega-light-blue)] min-h-[195px] border-[var(--ultra-light-blue)] border max-w-max rounded-[35px] px-10 py-6 flex justify-between items-center"
  >
    <div class="flex flex-col gap-4 items-center justify-center">
      <header class="flex flex-start items-center gap-4">
        <span class="font-black text-[1rem] text-[var(--dark-blue)]">{{ day }}</span>
      </header>
      <div class="flex flex-col gap-2 items-center justify-center">
        <WeatherIcon :code="weatherCode" :size="36" class="text-[var(--dark-blue)]" />
        <span class="font-black text-[1.5rem] text-black">{{ maxTemp }}°</span>
        <span class="font-semibold text-[.875rem] text-[var(--dark-grey)]">{{ minTemp }}°</span>
        <span
          class="flex items-center gap-1 font-semibold text-[.875rem] text-[var(--dark-blue)]"
          title="Chance of rain"
        >
          <Droplet :size="14" aria-hidden="true" />
          <span class="sr-only">Chance of rain:</span>
          {{ rainChance === null ? "–" : `${rainChance}%` }}
        </span>
      </div>
    </div>  
  </article>
</template>

<script setup lang="ts">
import { Droplet } from "@lucide/vue";
import WeatherIcon from "../common/WeatherIcon.vue";

defineProps<{
  day: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  rainChance: number | null;
}>();
</script>
<style scoped></style>
