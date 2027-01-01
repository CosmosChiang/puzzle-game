<script setup>
import { paths } from './puzzle'
defineProps({ idNumber: Number, level: Number, mode: String })
</script>

<template>
  <svg viewBox="0 0 100 100" class="tile" :class="mode" :style="{transform:mode==='loose' ? paths[idNumber].offset : null}" aria-hidden="true">
    <clipPath :id="mode + idNumber"><path :d="paths[idNumber].path" /></clipPath>
    <path v-if="mode !== 'board'" :d="paths[idNumber].path" stroke="white" stroke-width="6" stroke-linejoin="round" />
    <image :href="'./animals' + Math.floor(level / 4) + '.png'"
      :x="-100 * (idNumber % 3) - (level % 2) * 302 - 1"
      :y="-100 * Math.floor(idNumber / 3) - (Math.floor(level / 2) % 2) * 302 - 1"
      width="604" height="604" :clip-path="'url(#' + mode + idNumber + ')'" />
    <path :d="paths[idNumber].path" class="halo" />
    <path :d="paths[idNumber].path" class="edge" />
  </svg>
</template>
