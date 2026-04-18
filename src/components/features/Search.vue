<template>
    <form class="mb-[100px]" @submit.prevent="handleSearch">
        <div class="flex justify-between items-center bg-[var(--ultra-light-blue)] rounded-full py-[8px] px-[18px] flex items-center gap-3 max-w-[768px] mx-auto mt-[32px]">
            <i class="pi pi-search text-[var(--primary-color)]"></i>
            <input ref="searchInput" class="mr-auto w-full py-[14px] px-[16px] focus:outline-0" type="text" placeholder="Search for a city..." />
            <button type="submit" class="bg-[var(--dark-blue)] text-[var(--white)] px-10 py-3 rounded-full uppercase font-semibold text-[14px] tracking-[2px] cursor-pointer hover:bg-[var(--ultra-dark-blue)] transition-colors">Search</button>
        </div>
    </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const searchInput = ref<HTMLInputElement | null>(null)
const handleSearch = () => {
    console.log(searchInput.value?.value)
}
</script>

<style lang="scss" scoped></style>