<script setup>
defineProps({
  text: { type: String, default: '' },
  kind: { type: String, default: '' },
});
</script>

<template>
  <span class="badge" :class="`badge-${kind}`">{{ text }}</span>
</template>
