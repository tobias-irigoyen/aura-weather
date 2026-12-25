<template>
  <section class="mt-6">
    <h2 class="text-[clamp(2.25rem,7vw,3.5rem)] leading-tight font-black">Favorites</h2>

    <p class="text-[var(--dark-grey)] max-w-xl">
      Your curated list of atmospheric observers. Monitor the pulse of the world
      from your most loved locations.
    </p>
    <div v-if="loading" class="flex justify-center items-center mx-auto mt-20">
      <Loader />
    </div>
    <p v-if="error" class="mt-8" role="alert">
      {{ error }}
      <button class="text-[var(--dark-blue)] font-semibold underline cursor-pointer" @click="load">Try again</button>
    </p>
    <div
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6 2xl:gap-8 mt-8"
      v-if="!loading"
    >
      <FavoriteCard
        v-for="fav in favoritesData"
        :key="fav.city"
        :city="fav.city"
        :country="fav.country"
        :temperature="fav.temperature"
        :weather-code="fav.weatherCode"
        :is-day="fav.isDay"
        @remove="remove"
      />
      <AddFavoriteCard @add="add" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import FavoriteCard from "../components/features/FavoriteCard.vue";
import AddFavoriteCard from "../components/features/AddFavoriteCard.vue";
import { useFavoritesStore } from "../stores/useFavoritesStore";
import { getCitySummaries, getErrorMessage, type CitySummary } from "../services/getWeather";
import Loader from "../components/common/Loader.vue";

const favoritesStore = useFavoritesStore();
const favoritesData = ref<CitySummary[]>([]);
const loading = ref(false);
const error = ref("");

// La ciudad nueva va primera, en el mismo orden en que queda guardada
const add = (weather: CitySummary) => {
  favoritesStore.addFavorite(weather.city);
  favoritesData.value.unshift(weather);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const remove = (city: string) => {
  favoritesStore.removeFavorite(city);
  favoritesData.value = favoritesData.value.filter((c) => c.city !== city);
};

const load = async () => {
  loading.value = true;
  error.value = "";

  try {
    const favorites = favoritesStore.favorites;
    const results = await getCitySummaries(favorites.map(({ city }) => city));

    // Si una ciudad falla, las demás se muestran igual
    favoritesData.value = results.flatMap((weather, index) =>
      weather ? [{ ...weather, city: favorites[index].city }] : [],
    );

    const missing = favorites.filter((_, index) => !results[index]);
    if (missing.length) {
      error.value = `We could not load ${missing.map(({ city }) => city).join(", ")}.`;
    }
  } catch (err) {
    error.value = getErrorMessage(err);
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>
