<template>
  <component :is="weather.icon" role="img" :aria-label="weather.label" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { getWeather } from "../../utils/weatherCodes";

const props = withDefaults(
  defineProps<{
    code: number;
    isDay?: boolean;
  }>(),
  { isDay: true },
);

const weather = computed(() => getWeather(props.code, props.isDay));
</script>
