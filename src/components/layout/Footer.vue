<template>
  <footer class="bg-[var(--mega-dark-blue)] text-white text-center py-8 mt-10">
    <div class="container mx-auto flex flex-col justify-stert items-center gap-12">
      <div class="mb-4">
        <h3 class="sr-only uppercase text-[var(--light-blue)] font-bold mb-4">Navigation</h3>
        <ul class="flex items-center justify-center gap-10">
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'home' }">Home</router-link></li>
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'favorites' }">Favorites</router-link></li>
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'history' }">History</router-link></li>
          <li><router-link class="text-white border-transparent border-b-3 pb-1 hover:!border-white" :to="{ name: 'settings' }">Settings</router-link></li>
        </ul>
      </div>
      <div class="flex flex-col items-center justify-center gap-6">
        <router-link :to="{ name: 'home' }" class="text-[1.5rem] font-black text-[var(--primary-color)] leading-1"> AuraWeather </router-link>
        <span class="text-[.8rem]">© 2026 AuraWeather. All rights reserved</span>
        <a href="https://tobiasirigoyen.dev" class="text-[.725rem] mt-6 tracking-[.5px] underline">Made with 🤍 by Tobías Irigoyen</a>
      </div>
    </div>
  </footer>
</template>

<script lang="ts"></script>

<style lang="scss" scoped></style>
