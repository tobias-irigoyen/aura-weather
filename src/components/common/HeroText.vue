<template>
    <div>
        <h1 class="text-[clamp(2.5rem,8vw,4.5rem)] leading-tight font-black text-center text-black">
        {{ t('hero.title') }} <span class="text-[var(--dark-blue)]">{{ t('hero.highlight') }}</span>
        </h1>
        <p class="text-center text-[var(--ultra-dark-grey)] text-base sm:text-[1.25rem] max-w-[36rem] mt-3 mx-auto">
        {{ t('hero.subtitle') }}
        </p>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<style lang="scss" scoped></style>
