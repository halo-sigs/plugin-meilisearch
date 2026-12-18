<script setup lang="ts">
import type { Component, Raw } from 'vue'

defineProps<{
  title: string
  value?: string
  icon: Raw<Component>
  iconColor: string
  iconBgColor: string
}>()
</script>

<template>
  <div
    class=":uno: p-4 border border-border rounded-[var(--ui-radius-xl)] bg-surface flex items-center justify-between"
  >
    <div>
      <p class=":uno: text-sm text-foreground-muted mb-1">{{ title }}</p>
      <slot name="value">
        <p class=":uno: text-xl text-foreground font-bold">
          {{ value }}
        </p>
      </slot>
    </div>
    <div
      class=":uno: rounded-[var(--ui-radius-lg)] flex h-12 w-12 items-center justify-center"
      :class="iconBgColor"
    >
      <component :is="icon" class=":uno: size-6" :class="iconColor" />
    </div>
  </div>
</template>
