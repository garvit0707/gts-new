<template>
    <div v-if="data && Object.keys(data).length > 0">
        <div v-for="(value, key) in sortedData" :key="key" class="py-1">
            <!-- Object or null -->
            <strong class="text-foreground font-semibold text-sm">{{ formatKey(key) }}:</strong>
            <span v-if="typeof value === 'object' || value === null" class="block mt-1">
                <pre
                    class="bg-card p-2 rounded text-[12px] font-mono text-foreground overflow-y-auto">{{ JSON.stringify(value, null, 2) }}</pre>
            </span>
            <!-- Primitive value -->
            <span v-else class="ml-2 text-foreground text-sm">{{ value }}</span>
        </div>
    </div>
    <div v-else class="text-center py-8 text-muted-foreground">
        No data available
    </div>

</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
    data?: Record<string, any> | null
}

const props = withDefaults(defineProps<Props>(), {
    data: null,
})

/**
 * 🔎 Sort keys alphabetically
 */
const sortedData = computed(() => {
    if (!props.data) return {}
    return Object.keys(props.data)
        .sort()
        .reduce((acc, key) => {
            acc[key] = props.data![key]
            return acc
        }, {} as Record<string, any>)
})

/**
 * 🪄 Format key: snake_case or camelCase → Title Case
 */
const formatKey = (key: string) => {
    return key
        .replace(/_/g, ' ')
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (str) => str.toUpperCase())
        .trim()
}
</script>
