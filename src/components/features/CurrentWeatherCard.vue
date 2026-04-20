<template> 
    <article class="bg-[linear-gradient(to_right,_#0058BA_60%,_#6C9FFF_100%)] w-full rounded-[40px] px-10 py-8 flex justify-between items-center">
        <div class="flex flex-col gap-4">
            <header class="flex flex-start items-center gap-4">
                <h2 class="font-black text-[3rem] text-white">{{ city }}</h2>
                <div @click="toggleFavorite" class="rounded-full bg-[rgba(171_214_255_/_0.6)] w-[50px] h-[50px] flex items-center justify-center">
                    <i v-if="isFavorite" class="pi pi-heart-fill text-white text-[2rem]"></i>
                    <i v-else class="pi pi-heart text-white text-[2rem]"></i>
                </div>
            </header>
            <span class="font-[1.125rem] text-white mb-auto">{{ date }}</span>
            <div class="text-[var(--dark-blue)] rounded-full bg-[var(--light-blue)] px-5 py-1 mt-6 max-w-max uppercase tracking-[1px] font-semibold">{{ weatherLabel }}</div>
        </div>
        <div class="flex flex-col justify-center items-end">
            <div class="flex justify-center items-center">
                <span class="text-[10rem] text-white font-bold">{{ temperature }}°</span>
                <i class="pi mr-1 text-white text-[5rem]" :class="weatherIcon"></i>
            </div>
            <Button :is-link="true" :href="slug" :content="'View Details'" />
        </div>
    </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Button from "../common/Button.vue";
import { useFavoritesStore } from "../../stores/useFavoritesStore"

const props = defineProps<{
  city: string;
  temperature: number;
  weatherCode: number;
  date: string;
  weatherLabel: string;
  weatherIcon: string;
  slug?: string;
}>();

const favoritesStore = useFavoritesStore();

// 🔥 Computed en vez de ref
const isFavorite = computed(() =>
  favoritesStore.favorites.some(
    (c) => c.city.toLowerCase() === props.city.toLowerCase()
  )
);

// Acción para toggle
const toggleFavorite = () => {
  console.log("click!");
  favoritesStore.toggleFavorite(props.city);
};
</script>

<style scoped>
</style>
