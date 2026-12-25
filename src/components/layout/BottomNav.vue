<template>
  <!-- El contenedor ocupa todo el ancho, pero solo la barra recibe los toques. En tablets
       y en celulares en horizontal, el texto va al lado del ícono -->
  <nav
    aria-label="Sections"
    class="lg:hidden fixed inset-x-0 bottom-0 z-40 container mx-auto px-4 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
  >
    <ul
      class="pointer-events-auto grid grid-cols-3 gap-1 p-1.5 sm:gap-2 sm:p-2 rounded-[1.75rem] border border-[var(--ultra-light-blue)] bg-white/90 backdrop-blur-md shadow-[0_8px_30px_rgba(0,42,90,0.22)]"
    >
      <li v-for="{ name, label, icon } in links" :key="name">
        <router-link
          :to="{ name }"
          class="flex flex-col items-center justify-center gap-0.5 rounded-[1.4rem] py-2 sm:flex-row sm:gap-2.5 sm:py-3 [@media(max-height:30rem)]:flex-row [@media(max-height:30rem)]:gap-2 [@media(max-height:30rem)]:py-2 text-[.75rem] sm:text-base font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--dark-blue)]"
          :class="
            route.name === name
              ? 'bg-[var(--dark-blue)] text-white'
              : 'text-[#5b5f61] hover:text-[var(--dark-blue)] active:bg-[var(--ultra-light-blue)]'
          "
        >
          <component :is="icon" class="size-6" aria-hidden="true" />
          {{ label }}
        </router-link>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { Heart, History, House } from "@lucide/vue";
import { useRoute } from "vue-router";

const route = useRoute();

const links = [
  { name: "home", label: "Home", icon: House },
  { name: "favorites", label: "Favorites", icon: Heart },
  { name: "history", label: "History", icon: History },
];
</script>
