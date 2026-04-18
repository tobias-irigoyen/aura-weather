<template>
  <header class="bg-[#FBFBFC]">
    <nav class="container px-4 mx-auto text-white relative z-50">
      <!-- Top bar -->
      <div class="menu-container flex items-center justify-between px-4 py-3">
        <!-- Logo -->
        <div class="text-[1.5rem] font-black text-[var(--primary-color)]">
          <router-link :to="{ name: 'home' }"> AuraWeather </router-link>
        </div>

        <!-- Desktop -->
        <ul class="hidden md:flex gap-8">
          <li v-for="link in links" :key="link">
            <router-link
              active-class="border-b-3 border-[var(--primary-color)] pb-1 text-[var(--primary-color)] font-semibold"
              class="text-[var(--dark-grey)] hover:text-[var(--dark-blue)] hover:border-b-3 hover:border-[var(--primary-color)] hover:pb-1"
              :to="{ name: link.toLowerCase() }"
              >{{ link }}</router-link
            >
          </li>
        </ul>

        <div>
          <router-link :to="{ name: 'settings' }"
            ><span class="sr-only">Settings</span
            ><i
              class="settings-btn pi pi-cog text-[1.25rem] text-[var(--dark-grey)] hover:text-[var(--primary-color)]"
            ></i
          ></router-link>
        </div>

        <button class="text-2xl md:hidden" @click="handleToggle">
          <i
            class="text-[var(--dark-grey)]"
            :class="menuIsOpen ? 'pi pi-times' : 'pi pi-bars'"
          ></i>
        </button>
      </div>

      <!-- Mobile Menu -->
      <div
        v-show="menuIsOpen"
        class="md:hidden bg-gray-800 absolute left-0 right-0 mx-auto"
      >
        <ul class="flex flex-col px-4 py-3 gap-3">
          <li v-for="link in links" :key="link">
            <router-link
              :to="{ name: link.toLowerCase() }"
              class="block py-2 w-full text-left hover:text-gray-300"
              @click="menuIsOpen = false"
            >
              {{ link }}
            </router-link>
          </li>
        </ul>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref } from "vue";

const menuIsOpen = ref(false);
const links = ["Home", "Favorites", "History"];

let locked = false;

const handleToggle = () => {
  if (locked) return;

  locked = true;
  menuIsOpen.value = !menuIsOpen.value;

  requestAnimationFrame(() => {
    locked = false;
  });
};
</script>

<style lang="scss" scoped>
@media all and (max-width: 768px) {
  .menu-container {
    flex-direction: row-reverse;
  }
  .settings-btn {
    display: none;
  }
}
</style>
