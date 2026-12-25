<template>
  <article
    class="bg-white w-full min-w-0 min-h-[17rem] rounded-[40px] p-6 sm:p-8 2xl:px-10 flex justify-between gap-4"
  >
    <div class="flex flex-col min-w-0">
      <header class="flex items-center gap-4">
        <div class="flex flex-col items-start justify-start">
        <h2 class="font-black text-[1.25rem] text-black wrap-anywhere">
          {{ cityName(city) }}
        </h2>
        <h3 class="text-[.875rem] text-[var(--ultra-dark-grey)]">
          {{ country }}
        </h3>
        <span class="text-[3rem] xl:text-[3.75rem] leading-tight text-[var(--dark-blue)] font-black mt-8 mb-4">
          {{ formatNumber(temperature) }}°
        </span>
        </div>
      </header>

      <div
        class="text-[var(--dark-blue)] rounded-full bg-[var(--light-blue)] px-5 py-1 mt-auto max-w-max font-bold"
      >
        {{ t(getWeather(weatherCode, isDay).label) }}
      </div>
    </div>

    <div class="flex flex-col justify-between items-end shrink-0">
        <button type="button" class="cursor-pointer" :aria-label="t('favorites.remove', { city: cityName(city) })" @click="toggleModal">
          <i class="pi pi-trash text-black text-[1.25rem] hover:text-[var(--dark-red)]"></i>
        </button>
        <div class="mb-[-12px]">
        <WeatherIcon
          :code="weatherCode"
          :is-day="isDay"
          class="size-16 xl:size-20 text-[var(--ultra-light-blue)]"
        />
        </div>
    </div>
  </article>
  <Modal :show-modal="showModal" :confirm-action="handleRemove" @close="showModal = false" :modal-title="t('favorites.modalTitle')" :modal-body="t('favorites.modalBody')" :confirm-button-text="t('common.confirmDelete')" :cancel-button-text="t('common.cancelDelete')" />
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useLocale } from "../../composables/useLocale";
import { getWeather } from "../../utils/weatherCodes";
import WeatherIcon from "../common/WeatherIcon.vue";

import Modal from "../common/Modal.vue";

const { t, cityName, formatNumber } = useLocale();

const props = defineProps<{
  city: string;
  country: string;
  temperature: number;
  weatherCode: number;
  isDay: boolean;
}>();

const showModal = ref(false)


const emit = defineEmits<{
  (e: "remove", city: string): void;
}>();

const handleRemove = () => {
  emit("remove", props.city);
};

const toggleModal = () => {
  showModal.value = !showModal.value;
};

</script>