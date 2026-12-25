<template>
  <main class="min-h-screen pt-10 sm:pt-16 lg:pt-[100px]">
    <HeroText />
    <Search />
    <PopularCities />
  </main>
</template>

<script setup lang="ts">
import HeroText from '../components/common/HeroText.vue';
import Search from '../components/features/Search.vue'; 
import PopularCities from '../components/features/PopularCities.vue';

</script>

<style scoped>
</style>