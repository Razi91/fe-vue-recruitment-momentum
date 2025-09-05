<script setup lang="ts"></script>

<template>
  <td class="px-6 py-4 whitespace-nowrap">
    <div class="text-sm font-medium text-gray-900 dark:text-white">
      <slot></slot>
    </div>
    <slot name="append"></slot>
  </td>
</template>
