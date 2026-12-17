<template>
  <div ref="reference"
       class="tooltip-container"
       v-bind="$attrs"
       :aria-describedby="isOpen && title() ? tooltipId : undefined"
       @mouseenter="isOpen = true"
       @mouseleave="isOpen = false"
       @focusin="isOpen = true"
       @focusout="isOpen = false">
    <slot></slot>
  </div>
  <Teleport to="body">
    <Transition :css="false" @leave="fadeOut">
      <div v-if="isOpen && title()"
           :id="tooltipId"
           ref="floating"
           class="tooltip bs-tooltip-auto fade"
           :class="{ show: isPositioned }"
           role="tooltip"
           :data-popper-placement="placement"
           :style="floatingStyles">
        <div ref="floatingArrow" class="tooltip-arrow" :style="arrowStyles"></div>
        <div class="tooltip-inner">{{ title() }}</div>
      </div>
    </Transition>
  </Teleport>
</template>
<script setup>
import { computed, ref, useAttrs, useId } from 'vue';
import {
  arrow, autoUpdate, flip, offset, shift, useFloating
} from '@floating-ui/vue';

defineOptions({ inheritAttrs: false });

const props = defineProps({
  content: {
    type: String,
    default: null,
  },
});

const attrs = useAttrs();
const tooltipId = useId();
const title = () => props.content ?? attrs['data-bs-title'] ?? null;

const isOpen = ref(false);
const reference = ref(null);
const floating = ref(null);
const floatingArrow = ref(null);

const {
  floatingStyles, placement, middlewareData, isPositioned,
} = useFloating(reference, floating, {
  placement: 'top',
  open: isOpen,
  whileElementsMounted: autoUpdate,
  middleware: [
    offset(6),
    flip({ fallbackPlacements: ['top', 'right', 'bottom', 'left'] }),
    shift(),
    arrow({ element: floatingArrow }),
  ]
});

const arrowStyles = computed(() => {
  const { x, y } = middlewareData.value.arrow ?? {};
  return {
    position: 'absolute',
    left: x != null ? `${x}px` : '',
    top: y != null ? `${y}px` : '',
  }
});

const fadeOut = (el, done) => {
  el.classList.remove('show');
  setTimeout(done, 150);
};
</script>
<style scoped>
.tooltip-container {
  display: inline-block;
}
</style>