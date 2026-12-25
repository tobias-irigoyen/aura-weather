<template>
  <header class="bg-[#FBFBFC]">
    <nav
      :aria-label="t('nav.main')"
      class="container mx-auto flex items-center justify-center lg:justify-between px-4 sm:px-6 lg:px-8 py-3"
    >
      <router-link :to="{ name: 'home' }" class="text-[1.5rem] font-black text-[var(--dark-blue)]">AuraWeather</router-link>

      <!-- En celulares y tablets, las secciones y el idioma están en BottomNav -->
      <div class="hidden lg:flex items-center gap-8">
        <ul class="flex gap-8">
          <li v-for="link in links" :key="link">
            <router-link
              active-class="!border-b-3 !border-[var(--dark-blue)] pb-1 text-[var(--primary-color)] !font-black"
              class="--hovered-btn text-[var(--dark-grey)] !font-semibold"
              :to="{ name: link }"
              >{{ t(`nav.${link}`) }}</router-link
            >
          </li>
        </ul>
        <LanguageSwitcher />
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import LanguageSwitcher from "../common/LanguageSwitcher.vue";

const { t } = useI18n();
const links = ["home", "favorites", "history"];
</script>
