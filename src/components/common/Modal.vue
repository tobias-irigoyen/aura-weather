<template>
  <div v-if="showModal" class="fixed inset-0 z-[999]">
    <div 
      class="absolute inset-0 bg-black/70" 
      @click="closeModal"
    ></div>

    <div
      class="confirm-modal flex flex-col items-end justify-center bg-white w-max max-w-[calc(100%-2rem)] max-h-[calc(100%-2rem)] overflow-y-auto rounded-xl py-4 px-6 sm:px-12 absolute left-0 right-0 mx-auto top-1/2 -translate-y-1/2 z-[2]"
    >
      <h4 class="text-[1.25rem] font-bold mr-auto mb-2">{{ modalTitle }}</h4>
      <p class="mr-auto mb-4 text-[var(--dark-grey)]">
        {{ modalBody }}
      </p>

      <div class="flex flex-wrap justify-end items-center gap-x-4">
        <Button 
          class="confirm-btn" 
          :action="handleConfirm" 
          :content="props.confirmButtonText" 
        />
        <Button 
          class="cancel-btn" 
          :action="closeModal" 
          :content="props.cancelButtonText" 
        />
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import Button from './Button.vue';

const props = defineProps<{
  showModal: boolean;
  modalTitle: string;
  modalBody: string;
  confirmButtonText: string;
  cancelButtonText: string;
  confirmAction: () => void;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const handleConfirm = () => {
  props.confirmAction();
  emit("close");
};

const closeModal = () => {
  emit("close");
};
</script>

<style lang="scss" scoped>

.confirm-modal {
  box-shadow: 5px 5px 5px rgba(0,0,0,.5);
}

.confirm-btn {
  background-color: var(--red);
  color: #FFFFFF;
  border: 2px solid transparent;
  &:hover {
    background-color: var(--dark-red);
  }
}

.cancel-btn {
  background-color: #FFFFFF;
  color: var(--dark-blue);
  border: 2px solid var(--dark-blue);
  &:hover {
    background-color: var(--dark-blue);
    color: #FFFFFF;
  }
}

</style>