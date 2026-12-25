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
      <span class="font-bold text-[var(--ultra-dark-grey)]">{{ t('favorites.addNew') }}</span>
    </button>

    <form
      v-else
      class="w-full h-full min-h-[inherit] px-6 sm:px-7 flex flex-col justify-center gap-3"
      @submit.prevent="add()"
      @keydown.esc="close"
    >
      <label for="new-favorite" class="font-black text-[1.25rem]">{{ t('favorites.addTitle') }}</label>

      <div class="relative">
        <CityInput
          id="new-favorite"
          ref="input"
          v-model="name"
          :placeholder="t('favorites.cityName')"
          class="w-full rounded-full bg-[var(--ultra-light-blue)] px-5 py-3 border-2 border-transparent focus:outline-0 focus:border-[var(--dark-blue)]"
          :readonly="loading"
          :aria-invalid="error !== ''"
          aria-describedby="new-favorite-error"
          @input="error = ''"
          @select="add"
        />
      </div>

      <p id="new-favorite-error" role="alert" class="min-h-[2.5rem] px-2 text-[.875rem] text-[var(--dark-red)]">{{ error && t(error, { city: cityName(repeatedCity) }) }}</p>

      <div class="flex items-center gap-2">
        <button
          type="submit"
          class="flex-1 rounded-full py-2 border-2 border-[var(--dark-blue)] bg-[var(--dark-blue)] text-white font-semibold cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200 disabled:opacity-50 disabled:cursor-default"
          :disabled="loading || !name.trim()"
        >
          <i v-if="loading" class="pi pi-spin pi-spinner" role="img" :aria-label="t('favorites.adding')"></i>
          <template v-else>{{ t('favorites.submit') }}</template>
        </button>
        <button
          type="button"
          class="flex-1 rounded-full py-2 border-2 border-[var(--red)] text-[var(--red)] font-semibold cursor-pointer hover:bg-[var(--red)] hover:text-white transition-colors duration-200"
          @click="close"
        >
          {{ t('favorites.cancel') }}
        </button>
      </div>
    </form>
  </article>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from "vue";
import { getCitySummary, getErrorKey, saveCity, type CitySuggestion, type CitySummary } from "../../services/getWeather";
import { useLocale } from "../../composables/useLocale";
import CityInput from "../common/CityInput.vue";
import { useFavoritesStore } from "../../stores/useFavoritesStore";

const emit = defineEmits<{
  (e: "add", weather: CitySummary): void;
}>();

const { t, cityName } = useLocale();
const favoritesStore = useFavoritesStore();
const openButton = ref<HTMLButtonElement | null>(null);
const input = ref<InstanceType<typeof CityInput> | null>(null);
const isOpen = ref(false);
const loading = ref(false);
const name = ref("");
// Clave del texto, para que cambie junto con el idioma
const error = ref("");
const repeatedCity = ref("");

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

const showError = (key: string) => {
  error.value = key;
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
      repeatedCity.value = weather.city;
      showError("favorites.alreadyAdded");
      return;
    }

    emit("add", weather);
    await close();
  } catch (err) {
    if (request === currentRequest) showError(getErrorKey(err));
  } finally {
    if (request === currentRequest) loading.value = false;
  }
};

onBeforeUnmount(() => currentRequest++);
</script>
