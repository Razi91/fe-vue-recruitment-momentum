<script setup lang="ts">
import type { SortField } from "~/types/enums";
import { SortDirection } from "~/types/enums";

defineProps<{
  sortBy: SortField;
  sortKey?: SortField;
  sortDirection: SortDirection;
  content?: string;
}>();

const emit = defineEmits<{
  "set-sort-field": [field: SortField];
}>();
</script>

<template>
  <th
    scope="col"
    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
    :class="sortKey && ['cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600']"
    @click="sortKey && emit('set-sort-field', sortKey)"
  >
    <div class="flex items-center space-x-1">
      <span
        ><slot>{{ content }}</slot></span
      >
      <SvgIcon
        v-if="sortBy === sortKey"
        :icon-name="sortDirection === SortDirection.Asc ? 'arrow-up' : 'arrow-down'"
        type="stroke"
        :size="4"
      />
    </div>
  </th>
</template>
