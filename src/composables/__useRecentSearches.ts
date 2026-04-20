import { defineStore } from "pinia";

type RecentSearch = {
  city: string;
  searchedAt: number;
};

export const useRecentSearchesStore = defineStore("recentSearches", {
  state: () => ({
    searches: [] as RecentSearch[],
  }),
  
  persist: true,

  actions: {
    addSearch(city: string) {
      this.searches = this.searches.filter(
        (s) => s.city.toLowerCase() !== city.toLowerCase()
      );

      this.searches.unshift({
        city,
        searchedAt: Date.now(),
      });

      this.searches = this.searches.slice(0, 5);
    },

    // 👉 SOLO agregás esto
    removeSearch(city: string) {
      if (this.searches.length <= 1) {
        this.clear(); // reutilizás lo que ya tenías
        return;
      }

      this.searches = this.searches.filter(
        (s) => s.city.toLowerCase() !== city.toLowerCase()
      );
    },

    // 👇 lo dejás tal cual
    clear() {
      this.searches = [];
    },
  },
});