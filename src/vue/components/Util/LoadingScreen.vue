<template>
  <div class="loader-container" :style="loaderContainerStyle">
    <div :class="loaderClass"></div>
  </div>
</template>
<script setup>
import { computed } from 'vue';

const props = defineProps({
  size: {
    type: String,
    required: false,
    default: '40px',
  },
  color: {
    type: String,
    required: false,
    default: null,
  },
});
const loaderContainerStyle = computed(() => `width: ${props.size}; height: ${props.size}`);

const loaderClass = computed(() => {
  const classNames = ['loader'];
  if (props.color !== null) {
    classNames.push(props.color);
  }
  return classNames.join(' ');
});
</script>
<style>

@keyframes spinner {
  to {transform: rotate(360deg);}
}

.loader-container {
  display: inline-block;
}
.loader {
  position: relative;
  height: 100%;
  &:before {
    content: '';
    box-sizing: border-box;
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100%;
    height: 100%;
    margin-top: -10px;
    margin-left: -10px;
    border-radius: 50%;
    border-top: 2px solid var(--loader-color, #07d);
    border-right: 2px solid transparent;
    animation: spinner .6s linear infinite;
  }
  &.white {
    --loader-color: white;
  }
  &.black {
    --loader-color: black;
  }
  &.gray {
    --loader-color: rgb(100,100,100);
  }
}
</style>
