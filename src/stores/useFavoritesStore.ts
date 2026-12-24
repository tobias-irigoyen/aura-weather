// src/stores/useFavoritesStore.ts
import { defineStore } from "pinia";

type FavoriteCity = {
  city: string;
};

export const useFavoritesStore = defineStore("favorites", {
  state: () => ({
    favorites: [] as FavoriteCity[],
  }),

  persist: {
    key: "favorite-cities",
    storage: localStorage,
    pick: ["favorites"],
  },

  getters: {
    isFavorite: (state) => (city: string) =>
      state.favorites.some((c) => c.city.toLowerCase() === city.toLowerCase()),
  },

  actions: {
    addFavorite(city: string) {
      if (!city) return;

      const exists = this.favorites.some(
        (c) => c.city.toLowerCase() === city.toLowerCase()
      );

      if (!exists) {
        this.favorites.unshift({ city });
      }
    },

    removeFavorite(city: string) {
      this.favorites = this.favorites.filter(
        (c) => c.city.toLowerCase() !== city.toLowerCase()
      );
    },

    toggleFavorite(city: string) {
      const exists = this.favorites.some(
        (c) => c.city.toLowerCase() === city.toLowerCase()
      );

      if (exists) {
        this.removeFavorite(city);
      } else {
        this.addFavorite(city);
      }
    },
  },
});