<template>
    <router-link v-if="isLink" :to="'/' + href" class="font-semibold text-white mt-4 px-4 py-2 border-white border-1 rounded-full max-w-max cursor-pointer hover:bg-[var(--white)] hover:text-[var(--dark-blue)] transition-colors">{{ content }}</router-link>
    <button v-else @click="action" class="font-semibold text-white mt-4 px-4 py-2 border-white border-1 rounded-full max-w-max cursor-pointer hover:bg-[var(--white)] hover:text-[var(--dark-blue)] transition-colors">{{ content }}</button>
</template>

<script setup lang="ts">
defineProps<{
    isLink?: boolean;
    content: string;
    href?: string;
    action?: () => void
}>();
</script>