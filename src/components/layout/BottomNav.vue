<template>
  <!-- El contenedor ocupa todo el ancho, pero solo la barra recibe los toques. En tablets
       y en celulares en horizontal, el texto va al lado del ícono -->
  <nav
    :aria-label="t('nav.sections')"
    class="lg:hidden fixed inset-x-0 bottom-0 z-40 container mx-auto px-4 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
  >
    <ul
      class="pointer-events-auto grid grid-cols-4 gap-1 p-1.5 sm:gap-2 sm:p-2 rounded-[1.75rem] border border-[var(--ultra-light-blue)] bg-white/90 backdrop-blur-md shadow-[0_8px_30px_rgba(0,42,90,0.22)]"
    >
      <li v-for="{ name, icon } in links" :key="name">
        <router-link
          :to="{ name }"
          :class="[
            itemClass,
            route.name === name ? 'bg-[var(--dark-blue)] text-white' : inactiveClass,
          ]"
        >
          <component :is="icon" class="size-6" aria-hidden="true" />
          {{ t(`nav.${name}`) }}
        </router-link>
      </li>
      <!-- Son dos idiomas: el botón pasa directamente al otro, y lo nombra en ese idioma -->
      <li>
        <button
          type="button"
          :lang="otherLocale.code"
          class="w-full cursor-pointer"
          :class="[itemClass, inactiveClass]"
          @click="setLocale(otherLocale.code)"
        >
          <Languages class="size-6" aria-hidden="true" />
          {{ otherLocale.name }}
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Heart, History, House, Languages } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { LOCALES, locale, setLocale } from "../../i18n";

const { t } = useI18n();
const route = useRoute();
const otherLocale = computed(() => LOCALES.find(({ code }) => code !== locale.value)!);

const itemClass =
  "flex flex-col items-center justify-center gap-0.5 rounded-[1.4rem] py-2 sm:flex-row sm:gap-2.5 sm:py-3 [@media(max-height:30rem)]:flex-row [@media(max-height:30rem)]:gap-2 [@media(max-height:30rem)]:py-2 text-[.75rem] sm:text-base font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--dark-blue)]";
const inactiveClass =
  "text-[#5b5f61] hover:text-[var(--dark-blue)] active:bg-[var(--ultra-light-blue)]";

const links = [
  { name: "home", icon: House },
  { name: "favorites", icon: Heart },
  { name: "history", icon: History },
];
</script>
