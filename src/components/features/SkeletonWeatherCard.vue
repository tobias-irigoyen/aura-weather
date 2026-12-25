<template>
  <article
    class="bg-[var(--grey)] w-full rounded-[2rem] md:rounded-[40px] px-6 py-6 md:px-10 md:py-8 flex flex-col md:flex-row justify-between md:items-center gap-6"
  >
    <div class="flex flex-col gap-4">
      <header class="flex items-center justify-between md:justify-start gap-4">
        <div class="flex flex-col items-start justify-start">
          <div class="h-8 w-24 bg-white/20 rounded-lg animate-pulse mb-2"></div>
          <div class="h-12 w-40 md:w-48 bg-white/20 rounded-lg animate-pulse"></div>
        </div>
        <div class="rounded-full bg-white/20 shrink-0 w-[3.125rem] h-[3.125rem] animate-pulse"></div>
      </header>
      <div class="h-6 w-32 bg-white/20 rounded-lg animate-pulse mb-auto"></div>
      <div class="h-8 w-40 bg-white/20 rounded-full animate-pulse mt-6"></div>
    </div>
    <div class="flex flex-col justify-center md:items-end">
      <div class="flex md:justify-center items-center">
        <div class="w-full md:w-60 lg:w-80 h-20 md:h-32 bg-white/20 rounded-lg animate-pulse"></div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
// Componente de skeleton loading para CurrentWeatherCard
</script>

<style scoped>
@keyframes pulse {
  0%, 100% {
    opacity: 0.4;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
