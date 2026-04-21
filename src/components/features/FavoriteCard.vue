<template>
  <article
    class="bg-white w-[25%] rounded-[40px] px-10 py-8 flex justify-between items-between gap-20"
  >
    <div class="flex flex-col">
      <header class="flex items-center gap-4">
        <div class="flex flex-col items-start justify-start">
        <h2 class="font-black text-[1.25rem] text-black">
          {{ city }}
        </h2>
        <h3 class="text-[.875rem] text-[var(--ultra-dark-grey)]">
          {{ country }}
        </h3>
        <span class="text-[3.75rem] text-[var(--dark-blue)] font-black mt-14">
          {{ temperature }}°
        </span>
        </div>
      </header>

      <div
        class="text-[var(--dark-blue)] rounded-full bg-[var(--light-blue)] px-5 py-1 mt-auto max-w-max font-bold"
      >
        {{ weatherLabel }}
      </div>
    </div>

    <div class="testing flex flex-col justify-between items-end">
        <div @click="toggleModal">
          <i class="pi pi-trash text-black text-[1.25rem] cursor-pointer hover:text-[var(--dark-red)]"></i>
        </div>
        <div class="mb-[-12px]">
        <i
          class="pi text-[var(--ultra-light-blue)] text-[5rem] "
          :class="weatherIcon"
        ></i>
        </div>
    </div>
  </article>
  <Modal :show-modal="showModal" :confirm-action="handleRemove" @close="showModal = false" :modal-title="'Delete favorite'" :modal-body="'Are you sure that want to delete this favorite?'" :confirm-button-text="'Yes, delete it'" :cancel-button-text="'No, keep it'" />
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import {
  getWeatherIcon,
} from "../../services/getWeather";

import Modal from "../common/Modal.vue";

const props = defineProps<{
  city: string;
  country: string;
  temperature: number;
  weatherCode: number;
  weatherLabel: string;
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

const weatherIcon = computed(() =>
  getWeatherIcon(props.weatherCode)
);

</script>