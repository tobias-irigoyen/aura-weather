<template>
  <div role="group" :aria-label="t('nav.language')" class="flex rounded-full bg-[var(--ultra-light-blue)] p-1">
    <button
      v-for="{ code, name } in LOCALES"
      :key="code"
      type="button"
      :lang="code"
      :title="name"
      :aria-label="name"
      :aria-pressed="code === locale"
      class="rounded-full px-3 py-1 text-[.8125rem] font-bold uppercase cursor-pointer transition-colors duration-200"
      :class="code === locale ? 'bg-[var(--dark-blue)] text-white' : 'text-[var(--dark-blue)] hover:text-[var(--ultra-dark-blue)]'"
      @click="setLocale(code)"
    >
      {{ code }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { LOCALES, locale, setLocale } from "../../i18n";

const { t } = useI18n();
</script>
