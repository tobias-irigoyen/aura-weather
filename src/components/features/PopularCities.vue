<template>
  <div class="mt-12 sm:mt-16">
    <h2 class="font-black text-[1.875rem]">{{ t('popular.title') }}</h2>
  </div>
  <div class="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mx-auto my-6 md:h-[22rem] xl:h-[26rem]">
    <router-link :to="{ name: 'details', params: { slug: 'paris' } }" class="group h-56 sm:h-72 md:h-full rounded-3xl overflow-hidden relative focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--dark-blue)]">
      <img :src="parisImg" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" alt="" />
      <div class="bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent p-4 sm:px-6 flex flex-col justify-end items-end h-full absolute top-0 left-0 ml-0 mr-0 w-full">
        <div class="flex justify-between items-center w-full">
          <div>
            <span
              class="text-white text-[.875rem] uppercase mb-0 tracking-[2px]"
              >{{ countryName('FR', 'France') }}</span
            >
            <h3 class="text-white font-bold text-[1.75rem] sm:text-[2.25rem] leading-none">
              {{ cityName('Paris') }}
            </h3>
            <p class="text-white text-[.875rem]">
                {{ parisWeather ? t(getWeather(parisWeather.weatherCode, parisWeather.isDay).label) : "" }}
            </p>
          </div>
          
          <span class="text-[2.75rem] sm:text-[3.5rem] text-white font-bold">
              <i v-if="loading" class="pi pi-spin pi-spinner text-[1.125rem] text-white mr-8"></i>
              <template v-if="parisWeather">{{ formatNumber(parisWeather.temperature) }}°</template>
              </span
            >
        </div>
      </div>
    </router-link>

    <div class="flex flex-col gap-4 sm:gap-6 md:min-h-0">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <router-link :to="{ name: 'details', params: { slug: 'dubai' } }" class="group h-[5.75rem] rounded-full overflow-hidden relative focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--dark-blue)]">
          <img :src="dubaiImg" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" alt="" />
          <div class="py-2 px-6 sm:px-7 bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent absolute top-0 left-0 ml-0 mr-0 w-full h-full">
            <h3 class="text-white text-[1.5rem] font-bold">{{ cityName('Dubai') }}</h3>
            <span class="text-white text-[1.125rem] font-semibold">
              <WeatherIcon v-if="dubaiWeather" :code="dubaiWeather.weatherCode" :is-day="dubaiWeather.isDay" :size="20" class="inline mr-1 align-text-bottom" />
              <i v-if="loading" class="pi pi-spin pi-spinner text-[1.125rem] text-white mr-8"></i>
              <template v-if="dubaiWeather">{{ formatNumber(dubaiWeather.temperature) }}°</template>
              </span
            >
          </div>
        </router-link>
        <router-link :to="{ name: 'details', params: { slug: 'kyoto' } }" class="group h-[5.75rem] rounded-full overflow-hidden relative focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--dark-blue)]">
          <img :src="kyotoImg" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" alt="" />
          <div class="py-2 px-6 sm:px-7 bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent absolute top-0 left-0 ml-0 mr-0 w-full h-full">
            <h3 class="text-white text-[1.5rem] font-bold">{{ cityName('Kyoto') }}</h3>
            <span class="text-white text-[1.125rem] font-semibold">
              <WeatherIcon v-if="kyotoWeather" :code="kyotoWeather.weatherCode" :is-day="kyotoWeather.isDay" :size="20" class="inline mr-1 align-text-bottom" />
              <i v-if="loading" class="pi pi-spin pi-spinner text-[1.125rem] text-white mr-8"></i>
              <template v-if="kyotoWeather">{{ formatNumber(kyotoWeather.temperature) }}°</template>
              </span
            >
          </div>
        </router-link>
      </div>

      <router-link :to="{ name: 'details', params: { slug: 'london' } }" class="group h-44 sm:h-[12rem] md:h-auto md:flex-1 rounded-[2.5rem] sm:rounded-[60px] overflow-hidden relative focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--dark-blue)]">
        <img :src="londonImg" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" alt="" />
        <div class="bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent p-4 sm:px-6 flex flex-col justify-end items-end h-full absolute top-0 left-0 ml-0 mr-0 w-full">
          <div class="flex justify-between items-center w-full">
            <div>
              <h3 class="text-white font-bold text-[1.75rem] sm:text-[2.25rem] leading-none">
                {{ cityName('London') }}
              </h3>
              <p class="text-white text-[.875rem] flex items-center gap-1">
                <template v-if="londonWeather"><WeatherIcon :code="londonWeather.weatherCode" :is-day="londonWeather.isDay" :size="16" />{{ t(getWeather(londonWeather.weatherCode, londonWeather.isDay).label) }}</template>
              </p>
            </div>
            <span class="text-[2.75rem] sm:text-[3.5rem] text-white font-bold">
              <i v-if="loading" class="pi pi-spin pi-spinner text-[1rem] text-white mr-8"></i>
              <template v-if="londonWeather">{{ formatNumber(londonWeather.temperature) }}°</template>
            </span>
          </div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import parisImg from "/popular-cities/paris.jpg";
import dubaiImg from "/popular-cities/dubai.jpg";
import londonImg from "/popular-cities/london.jpg";
import kyotoImg from "/popular-cities/kyoto.jpg";
import { onMounted, ref } from "vue";
import WeatherIcon from "../common/WeatherIcon.vue";
import { getCitySummaries, type CitySummary } from "../../services/getWeather";
import { useLocale } from "../../composables/useLocale";
import { getWeather } from "../../utils/weatherCodes";

const { t, cityName, countryName, formatNumber } = useLocale();

const parisWeather = ref<CitySummary | null>(null);
const dubaiWeather = ref<CitySummary | null>(null);
const kyotoWeather = ref<CitySummary | null>(null);
const londonWeather = ref<CitySummary | null>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    // Las cuatro ciudades en un solo pedido
    const [paris, dubai, kyoto, london] = await getCitySummaries(["Paris", "Dubai", "Kyoto", "London"]);

    parisWeather.value = paris;
    dubaiWeather.value = dubai;
    kyotoWeather.value = kyoto;
    londonWeather.value = london;
  } catch (error) {
    // Las tarjetas quedan con la foto y el nombre, sin el clima
    console.error(error);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped></style>
