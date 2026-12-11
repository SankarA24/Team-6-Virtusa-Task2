<script setup>
import { useToast } from '../composables/useToast';

const { toasts, remove } = useToast();
</script>

<template>
  <div class="toast-host">
    <div
      v-for="t in toasts"
      :key="t.id"
      class="toast"
      :class="`toast-${t.type}`"
      @click="remove(t.id)"
    >
      {{ t.message }}
    </div>
  </div>
</template>
