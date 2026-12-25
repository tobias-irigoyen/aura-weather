<template>
  <div class="min-h-screen flex flex-col bg-gray-100">
    <Header />
    <main class="flex-1">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <slot />
      </div>
    </main>
    <Footer />
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import Header from "./Header.vue";
import Footer from "./Footer.vue";
import BottomNav from "./BottomNav.vue";
</script>

<style lang="scss" scoped></style>