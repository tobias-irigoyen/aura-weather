<template>
  <article
    class="min-h-[12rem] border shrink-0 snap-start w-28 sm:w-32 lg:w-auto rounded-[2rem] px-2 py-6 flex justify-center items-center"
    :class="
      isToday
        ? 'bg-[var(--dark-blue)] border-[var(--dark-blue)] text-white'
        : 'bg-[var(--mega-light-blue)] border-[var(--ultra-light-blue)] text-[var(--dark-blue)]'
    "
    :aria-current="isToday ? 'date' : undefined"
  >
    <div class="flex flex-col gap-4 items-center justify-center">
      <header class="flex flex-start items-center gap-4">
        <span class="font-black text-[1rem] uppercase">{{ isToday ? t('detail.today') : formatDate(date, { weekday: 'short' }) }}</span>
      </header>
      <div class="flex flex-col gap-2 items-center justify-center">
        <WeatherIcon :code="weatherCode" class="size-9" />
        <span class="font-black text-[1.5rem]" :class="{ 'text-black': !isToday }">{{ maxTemp }}°</span>
        <span class="font-semibold text-[.875rem]" :class="isToday ? 'text-white/85' : 'text-[var(--dark-grey)]'">{{ minTemp }}°</span>
        <span
          class="flex items-center gap-1 font-semibold text-[.875rem]"
          :title="t('detail.rainChance')"
        >
          <Droplet :size="14" aria-hidden="true" />
          <span class="sr-only">{{ t('detail.rainChance') }}:</span>
          {{ rainChance === null ? "–" : `${rainChance}%` }}
        </span>
      </div>
    </div>  
  </article>
</template>

<script setup lang="ts">
import { Droplet } from "@lucide/vue";
import { useLocale } from "../../composables/useLocale";
import WeatherIcon from "../common/WeatherIcon.vue";

const { t, formatDate } = useLocale();

defineProps<{
  date: Date;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  rainChance: number | null;
  isToday?: boolean;
}>();
</script>
<style scoped></style>
