<template>
  <div
    :class="cn(badgeVariants({ variant }), $attrs.class)"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { toRefs, withDefaults } from 'vue'
import { type VariantProps, cva } from 'class-variance-authority'
import { cn } from '~/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80',
        outline: 'text-foreground',
        success:
          'border-transparent bg-green-500 text-white shadow hover:bg-green-600',
        warning:
          'border-transparent bg-yellow-500 text-white shadow hover:bg-yellow-600',
        error:
          'border-transparent bg-red-500 text-white shadow hover:bg-red-600',
        info:
          'border-transparent bg-blue-500 text-white shadow hover:bg-blue-600',
        tonal:
          'border-transparent bg-primary/10 text-primary hover:bg-primary/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps extends /* @vue-ignore */ VariantProps<typeof badgeVariants> {}

const props = withDefaults(defineProps<BadgeProps>(), {
  variant: 'default'
})

const { variant } = toRefs(props)
</script>