<template>
  <footer class="bg-[var(--mega-dark-blue)] text-white text-center pt-8 pb-32 lg:pb-8 mt-10">
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-stert items-center gap-12">
      <div class="mb-4">
        <h3 class="sr-only uppercase text-[var(--light-blue)] font-bold mb-4">{{ t('nav.navigation') }}</h3>
        <ul class="flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-10 gap-y-4">
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'home' }">{{ t('nav.home') }}</router-link></li>
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'favorites' }">{{ t('nav.favorites') }}</router-link></li>
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'history' }">{{ t('nav.history') }}</router-link></li>
        </ul>
      </div>
      <div class="flex flex-col items-center justify-center gap-6">
        <router-link :to="{ name: 'home' }" class="text-[1.5rem] font-black text-white leading-1">AuraWeather</router-link>
        <span class="text-[.8rem] mb-4">{{ t('footer.rights') }}</span>
        <a href="https://tobiasirigoyen.dev" class="text-[.725rem] mt-6 tracking-[.5px] underline">{{ t('footer.madeBy') }}</a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<style lang="scss" scoped></style>
