<template>
  <div class="mt-16">
    <h2 class="font-bold text-[1.875rem]">Popular Cities</h2>
  </div>
  <div class="w-full grid grid-cols-2 gap-6 mx-auto py-6">
    <div class="row-span-2 rounded-3xl overflow-hidden relative">
      <img :src="parisImg" class="w-full h-full object-cover" />
      <div class="bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent p-4 flex flex-col justify-end items-end h-full absolute top-0 left-0 ml-0 mr-0 w-full">
        <div class="flex justify-between items-center w-full">
          <div>
            <span
              class="text-white text-[.875rem] uppercase mb-0 tracking-[2px]"
              >Europe</span
            >
            <h3 class="text-white font-bold text-[2.25rem] leading-none">
              Paris
            </h3>
            <p class="text-white text-[.875rem]">
              Light rain throughout the evening
            </p>
          </div>
          <span class="text-[3.5rem] text-white font-bold">14°</span>
        </div>
      </div>
    </div>

    <div class="flex flex-col gap-6">
      <div class="grid grid-cols-2 gap-6">
        <div class="h-[92px] rounded-full overflow-hidden relative">
          <img :src="dubaiImg" class="w-full h-full object-cover" />
          <div class="py-2 px-6 bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent absolute top-0 left-0 ml-0 mr-0 w-full h-full">
            <h3 class="text-white text-[1.5rem] font-bold">Dubai</h3>
            <span class="text-white text-[1.125rem] font-semibold"
              ><i class="pi pi-sun mr-1"></i>32°</span
            >
          </div>
        </div>

        <div class="h-[92px] rounded-full overflow-hidden relative">
          <img :src="kyotoImg" class="w-full h-full object-cover" />
          <div class="py-2 px-6 bg-gradient-to-t from-black/80 via-black/30 via-40% to-transparent absolute top-0 left-0 ml-0 mr-0 w-full h-full">
            <h3 class="text-white text-[1.5rem] font-bold">Kyoto</h3>
            <span class="text-white text-[1.125rem] font-semibold"
              ><i class="pi pi-cloud mr-1"></i>21°</span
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
                London
              </h3>
              <p class="text-white text-[.875rem]">
                Broken clouds & cool breeze
              </p>
            </div>
            <span class="text-[3.5rem] text-white font-bold">11°</span>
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
</script>

<style scoped></style>
