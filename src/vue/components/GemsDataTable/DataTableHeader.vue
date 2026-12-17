<template>
  <thead>
    <tr>
      <th v-for="(column, index) in headers" :key="index">
        <template v-for="(subItem, itemIndex) in column" :key="`${index}_${itemIndex}`">
          <br v-if="itemIndex > 0">
          <a v-if="subItem.label?.trim()"
             href="#"
             :class="sortClass(subItem)"
             @click.prevent="changeOrder(subItem)">{{ subItem.label }}</a>
        </template>
      </th>
    </tr>
  </thead>
</template>
<script setup>

import { useDataTableInfo } from '../../functions/GemsDataTable/dataTableInfo';

const props = defineProps({
  headers: {
    type: Array,
    required: true,
  }
});

const { order, updateOrder } = useDataTableInfo();

const sortClass = ((item) => {
  if (order.value === item.name) {
    return 'sortAscSelected';
  }
  if (order.value === `-${item.name}`) {
    return 'sortDescSelected';
  }
  return 'sortAsc';
})

const changeOrder = ((item) => {
  if (item.name === order.value) {
    updateOrder(`-${item.name}`);
    return;
  }
  updateOrder(item.name);
});

</script>