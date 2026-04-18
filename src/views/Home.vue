<template>
  <main class="min-h-screen pt-[100px]">
    <HeroText />
    <Search />
    <RecentSearches />
  </main>
</template>

<script setup lang="ts">
  import HeroText from '../components/common/HeroText.vue';
  import Search from '../components/features/Search.vue';
  import RecentSearches from '../components/features/RecentSearches.vue';
</script>

<style scoped>
</style>