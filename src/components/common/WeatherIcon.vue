<template>
  <component :is="weather.icon" role="img" :aria-label="t(weather.label)" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { getWeather } from "../../utils/weatherCodes";

const props = withDefaults(
  defineProps<{
    code: number;
    isDay?: boolean;
  }>(),
  { isDay: true },
);

const { t } = useI18n();
const weather = computed(() => getWeather(props.code, props.isDay));
</script>
