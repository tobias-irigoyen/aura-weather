<template>
  <section class="mt-6">
    <h2 class="text-[3.5rem] font-black">Favorites</h2>

    <p class="text-[var(--dark-grey)] max-w-[33%]">
      Your curated list of atmospheric observers. Monitor the pulse of the world
      from your most loved locations.
    </p>
    <div v-if="loading" class="flex justify-center items-center mx-auto mt-20">
      <Loader />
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
        :weather-label="fav.weatherLabel"
        @remove="remove"
      />
      <article
        class="h-100 max-h-[307px] w-[25%] rounded-[40px] border-dashed border-2 border-[var(--light-grey)] flex flex-col justify-center items-center gap-4"
      >
        <router-link :to="'/'" class="group">
          <div class="flex items-center justify-center w-[60px] h-[60px] rounded-full bg-white hover:bg-[var(--dark-blue)] transition-colors duration-200">
            <i class="pi pi-plus text-[var(--dark-blue)] group-hover:text-white transition-colors duration-200"></i>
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
import { getCityWeather, getWeatherLabel } from "../services/getWeather";
import Loader from "../components/common/Loader.vue";

const favoritesStore = useFavoritesStore();
const favoritesData = ref<any[]>([]);
const loading = ref(false);
const remove = (city: string) => {
  favoritesStore.removeFavorite(city);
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
        weatherLabel: getWeatherLabel(weather.current.weatherCode),
      };
    }),
  );

  favoritesData.value = results;
  loading.value = false;
});
</script>
