<template>
  <div class="min-h-screen flex flex-col bg-gray-100">
    <Header />
    <main class="flex-1">
      <div class="container mx-auto px-4 py-6">
        <slot />
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import Header from "./Header.vue";
import Footer from "./Footer.vue";
</script>

<style lang="scss" scoped></style>