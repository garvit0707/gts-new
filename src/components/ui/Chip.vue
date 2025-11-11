<template>
  <div :class="cn(chipVariants({ size, variant }), $attrs.class ?? '')" v-bind="$attrs">
    <component v-if="prependIcon" :is="prependIcon" class="w-4 h-4 mr-1" />
    <slot />
    <component v-if="appendIcon" :is="appendIcon" class="w-4 h-4 ml-1" />
  </div>
</template>

<script setup lang="ts">
/* @vue-ignore */
import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import { cn } from '~/lib/utils'

const chipVariants = cva(
  'inline-flex items-center rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-accent-background hover:text-accent-foreground group',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
        secondary: 'border-transparent bg-secondary text-accent-foreground hover:bg-secondary/80',
        outline: 'text-foreground border-border hover:bg-accent',
        tonal: 'border-transparent bg-primary/10 text-primary hover:bg-primary/20 hover:text-accent-background',
        success: 'border-transparent bg-green-500 text-white shadow hover:bg-green-600',
        error: 'border-transparent bg-red-500 text-white shadow hover:bg-red-600',
        warning: 'border-transparent bg-yellow-300 text-black shadow hover:bg-yellow-600',
        info: 'border-transparent bg-blue-500 text-white shadow hover:bg-blue-600',
        text: 'border-transparent bg-transparent text-foreground hover:bg-accent',
        destructive: 'border-transparent bg-transparent text-foreground hover:bg-accent',

      },
      size: {
        'x-small': 'px-2 py-0.5 text-xs h-5',
        small: 'px-3 py-1 text-xs h-6',
        default: 'px-3 py-1.5 text-sm h-8',
        large: 'px-4 py-2 text-base h-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

interface ChipProps {
  variant?: VariantProps<typeof chipVariants>['variant']
  size?: VariantProps<typeof chipVariants>['size']
  prependIcon?: string | any
  appendIcon?: string | any
}

defineProps<ChipProps>()
</script>