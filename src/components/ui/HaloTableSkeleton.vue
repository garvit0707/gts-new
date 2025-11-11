<template>
  <div class="table-skeleton-wrapper">
    <!-- Skeleton Table Header -->
    <div v-if="showHeader" class="table-header skeleton-header">
      <div class="skeleton-title">
        <div class="skeleton skeleton-icon"></div>
        <div class="skeleton skeleton-text w-32"></div>
      </div>
      <div class="skeleton-actions">
        <div class="skeleton skeleton-button"></div>
      </div>
    </div>
    <div v-if="showHeader" class="skeleton-divider"></div>
    <!-- Skeleton Table -->
    <div class="skeleton-table">
      <!-- Table Header Row -->
      <div class="skeleton-table-header">
        <div v-if="selectable" class="skeleton-header-cell">
          <div class="skeleton skeleton-checkbox"></div>
        </div>
        <div v-for="(_, index) in columns" :key="`header-${index}`" class="skeleton-header-cell">
          <div class="skeleton skeleton-text" :style="{ width: getRandomWidth(60, 120) }"></div>
        </div>
      </div>
      <!-- Skeleton Table Rows with Staggered Animation -->
      <div v-for="(_, rowIndex) in rows" :key="`row-${rowIndex}`" :class="[
        'skeleton-table-row',
        animated ? 'animate-pulse' : '',
        shimmer ? 'shimmer-effect' : ''
      ]" :style="{
          animationDelay: animated ? `${rowIndex * 100}ms` : '0ms',
          animationDuration: '2s'
        }">
        <!-- Selection Column -->
        <div v-if="selectable" class="skeleton-table-cell">
          <div class="skeleton skeleton-checkbox"></div>
        </div>
        <!-- Data Columns -->
        <div v-for="(_, colIndex) in columns" :key="`cell-${rowIndex}-${colIndex}`" class="skeleton-table-cell">
          <div v-if="getCellType(colIndex) === 'text'" class="skeleton skeleton-text"
            :style="{ width: getRandomWidth(40, 160) }"></div>
          <div v-else-if="getCellType(colIndex) === 'chip'" class="skeleton skeleton-chip"></div>
          <div v-else-if="getCellType(colIndex) === 'button'" class="skeleton skeleton-button-small"></div>
          <div v-else class="skeleton skeleton-text" :style="{ width: getRandomWidth(60, 100) }"></div>
        </div>
      </div>
    </div>
    <!-- Skeleton Pagination -->
    <div v-if="showPagination" class="skeleton-pagination">
      <div class="skeleton skeleton-text w-48"></div>
      <div class="skeleton-pagination-buttons">
        <div class="skeleton skeleton-button-small"></div>
        <div class="skeleton skeleton-button-small"></div>
        <div class="skeleton skeleton-button-small"></div>
        <div class="skeleton skeleton-button-small"></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
interface Props {
  rows?: number
  columns?: number
  animated?: boolean
  shimmer?: boolean
  pulse?: boolean
  showHeader?: boolean
  showPagination?: boolean
  selectable?: boolean
  columnTypes?: ('text' | 'chip' | 'button')[]
}
const props = withDefaults(defineProps<Props>(), {
  rows: 5,
  columns: 6,
  animated: true,
  shimmer: true,
  pulse: false,
  showHeader: true,
  showPagination: true,
  selectable: false,
  columnTypes: () => []
})
// Generate random widths for more organic skeleton
const getRandomWidth = (min: number, max: number) => {
  const width = Math.floor(Math.random() * (max - min + 1)) + min
  return `${width}px`
}
// Determine cell type for varied skeleton elements
const getCellType = (colIndex: number): 'text' | 'chip' | 'button' => {
  if (props.columnTypes[colIndex]) {
    return props.columnTypes[colIndex]
  }
  // Default patterns: last column often actions, middle columns might be status
  if (colIndex === props.columns - 1) return 'button'
  if (colIndex === 2 || colIndex === 3) return 'chip'
  return 'text'
}
</script>
<style scoped>
/* Container Styles */
.table-skeleton-wrapper {
  @apply bg-card  rounded-lg overflow-hidden;
}
/* Header Skeleton */
.skeleton-header {
  @apply flex items-center justify-between p-4 border-b border-border bg-muted/30;
}
.skeleton-title {
  @apply flex items-center;
}
.skeleton-actions {
  @apply flex items-center space-x-2;
}
.skeleton-divider {
  @apply h-px bg-border;
}
/* Table Skeleton */
.skeleton-table {
  @apply divide-y divide-border;
}
.skeleton-table-header {
  @apply flex items-center bg-muted/20 p-3;
}
.skeleton-table-row {
  @apply flex items-center p-3 hover:bg-muted/30 transition-colors;
}
.skeleton-header-cell {
  @apply flex-1 px-3;
}
.skeleton-table-cell {
  @apply flex-1 px-3;
}
/* Pagination Skeleton */
.skeleton-pagination {
  @apply flex items-center justify-between p-4 border-t border-border;
}
.skeleton-pagination-buttons {
  @apply flex items-center space-x-2;
}
/* Base Skeleton Elements */
.skeleton {
  @apply bg-muted rounded;
  position: relative;
  overflow: hidden;
}
.skeleton-icon {
  @apply w-4 h-4 mr-2;
}
.skeleton-text {
  @apply h-4;
}
.skeleton-button {
  @apply w-20 h-8;
}
.skeleton-button-small {
  @apply w-20 h-6;
}
.skeleton-checkbox {
  @apply w-4 h-4;
}
.skeleton-chip {
  @apply w-16 h-6 rounded-full;
}
/* Pulse Animation */
.animate-pulse {
  animation: skeleton-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes skeleton-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
/* Shimmer Effect (Magic UI Inspired) */
.shimmer-effect {
  position: relative;
}
.shimmer-effect::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  /* background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  ); */
  animation: shimmer 2s infinite;
  border-radius: inherit;
}
.dark .shimmer-effect::before {
  background: linear-gradient(90deg,
      transparent,
      rgba(255, 255, 255, 0.1),
      transparent);
}
@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}
/* Staggered Animation for Organic Feel */
.skeleton-table-row:nth-child(1) {
  animation-delay: 0ms;
}
.skeleton-table-row:nth-child(2) {
  animation-delay: 100ms;
}
.skeleton-table-row:nth-child(3) {
  animation-delay: 200ms;
}
.skeleton-table-row:nth-child(4) {
  animation-delay: 300ms;
}
.skeleton-table-row:nth-child(5) {
  animation-delay: 400ms;
}
/* Responsive adjustments */
@media (max-width: 768px) {
  .skeleton-table-cell,
  .skeleton-header-cell {
    @apply px-2;
  }
  .skeleton-table-row {
    @apply p-2;
  }
}
/* HALO Theme Integration */
.skeleton {
  background-color: hsl(var(--primary)/0.3);
  background-size: 200% 100%;
  animation: skeleton-gradient 2s ease-in-out infinite;
}
@keyframes skeleton-gradient {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
/* Enhanced shimmer for better visual appeal */
.shimmer-effect .skeleton::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: hsl(var(--accent)/0.6);
  animation: shimmer-sweep 2.5s infinite;
  border-radius: inherit;
}
.dark .shimmer-effect .skeleton::after {
  background: linear-gradient(105deg,
      transparent 40%,
      rgba(255, 255, 255, 0.15) 50%,
      transparent 60%);
}
@keyframes shimmer-sweep {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>