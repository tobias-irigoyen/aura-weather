<template>
  <div class="flex flex-col items-center gap-2">
    <i class="pi pi-spin pi-spinner text-[var(--dark-blue)] text-[1.25rem]"></i>
    <span class="text-[var(--dark-blue)] uppercase tracking-[1px] font-bold text-[1.125rem]">{{ t('common.loading') }}</span>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>
