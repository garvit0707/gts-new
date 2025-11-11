<template>
    <div class="flex items-center gap-4">
        <div class="p-3 rounded-xl relative bg-primary dark:bg-gray-900 flex items-center justify-center h-12 w-12">
            <Icon :name="iconName" size="24"
                class="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent-foreground" />
        </div>
        <div>
            <h1 class="text-xl font-semibold text-accent-background tracking-tight">
                {{ title }}
            </h1>
            <span class="text-sm text-muted-foreground">
                {{ description }}
            </span>
        </div>
        <div class="flex-1"></div>
        <div class="flex items-center gap-3">
            <div v-if="showStatus" :class="[
                'px-4 py-1 rounded-full text-sm font-medium flex items-center gap-2 transition-all',
                systemOperational
                    ? 'bg-green-100 text-green-700 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.15),_inset_-2px_-2px_4px_rgba(255,255,255,0.6)]'
                    : 'bg-red-100 text-red-700 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.15),_inset_-2px_-2px_4px_rgba(255,255,255,0.6)]'
            ]">
                <Icon :name="systemOperational ? 'mdi-check-circle' : 'mdi-alert-circle'" size="16" class="mb-1" />
                {{ systemOperational ? 'Operational' : 'Issues Detected' }}
            </div>
            <Button v-if="showRefresh" @click="$emit('refresh')" :disabled="loading">
                <Icon name="refresh" size="18" :class="{ 'animate-spin': loading }" class="text-accent-foreground" />
            </Button>
            <slot />
        </div>
    </div>
</template>
<script setup lang="ts">
import Icon from '~/components/ui/Icon.vue'
import Button from './Button.vue';
const props = withDefaults(
    defineProps<{
        title?: string
        description?: string
        iconName?: string
        systemOperational?: boolean
        loading?: boolean
        showStatus?: boolean
        showRefresh?: boolean
    }>(),
    {
        title: 'Untitled',
        description: '',
        iconName: 'mdi-view-dashboard',
        systemOperational: false,
        loading: false,
        showStatus: false,
        showRefresh: false
    }
)
defineEmits<{
    (e: 'refresh'): void
}>()
</script>