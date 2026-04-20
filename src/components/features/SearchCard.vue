<template>
      <div class="flex gap-6 mb-4 justify-start items-center bg-[var(--ultra-light-grey)] py-4 px-6 rounded-full">
        <div class="flex justify-center items-center rounded-full bg-[var(--light-grey)] p-2 w-[40px] h-[40px]">
          <i class="pi pi-sun text-[1.25rem] text-[var(--dark-blue)]"></i>
        </div>
        <div class="flex flex-col items-start justify-center">
          <h4 class="font-semibold text-[var(--ultra-dark-grey)] text-[1.25rem]">{{ city }}</h4>
          <span class="text-[var(--dark-grey)] text-[.875rem]">{{ date }}</span>
        </div>
      </div>
</template>

<script setup lang="ts">
defineProps<{
    city: String;
    date: String;
}>();
</script>
