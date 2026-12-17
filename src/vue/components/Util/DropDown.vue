<template>
  <div ref="root" class="dropdown btn-group" @keydown.esc="close">
    <button class="btn btn-secondary dropdown-toggle"
      type="button" aria-haspopup="true" :aria-expanded="open" :disabled="disabled" @click="toggle">
      <slot name="label">{{label}}</slot>
      <loading-screen v-if="loading" size="1rem" color="white" />
    </button>
    <ul class="dropdown-menu" :class="{ show: open }" @click="close">
      <slot></slot>
      <li v-for="(itemUrl, itemLabel, index) in items" :key="index">
        <a class="dropdown-item" :href="itemUrl">{{ itemLabel }}</a>
      </li>
    </ul>
  </div>
</template>
<script setup>
import { onBeforeUnmount, ref, watch } from 'vue';
import LoadingScreen from './LoadingScreen.vue';

const props = defineProps({
  label: {
    type: String,
    default: '',
  },
  items: {
    type: Object,
    default() {
      return {};
    },
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const root = ref(null);
const open = ref(false);

const close = () => { open.value = false; };
const toggle = () => { open.value = !open.value; };

const onDocumentClick = (event) => {
  if (root.value && !root.value.contains(event.target)) {
    close();
  }
}

watch(open, (isOpen) => {
  if (isOpen) {
    document.addEventListener('click', onDocumentClick);
  } else {
    document.removeEventListener('click', onDocumentClick);
  }
});

onBeforeUnmount(() => { document.removeEventListener('click', onDocumentClick); });

</script>
