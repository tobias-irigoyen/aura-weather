<template>
  <article
    class="bg-[var(--mega-light-blue)] min-h-[195px] border-[var(--ultra-light-blue)] border max-w-max rounded-[35px] px-10 py-6 flex justify-between items-center"
  >
    <div class="flex flex-col gap-4 items-center justify-center">
      <header class="flex flex-start items-center gap-4">
        <span class="font-black text-[1rem] text-[var(--dark-blue)]">{{ day }}</span>
      </header>
      <div class="flex flex-col gap-2 items-center justify-center">
        <i :class="weatherIcon" class="text-[2rem] text-[var(--dark-blue)]"></i>
        <span class="font-black text-[1.5rem] text-black">{{ maxTemp }}°</span>
        <span class="font-semibold text-[.875rem] text-[var(--dark-grey)]">{{ minTemp }}°</span>
      </div>
    </div>  
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  day: string;
  maxTemp: number;
  minTemp: number;
  weatherIcon: string;
}>();
</script>
<style scoped></style>
