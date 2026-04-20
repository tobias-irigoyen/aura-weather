<template>
  <section class="mt-6">
    <h2 class="text-[3.5rem] font-black">Favorites</h2>

    <p class="text-[var(--dark-grey)] max-w-[33%]">
      Your curated list of atmospheric observers. Monitor the pulse of the world
      from your most loved locations.
    </p>

    <div v-if="loading" class="mt-6 mx-auto">
      <i
        class="pi pi-spin pi-spinner text-4xl text-[var(--primary-color)] mx-auto"
      ></i>
    </div>
    <div
      class="flex flex-wrap justify-start items-stretch w-full gap-10 mt-8"
      v-else
    >
      <FavoriteCard
        v-for="fav in favoritesData"
        :key="fav.city"
        :city="fav.city"
        :country="fav.country"
        :temperature="fav.temperature"
        :weather-code="fav.weatherCode"
        @remove="remove"
      />
      <article
        class="h-100 max-h-[307px] w-[25%] rounded-[40px] border-dashed border-2 border-[var(--light-grey)] flex flex-col justify-center items-center gap-4"
      >
        <router-link :to="'/'">
          <div
            class="flex items-center justify-center w-[60px] h-[60px] rounded-full bg-white hover:bg-[var(--dark-blue)]"
          >
            <i class="pi pi-plus text-[var(--dark-blue)]"></i>
          </div>
        </router-link>
        <div>
          <h3 class="font-bold text-[var(--ultra-dark-grey)] text-center">Add New City</h3>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import FavoriteCard from "../components/features/FavoriteCard.vue";
import { useFavoritesStore } from "../stores/useFavoritesStore";
import { getCityWeather } from "../services/getWeather";

const favoritesStore = useFavoritesStore();
const favoritesData = ref<any[]>([]);
const loading = ref(false);
const remove = (city: string) => {
  favoritesStore.removeFavorite(city);

  // también lo saco del render
  favoritesData.value = favoritesData.value.filter((c) => c.city !== city);
};

onMounted(async () => {
  loading.value = true;
  const results = await Promise.all(
    favoritesStore.favorites.map(async (fav) => {
      const weather = await getCityWeather(fav.city);

      return {
        city: weather.city,
        country: weather.country,
        temperature: weather.current.temperature,
        weatherCode: weather.current.weatherCode,
      };
    }),
  );

  favoritesData.value = results;
  loading.value = false;
});
</script>
