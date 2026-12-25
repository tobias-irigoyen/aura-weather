<template>
  <article
    class="w-full min-w-0 h-full min-h-[17rem] rounded-[40px] border-dashed border-2 transition-colors duration-200"
    :class="isOpen ? 'border-[var(--dark-blue)]' : 'border-[var(--light-grey)] hover:border-[var(--dark-blue)]'"
  >
    <button
      v-if="!isOpen"
      ref="openButton"
      type="button"
      class="group w-full h-full min-h-[inherit] rounded-[40px] flex flex-col justify-center items-center gap-4 cursor-pointer"
      @click="open"
    >
      <span class="flex items-center justify-center w-[60px] h-[60px] rounded-full bg-white group-hover:bg-[var(--dark-blue)] transition-colors duration-200">
        <i class="pi pi-plus text-[var(--dark-blue)] group-hover:text-white transition-colors duration-200"></i>
      </span>
      <span class="font-bold text-[var(--ultra-dark-grey)]">Add New City</span>
    </button>

    <form
      v-else
      class="w-full h-full min-h-[inherit] px-6 sm:px-7 flex flex-col justify-center gap-3"
      @submit.prevent="add()"
      @keydown.esc="close"
    >
      <label for="new-favorite" class="font-black text-[1.25rem]">Add a city</label>

      <div class="relative">
        <CityInput
          id="new-favorite"
          ref="input"
          v-model="name"
          placeholder="City name"
          class="w-full rounded-full bg-[var(--ultra-light-blue)] px-5 py-3 border-2 border-transparent focus:outline-0 focus:border-[var(--dark-blue)]"
          :readonly="loading"
          :aria-invalid="error !== ''"
          aria-describedby="new-favorite-error"
          @input="error = ''"
          @select="add"
        />
      </div>

      <p id="new-favorite-error" role="alert" class="min-h-[2.5rem] px-2 text-[.875rem] text-[var(--dark-red)]">{{ error }}</p>

      <div class="flex items-center gap-2">
        <button
          type="submit"
          class="flex-1 rounded-full py-2 border-2 border-[var(--dark-blue)] bg-[var(--dark-blue)] text-white font-semibold cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200 disabled:opacity-50 disabled:cursor-default"
          :disabled="loading || !name.trim()"
        >
          <i v-if="loading" class="pi pi-spin pi-spinner" role="img" aria-label="Adding"></i>
          <template v-else>Add</template>
        </button>
        <button
          type="button"
          class="flex-1 rounded-full py-2 border-2 border-[var(--red)] text-[var(--red)] font-semibold cursor-pointer hover:bg-[var(--red)] hover:text-white transition-colors duration-200"
          @click="close"
        >
          Cancel
        </button>
      </div>
    </form>
  </article>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from "vue";
import { getCitySummary, getErrorMessage, saveCity, type CitySuggestion, type CitySummary } from "../../services/getWeather";
import CityInput from "../common/CityInput.vue";
import { useFavoritesStore } from "../../stores/useFavoritesStore";

const emit = defineEmits<{
  (e: "add", weather: CitySummary): void;
}>();

const favoritesStore = useFavoritesStore();
const openButton = ref<HTMLButtonElement | null>(null);
const input = ref<InstanceType<typeof CityInput> | null>(null);
const isOpen = ref(false);
const loading = ref(false);
const name = ref("");
const error = ref("");

// Si se cancela mientras se busca la ciudad, la respuesta que llegue después no cuenta
let currentRequest = 0;

const open = async () => {
  isOpen.value = true;
  await nextTick();
  input.value?.focus();
};

const close = async () => {
  currentRequest++;
  isOpen.value = false;
  loading.value = false;
  name.value = "";
  error.value = "";
  await nextTick();
  openButton.value?.focus({ preventScroll: true });
};

const showError = (message: string) => {
  error.value = message;
  input.value?.select();
};

const add = async (selected?: CitySuggestion) => {
  const city = name.value.trim();
  if (!city || loading.value) return;

  const request = ++currentRequest;
  loading.value = true;
  error.value = "";

  try {
    const weather = await getCitySummary(selected ? await saveCity(selected) : city);
    if (request !== currentRequest) return;

    // Se compara con el nombre oficial: "nueva york" y "New York" son la misma ciudad
    if (favoritesStore.isFavorite(weather.city)) {
      showError(`${weather.city} is already in your favorites.`);
      return;
    }

    emit("add", weather);
    await close();
  } catch (err) {
    if (request === currentRequest) showError(getErrorMessage(err));
  } finally {
    if (request === currentRequest) loading.value = false;
  }
};

onBeforeUnmount(() => currentRequest++);
</script>
