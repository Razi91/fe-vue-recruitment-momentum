<script setup lang="ts">
import type {MatchResult} from "~/types/enums";

const {
  size = 'sm',
  ...props
} = defineProps<{
  matchResults: MatchResult[],
  size?: 'sm' | 'lg'
}>()
</script>

<template>
<span
    v-for="(result, index) in matchResults"
    :key="index"
    class="w-6 h-6 flex items-center justify-center text-white text-xs font-bold rounded-full"
    :class="{
      'bg-green-500': result === 'W',
      'bg-red-500': result === 'L',
      'bg-yellow-500': result === 'D',
      'w-6 h-6': size == 'sm',
      'w-10 h-10': size == 'lg'
    }"
>
  {{ result }}
</span>
</template>
