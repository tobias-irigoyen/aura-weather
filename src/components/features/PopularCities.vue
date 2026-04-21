<template>
  <div class="mt-16">
    <h2 class="font-black text-[1.875rem]">Popular Cities</h2>
  </div>
  <div class="w-full grid grid-cols-2 gap-6 mx-auto py-6">
    <div class="row-span-2 rounded-3xl overflow-hidden relative">
      <img :src="parisImg" class="w-full h-full object-cover" />
      <div class="bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent p-4 flex flex-col justify-end items-end h-full absolute top-0 left-0 ml-0 mr-0 w-full">
        <div class="flex justify-between items-center w-full">
          <div>
            <span
              class="text-whiteRTzw text-[.875rem] uppercase mb-0 tracking-[2px]"
              >{{ parisWeather?.country }}</span
            >
            <h3 class="text-white font-bold text-[2.25rem] leading-none">
              {{ parisWeather?.city }}
            </h3>
            <p class="text-white text-[.875rem]">
                {{ getWeatherLabel(parisWeather?.current.weatherCode) }}
            </p>
          </div>
          
          <span class="text-[3.5rem] text-white font-bold">
              <i v-if="!kyotoWeather?.current.temperature" class="pi pi-spin pi-spinner text-[1.125rem] text-white mr-8"></i>
              {{ parisWeather?.current.temperature }}<span v-if="parisWeather?.current.temperature">°</span>
              </span
            >
        </div>
      </div>
    </div>

    <div class="flex flex-col gap-6">
      <div class="grid grid-cols-2 gap-6">
        <div class="h-[92px] rounded-full overflow-hidden relative">
          <img :src="dubaiImg" class="w-full h-full object-cover" />
          <div class="py-2 px-6 bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent absolute top-0 left-0 ml-0 mr-0 w-full h-full">
            <h3 class="text-white text-[1.5rem] font-bold">{{ dubaiWeather?.city }}</h3>
            <span class="text-white text-[1.125rem] font-semibold">
              <i class="pi mr-1" :class="getWeatherIcon(dubaiWeather?.current.weatherCode)"></i>
              <i v-if="!dubaiWeather?.current.temperature" class="pi pi-spin pi-spinner text-[1.125rem] text-white mr-8"></i>
              {{ dubaiWeather?.current.temperature }}<span v-if="dubaiWeather?.current.temperature">°</span>
              </span
            >
          </div>
        </div>
        <div class="h-[92px] rounded-full overflow-hidden relative">
          <img :src="kyotoImg" class="w-full h-full object-cover" />
          <div class="py-2 px-6 bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent absolute top-0 left-0 ml-0 mr-0 w-full h-full">
            <h3 class="text-white text-[1.5rem] font-bold">{{ kyotoWeather?.city }}</h3>
            <span class="text-white text-[1.125rem] font-semibold">
              <i class="pi mr-1" :class="getWeatherIcon(kyotoWeather?.current.weatherCode)"></i>
              <i v-if="!kyotoWeather?.current.temperature" class="pi pi-spin pi-spinner text-[1.125rem] text-white mr-8"></i>
              {{ kyotoWeather?.current.temperature }}<span v-if="kyotoWeather?.current.temperature">°</span>
              </span
            >
          </div>
        </div>
      </div>

      <div class="h-[192px] rounded-[60px] overflow-hidden relative">
        <img :src="londonImg" class="w-full h-full object-cover" />
        <div class="bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent p-4 flex flex-col justify-end items-end h-full absolute top-0 left-0 ml-0 mr-0 w-full">
          <div class="flex justify-between items-center w-full">
            <div>
              <h3 class="text-white font-bold text-[2.25rem] leading-none">
                {{ londonWeather?.city }}
              </h3>
              <p class="text-white text-[.875rem]">
                <i v-if="londonWeather?.current.weatherCode === undefined || londonWeather?.current.weatherCode === null" class="pi pi-spin pi-spinner text-[1rem] text-white"></i>
                <i class="pi mr-1" :class="getWeatherIcon(londonWeather?.current.weatherCode)"></i>{{ getWeatherLabel(londonWeather?.current.weatherCode) }}
              </p>
            </div>
            <span class="text-[3.5rem] text-white font-bold">
              <i v-if="!londonWeather?.current.temperature" class="pi pi-spin pi-spinner text-[1rem] text-white mr-8"></i>
              {{ londonWeather?.current.temperature }}<span v-if="londonWeather?.current.temperature">°</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import parisImg from "/popular-cities/paris.jpg";
import dubaiImg from "/popular-cities/dubai.jpg";
import londonImg from "/popular-cities/london.jpg";
import kyotoImg from "/popular-cities/kyoto.jpg";
import { onMounted, ref } from "vue";
import { getCityWeather, getWeatherIcon, getWeatherLabel  } from "../../services/getWeather";

const parisWeather = ref<any>(null);
const dubaiWeather = ref<any>(null);
const kyotoWeather = ref<any>(null);
const londonWeather = ref<any>(null);




onMounted(async () => {
  const [paris, dubai, kyoto, london] = await Promise.all([
    getCityWeather("Paris"),
    getCityWeather("Dubai"),
    getCityWeather("Kyoto"),
    getCityWeather("London"),
  ]);

  parisWeather.value = paris;
  dubaiWeather.value = dubai;
  kyotoWeather.value = kyoto;
  londonWeather.value = london;
});
</script>

<style scoped></style>
