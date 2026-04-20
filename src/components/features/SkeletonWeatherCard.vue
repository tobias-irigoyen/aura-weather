<template>
  <article
    class="bg-[var(--grey)] w-full rounded-[40px] px-10 py-8 flex justify-between items-center"
  >
    <div class="flex flex-col gap-4">
      <header class="flex flex-start items-center gap-4">
        <div class="flex flex-col items-start justify-start">
          <div class="h-8 w-24 bg-white/20 rounded-lg animate-pulse mb-2"></div>
          <div class="h-12 w-48 bg-white/20 rounded-lg animate-pulse"></div>
        </div>
        <div class="rounded-full bg-white/20 w-[50px] h-[50px] animate-pulse"></div>
      </header>
      <div class="h-6 w-32 bg-white/20 rounded-lg animate-pulse mb-auto"></div>
      <div class="h-8 w-40 bg-white/20 rounded-full animate-pulse mt-6"></div>
    </div>
    <div class="flex flex-col justify-center items-end">
      <div class="flex justify-center items-center">
        <div class="w-80 h-32 bg-white/20 rounded-lg animate-pulse mr-4"></div>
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
