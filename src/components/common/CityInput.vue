<template>
  <!-- La lista se ubica debajo del contenedor más cercano con position: relative -->
  <div class="w-full">
    <input
      ref="input"
      v-bind="$attrs"
      v-model="text"
      type="text"
      autocomplete="off"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="isOpen"
      :aria-controls="listId"
      :aria-activedescendant="active >= 0 ? `${listId}-${active}` : undefined"
      @input="handleInput"
      @keydown="handleKeydown"
      @blur="close"
    />

    <div
      v-if="isOpen"
      class="absolute left-0 right-0 top-full mt-2 z-50 max-h-[320px] overflow-y-auto rounded-3xl border-2 border-[var(--light-blue)] bg-white p-2 text-left shadow-lg"
      @mousedown.prevent
    >
      <ul v-if="cities.length" :id="listId" role="listbox" :aria-label="t('search.suggestions')">
        <li
          v-for="(city, index) in cities"
          :id="`${listId}-${index}`"
          :key="city.id"
          role="option"
          :aria-selected="index === active"
          class="flex items-center gap-3 rounded-2xl px-4 py-2 cursor-pointer"
          :class="{ 'bg-[var(--ultra-light-blue)]': index === active }"
          @mousemove="active = index"
          @click="select(city)"
        >
          <i class="pi pi-map-marker text-[var(--dark-blue)]"></i>
          <span class="min-w-0">
            <span class="block truncate font-bold text-black">{{ city.name }}</span>
            <span class="block truncate text-[.875rem] text-[var(--dark-grey)]">{{ getRegion(city) }}</span>
          </span>
        </li>
      </ul>
      <p v-else role="status" class="px-4 py-2 text-[var(--dark-grey)]">{{ t('errors.cityNotFound') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId } from "vue";
import { useLocale } from "../../composables/useLocale";
import { searchCities, type CitySuggestion } from "../../services/getWeather";

defineOptions({ inheritAttrs: false });

const { t, countryName } = useLocale();

const text = defineModel<string>({ required: true });
const emit = defineEmits<{
  (e: "select", city: CitySuggestion): void;
}>();

// Tiempo sin escribir antes de consultar a la API
const DELAY = 250;
// Con 2 letras la API solo busca nombres exactos: que no haya resultados no dice nada todavía
const MIN_LENGTH = 2;
const MIN_LENGTH_NOT_FOUND = 3;

const listId = useId();
const input = ref<HTMLInputElement | null>(null);
const cities = ref<CitySuggestion[]>([]);
const isOpen = ref(false);
const active = ref(-1);

let timer: ReturnType<typeof setTimeout> | undefined;
// Si se sigue escribiendo o se cierra la lista, la respuesta que llegue después no cuenta
let currentRequest = 0;

const close = () => {
  clearTimeout(timer);
  currentRequest++;
  isOpen.value = false;
  active.value = -1;
};

const suggest = async (name: string) => {
  const request = ++currentRequest;

  try {
    const results = await searchCities(name);
    if (request !== currentRequest) return;

    cities.value = results;
    active.value = -1;
    isOpen.value = results.length > 0 || name.length >= MIN_LENGTH_NOT_FOUND;
  } catch {
    // Sin sugerencias se puede buscar igual; si la API falla, el error se ve al enviar
    if (request === currentRequest) close();
  }
};

const handleInput = () => {
  clearTimeout(timer);
  currentRequest++;
  active.value = -1;

  const name = text.value.trim();
  if (name.length < MIN_LENGTH) return close();
  timer = setTimeout(() => suggest(name), DELAY);
};

const select = (city: CitySuggestion) => {
  text.value = city.name;
  close();
  emit("select", city);
};

const move = async (step: number) => {
  const total = cities.value.length;
  // Desde el texto (-1), hacia arriba va a la última
  active.value = active.value < 0 ? (step > 0 ? 0 : total - 1) : (active.value + step + total) % total;
  await nextTick();
  document.getElementById(`${listId}-${active.value}`)?.scrollIntoView({ block: "nearest" });
};

const handleKeydown = (event: KeyboardEvent) => {
  // Enter mientras se compone un carácter (japonés, chino) solo lo confirma
  if (event.isComposing) return;

  if (event.key === "Enter") {
    const city = isOpen.value ? cities.value[active.value] : undefined;
    if (city) {
      event.preventDefault();
      select(city);
    } else {
      close();
    }
    return;
  }

  if (!isOpen.value) return;

  if (event.key === "Escape") {
    // El primer Escape cierra solo la lista
    event.preventDefault();
    event.stopPropagation();
    close();
  } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && cities.value.length) {
    event.preventDefault();
    move(event.key === "ArrowDown" ? 1 : -1);
  }
};

const getRegion = ({ name, admin1, country, country_code }: CitySuggestion) =>
  [admin1 === name ? "" : admin1, countryName(country_code, country)].filter(Boolean).join(", ");

defineExpose({
  focus: () => input.value?.focus(),
  select: () => input.value?.select(),
});

onBeforeUnmount(close);
</script>
