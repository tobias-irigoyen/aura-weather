import { defineStore } from "pinia";

type RecentSearch = {
  city: string;
  searchedAt: number;
};

export const useRecentSearchesStore = defineStore("recentSearches", {
  state: () => ({
    searches: [] as RecentSearch[],
  }),

  // Configuración de persistencia
  persist: {
    key: "recent-searches", // Nombre en localStorage
    storage: localStorage,   // Usamos localStorage como almacenamiento
    paths: ["searches"],     // Solo persistir la parte del estado 'searches'
  },

  actions: {
    addSearch(city: string): void {
      if (!city) return;

      const normalized = city.toLowerCase();

      // Evitar duplicados
      this.searches = this.searches.filter(
        (s) => s.city.toLowerCase() !== normalized
      );

      // Agregar la nueva búsqueda al principio
      const newSearch = {
        city,
        searchedAt: Date.now(),
      };
      this.searches.unshift(newSearch);

      // Limitar a 10 elementos
      if (this.searches.length > 10) {
        this.searches.pop();
      }
    },

    removeSearch(city: string): void {
      // Eliminar búsqueda
      this.searches = this.searches.filter(
        (s) => s.city.toLowerCase() !== city.toLowerCase()
      );
    },

    clear(): void {
      // Limpiar todas las búsquedas
      this.searches = [];
    },
    removeHistoryCard(index: number) {
      this.searches.splice(index, 1);
    }
  },
});