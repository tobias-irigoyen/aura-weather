<template>
  <div
    class="flex justify-between items-center mb-4 bg-[var(--ultra-light-grey)] py-4 px-6 rounded-full"
  >
    <div class="flex gap-6 justify-start items-center">
      <div
        class="flex justify-center items-center rounded-full bg-[var(--light-grey)] p-2 w-[40px] h-[40px]"
      >
      <div v-if="loading">
        <i class="pi pi-spin pi-spinner text-[1rem] text-[var(--dark-blue)]"></i>
      </div>
        <i v-else-if="weather" class="pi text-[1.25rem] text-[var(--dark-blue)]" :class="getWeatherIcon(weather?.current.weatherCode)"></i>
      </div>
      <div class="flex flex-col items-start justify-center">
        <h4 class="font-semibold text-[var(--ultra-dark-grey)] text-[1.25rem]">
          {{ city }}
        </h4>
        <span class="text-[var(--dark-grey)] text-[.875rem]">{{ date }}</span>
        </div>
      </div>
    <button @click="toggleModal" class="cursor-pointer">
      <i class="pi pi-times"></i>
    </button>
  </div>
  <Modal :show-modal="showModal" :confirm-action="handleDelete" @close="showModal = false" :modal-title="'Delete search'" :modal-body="'Are you sure that want to delete this search?'"/>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import Modal from '../common/Modal.vue'
import { getCityWeather, getWeatherIcon } from "../../services/getWeather";

const showModal = ref(false)
const weather = ref<any>(null);
const loading = ref(true);
const props = defineProps<{
  city: String;
  date: String;
  searchedAt: number;
}>();

const emit = defineEmits<{
  (e: "delete", searchedAt: number): void;
}>();

const toggleModal = () => {
  showModal.value = !showModal.value;
};

const handleDelete = () => {
  emit("delete", props.searchedAt);
};

onMounted(async () => {
  try {
    loading.value = true;
    if (!props.city) return;
    const result = await getCityWeather(props.city as string);
    weather.value = result;
  } catch (e) {
    weather.value = null;
    console.error(e);
  } finally {
    loading.value = false;
  }
});

</script>
