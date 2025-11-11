<!-- Icon.vue -->
<template>
    <svg v-bind="$attrs" :width="size" :height="size" viewBox="0 0 24 24" fill="none" :stroke="stroke"
        :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" role="img" :aria-label="ariaLabel">
        <title v-if="title">{{ title }}</title>

        <!-- Sun -->
        <template v-if="name === 'sun'">
            <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
            <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
            <g id="SVGRepo_iconCarrier">
                <path d="M12 2V3" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
                <path d="M12 21V22" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
                <path d="M22 12L21 12" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
                <path d="M3 12L2 12" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
                <path d="M19.0708 4.92969L18.678 5.32252" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round">
                </path>
                <path d="M5.32178 18.6777L4.92894 19.0706" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round">
                </path>
                <path d="M19.0708 19.0703L18.678 18.6775" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round">
                </path>
                <path d="M5.32178 5.32227L4.92894 4.92943" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round">
                </path>
                <path
                    d="M6.34141 10C6.12031 10.6256 6 11.2987 6 12C6 15.3137 8.68629 18 12 18C15.3137 18 18 15.3137 18 12C18 8.68629 15.3137 6 12 6C11.2987 6 10.6256 6.12031 10 6.34141"
                    stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
            </g>
        </template>
        <template v-if="name === 'themePalatte'">
            <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
            <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
            <g id="SVGRepo_iconCarrier">
                <path
                    d="M13.2 14.3999C13.2 15.4599 12.74 16.4199 12 17.0799C11.36 17.6599 10.52 17.9999 9.59998 17.9999C7.60998 17.9999 6 16.3899 6 14.3999C6 12.7399 7.13002 11.3399 8.65002 10.9299C9.06002 11.9699 9.94999 12.7799 11.05 13.0799C11.35 13.1599 11.67 13.2099 12 13.2099C12.33 13.2099 12.65 13.1699 12.95 13.0799C13.11 13.4799 13.2 13.9299 13.2 14.3999Z"
                    stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
                <path
                    d="M15.6 9.6C15.6 10.07 15.51 10.52 15.35 10.93C14.94 11.97 14.05 12.78 12.95 13.08C12.65 13.16 12.33 13.21 12 13.21C11.67 13.21 11.35 13.17 11.05 13.08C9.94999 12.78 9.06002 11.98 8.65002 10.93C8.49002 10.52 8.40002 10.07 8.40002 9.6C8.40002 7.61 10.01 6 12 6C13.99 6 15.6 7.61 15.6 9.6Z"
                    stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
                <path
                    d="M18 14.3999C18 16.3899 16.39 17.9999 14.4 17.9999C13.48 17.9999 12.64 17.6499 12 17.0799C12.74 16.4299 13.2 15.4699 13.2 14.3999C13.2 13.9299 13.11 13.4799 12.95 13.0699C14.05 12.7699 14.94 11.9699 15.35 10.9199C16.87 11.3399 18 12.7399 18 14.3999Z"
                    stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
                <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="#292D32"
                    stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
            </g>
        </template>

        <!-- Night (crescent moon) -->
        <template v-else-if="name === 'night'">
            <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
            <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
            <g id="SVGRepo_iconCarrier">
                <path
                    d="M18.44,34.68a18.22,18.22,0,0,1-2.94-.24,18.18,18.18,0,0,1-15-20.86A18.06,18.06,0,0,1,9.59.63,2.42,2.42,0,0,1,12.2.79a2.39,2.39,0,0,1,1,2.41L11.9,3.1l1.23.22A15.66,15.66,0,0,0,23.34,21h0a15.82,15.82,0,0,0,8.47.53A2.44,2.44,0,0,1,34.47,25,18.18,18.18,0,0,1,18.44,34.68ZM10.67,2.89a15.67,15.67,0,0,0-5,22.77A15.66,15.66,0,0,0,32.18,24a18.49,18.49,0,0,1-9.65-.64A18.18,18.18,0,0,1,10.67,2.89Z">
                </path>
            </g>
        </template>

        <!-- Default: Circle -->
        <template v-else>
            <circle cx="12" cy="12" r="8" :fill="fill" />
        </template>
    </svg>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })


const props = withDefaults(defineProps<{
    name?: any
    size?: number | string
    strokeWidth?: number
    stroke?: string
    fill?: string
    title?: string
}>(), {
    name: 'circle',
    size: 24,
    strokeWidth: 1.5,
    stroke: 'currentColor',
    fill: 'currentColor', // default fill for the circle
    title: ''
})

const ariaLabel = computed(() =>
    props.title
)

const { name, size, strokeWidth, stroke, fill, title } = toRefs(props)
</script>
