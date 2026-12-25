<template>
  <article
    class="bg-white w-full min-w-0 min-h-[17rem] rounded-[40px] p-6 sm:p-8 2xl:px-10 flex justify-between gap-4"
  >
    <div class="flex flex-col min-w-0">
      <header class="flex items-center gap-4">
        <div class="flex flex-col items-start justify-start">
        <h2 class="font-black text-[1.25rem] text-black wrap-anywhere">
          {{ city }}
        </h2>
        <h3 class="text-[.875rem] text-[var(--ultra-dark-grey)]">
          {{ country }}
        </h3>
        <span class="text-[3rem] xl:text-[3.75rem] leading-tight text-[var(--dark-blue)] font-black mt-8 mb-4">
          {{ temperature }}°
        </span>
        </div>
      </header>

      <div
        class="text-[var(--dark-blue)] rounded-full bg-[var(--light-blue)] px-5 py-1 mt-auto max-w-max font-bold"
      >
        {{ getWeather(weatherCode, isDay).label }}
      </div>
    </div>

    <div class="flex flex-col justify-between items-end shrink-0">
        <div @click="toggleModal">
          <i class="pi pi-trash text-black text-[1.25rem] cursor-pointer hover:text-[var(--dark-red)]"></i>
        </div>
        <div class="mb-[-12px]">
        <WeatherIcon
          :code="weatherCode"
          :is-day="isDay"
          class="size-16 xl:size-20 text-[var(--ultra-light-blue)]"
        />
        </div>
    </div>
  </article>
  <Modal :show-modal="showModal" :confirm-action="handleRemove" @close="showModal = false" :modal-title="'Delete favorite'" :modal-body="'Are you sure that want to delete this favorite?'" :confirm-button-text="'Yes, delete it'" :cancel-button-text="'No, keep it'" />
</template>

<script setup lang="ts">
import { ref } from "vue";
import { getWeather } from "../../utils/weatherCodes";
import WeatherIcon from "../common/WeatherIcon.vue";

import Modal from "../common/Modal.vue";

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