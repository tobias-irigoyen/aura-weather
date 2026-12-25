<template>
  <header class="bg-[#FBFBFC]">
    <nav
      aria-label="Main"
      class="container mx-auto flex items-center justify-center lg:justify-between px-4 sm:px-6 lg:px-8 py-3"
    >
      <router-link :to="{ name: 'home' }" class="text-[1.5rem] font-black text-[var(--dark-blue)]">AuraWeather</router-link>

      <!-- En celulares y tablets, las secciones están en BottomNav -->
      <ul class="hidden lg:flex gap-8">
        <li v-for="link in links" :key="link">
          <router-link
            active-class="!border-b-3 !border-[var(--dark-blue)] pb-1 text-[var(--primary-color)] !font-black"
            class="--hovered-btn text-[var(--dark-grey)] !font-semibold"
            :to="{ name: link.toLowerCase() }"
            >{{ link }}</router-link
          >
        </li>
      </ul>
    </nav>
  </header>
</template>

<script setup lang="ts">
const links = ["Home", "Favorites", "History"];
</script>
