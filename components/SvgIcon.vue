<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :class="`h-${size} w-${size}`">
    <path
      :stroke="type == 'stroke' ? 'currentColor' : 'none'"
      :stroke-width="type == 'stroke' ? 2 : 0"
      :stroke-linecap="lineCap"
      :stroke-linejoin="lineJoin"
      :fill="type == 'fill' ? 'currentColor' : 'none'"
      :d="icons[props.iconName]"
    />
  </svg>
</template>
<script lang="ts"></script>
<script setup lang="ts">
import { icons } from "~/utils/icons";

const {
  size = 5,
  lineCap = "round",
  lineJoin = "round",
  ...props
} = defineProps<{
  iconName: keyof typeof icons;
  type: "stroke" | "fill";
  size?: number;
  lineCap?: "round" | "butt" | "square" | "inherit";
  lineJoin?: "round" | "inherit" | "miter" | "bevel";
}>();
</script>
