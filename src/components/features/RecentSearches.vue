<template>
  <div>
    <div class="flex justify-between items-center gap-4 mb-6">
      <h2 class="font-bold text-[1.25rem]">{{ t('recent.title') }}</h2>
      <button class="--hovered-btn shrink-0 text-[var(--dark-blue)] text-[1rem] font-semibold" @click="toggleModal">{{ t('recent.clearAll') }}</button>
    </div>
    
    <div class="flex gap-3 sm:gap-4 flex-wrap">
      <div
        v-for="item in searches" 
        :key="item.city" 
        class=" city-pill flex gap-2 items-center justify-center rounded-full bg-[var(--light-grey)] max-w-full px-5 sm:px-[24px] py-[12px] hover:bg-[var(--red)] cursor-pointer"
        @click="selectCity(item.city)"
      >
        <span class="leading-none font-semibold text-[var(--ultra-dark-grey)] text-[1.125rem]">{{ cityName(item.city) }}</span>
        <button type="button" :aria-label="t('recent.remove', { city: cityName(item.city) })" @click.stop="removeSearch(item.city)" class="cursor-pointer">
          <i class="p-1 pi pi-times text-[12px] text-[var(--ultra-dark-grey)] font-semibold"></i>
        </button>
      </div>
    </div>
  </div>
  <Modal :show-modal="showModal" :confirm-action="clear" @close="showModal = false" :modal-title="t('recent.modalTitle')" :modal-body="t('recent.modalBody')" :confirm-button-text="t('recent.confirm')" :cancel-button-text="t('recent.cancel')" />

</template>

<script setup lang="ts">
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { watch } from "vue";
import { useRecentSearchesStore } from "../../stores/useRecentSearches";
import { useLocale } from "../../composables/useLocale";
import Modal from "../common/Modal.vue";


const emit = defineEmits<{
  'city-selected': [city: string]
}>();

const { t, cityName } = useLocale();
const showModal = ref(false)

const recentStore = useRecentSearchesStore();

const { searches } = storeToRefs(recentStore);

watch(searches, (newSearches: any) => {
  console.log("searches changed:", newSearches);
}, { immediate: true });


const removeSearch = (city: string) => {
  recentStore.removeSearch(city);
};

const clear = () => {
  recentStore.clear();
};

const selectCity = (city: string) => {
  emit('city-selected', city);
};

const toggleModal = () => {
  showModal.value = !showModal.value;
};

</script>

<style scoped>
.city-pill:hover {
  transition: background-color .2s ease-in-out;
}
.city-pill:hover * {
  color: #FFFFFF;
}
</style>