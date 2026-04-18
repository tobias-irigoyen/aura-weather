<template>
    <div>
        <div class="flex justify-between items-center">
            <h2 class="font-bold text-[1.25rem] mb-6">Recent Searches</h2>
            <button class="--hovered-btn text-[var(--dark-blue)] text-[1rem] font-semibold" @click="clearPills">Clear all</button>
        </div>
        <div class="flex gap-4">
            <div class="flex gap-2 items-center justify-center rounded-full bg-[var(--light-blue)] max-w-max px-[24px] py-[12px]">
                <span class="leading-none font-semibold text-[var(--dark-blue)] text-[1.125rem]">London</span>
                <span class="leading-none text-[var(--mid-blue)] text-[.875rem]">12°C</span>
                <button @click="deletePill" class="cursor-pointer"><i class="p-1 pi pi-times text-[12px] text-[var(--dark-blue)] font-semibold"></i></button>
            </div>

            <div class="flex gap-2 items-center justify-center rounded-full bg-[var(--light-blue)] max-w-max px-[24px] py-[12px]">
                <span class="leading-none font-semibold text-[var(--dark-blue)] text-[1.125rem]">New York</span>
                <span class="leading-none text-[var(--mid-blue)] text-[.875rem]">18°C</span>
                <button @click="deletePill" class="cursor-pointer"><i class="p-1 pi pi-times text-[12px] text-[var(--dark-blue)] font-semibold"></i></button>
            </div>

            <div class="flex gap-2 items-center justify-center rounded-full bg-[var(--light-blue)] max-w-max px-[24px] py-[12px]">
                <span class="leading-none font-semibold text-[var(--dark-blue)] text-[1.125rem]">Tokyo</span>
                <span class="leading-none text-[var(--mid-blue)] text-[.875rem]">24°C</span>
                <button @click="deletePill" class="cursor-pointer"><i class="p-1 pi pi-times text-[12px] text-[var(--dark-blue)] font-semibold"></i></button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
    const deletePill = () => {
        console.log('delete pill')
    }
    const clearPills = () => {
        console.log('clear pills')
    }
</script>

<style scoped></style>
