<template>
  <form class="w-full max-w-[48rem] mx-auto" @submit.prevent="handleSearch()">
    <div
      class="relative flex justify-between items-center bg-[var(--ultra-light-blue)] rounded-full p-2 sm:px-[18px] gap-2 sm:gap-3"
    >
      <span class="hidden sm:block"><i class="pi pi-search text-[var(--primary-color)]"></i></span>

      <CityInput
        ref="input"
        v-model="searchText"
        class="w-full py-2.5 sm:py-[14px] px-3 sm:px-[16px] focus:outline-0"
        :placeholder="t('search.placeholder')"
        :aria-label="t('search.label')"
        @select="handleSearch"
      />

      <button
        type="submit"
        :aria-label="t('search.submit')"
        class="bg-[var(--dark-blue)] text-white shrink-0 size-11 sm:size-auto sm:px-10 sm:py-3 rounded-full uppercase font-semibold text-[.875rem] cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors duration-200"
      >
        <i v-if="loading" class="pi pi-spin pi-spinner"></i>
        <template v-else>
          <span class="hidden sm:inline">{{ t('search.submit') }}</span>
          <span class="sm:hidden"><i class="pi pi-search"></i></span>
        </template>
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import type { CitySuggestion } from "../../services/getWeather";
import CityInput from "../common/CityInput.vue";

const { t } = useI18n();

const props = defineProps<{
  // Recibe un texto o una ciudad elegida de las sugerencias, y avisa si la encontró
  search: (query: string | CitySuggestion) => Promise<boolean>;
  loading?: boolean;
}>();

const input = ref<InstanceType<typeof CityInput> | null>(null);
const searchText = ref("");

const handleSearch = async (selected?: CitySuggestion) => {
  const text = searchText.value;
  if (!text.trim()) return;

  const wasFound = await props.search(selected ?? text.trim());
  // Si mientras tanto se empezó a escribir otra ciudad, no se borra
  if (wasFound && searchText.value === text) searchText.value = "";
};

defineExpose({ focus: () => input.value?.focus() });
</script>
