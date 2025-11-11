<template>
  <button
    :class="cn(buttonVariants({ variant, size }), $attrs.class ?? '')"
    v-bind="{ ...$attrs, class: undefined }"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { toRefs, defineProps } from 'vue'
import { cva } from 'class-variance-authority'
import { cn } from '~/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-primary-background bg-primary text-primary-foreground shadow hover:bg-primary/90 transition-transform hover:translate-y-[-2px]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        success: 'bg-green-500 hover:bg-green-600 text-black',
        outline:
          'border border-accent bg-transparent shadow-sm hover:bg-accent text-accent-background hover:text-accent-foreground',
        secondary:
          'bg-secondary text-accent-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        transparent: 'bg-transparent border-none hover:bg-accent text-accent-background hover:text-accent-foreground',
        danger: 'bg-red-600 text-white hover:bg-red-700 border-none',
        link: 'text-primary underline-offset-4 hover:underline',
        warning: 'bg-yellow-500 text-black hover:text-accent-background'
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
export interface ButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'success'| 'transparent' | 'danger'| 'warning';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}
const props = defineProps<ButtonProps>()
const { variant, size } = toRefs(props)
</script>