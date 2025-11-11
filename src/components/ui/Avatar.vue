<template>
  <div :class="cn(avatarVariants({ size, variant }), $attrs.class ?? '')">
    <slot />
  </div>
</template>

<script setup lang="ts">
/* @vue-ignore */
import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import { cn } from '~/lib/utils'

const avatarVariants = cva(
  'relative flex items-center justify-center shrink-0 overflow-hidden rounded-full',
  {
    variants: {
      size: {
        sm: 'h-8 w-8',
        default: 'h-10 w-10',
        lg: 'h-12 w-12',
        xl: 'h-16 w-16',
        '28': 'h-7 w-7',
        '32': 'h-8 w-8',
        '40': 'h-10 w-10',
        '48': 'h-12 w-12',
      },
      variant: {
        default: 'bg-muted',
        primary: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        success: 'bg-green-500 text-white',
        warning: 'bg-yellow-500 text-white',
        error: 'bg-red-500 text-white',
        info: 'bg-blue-500 text-white',
        tonal: 'bg-primary/10 text-primary',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  }
)

interface AvatarProps {
  size?: VariantProps<typeof avatarVariants>['size']
  variant?: VariantProps<typeof avatarVariants>['variant']
}

defineProps<AvatarProps>()
</script>