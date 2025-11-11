<template>
  <span class="currency-display" :class="displayClass">
    <span v-if="showCurrency && currencyPosition === 'before'" class="currency-symbol">
      {{ currencySymbol }}
    </span>
    <span class="currency-value">
      {{ formattedValue }}
    </span>
    <span v-if="showCurrency && currencyPosition === 'after'" class="currency-symbol">
      {{ currencySymbol }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// Currency configuration
const currencyConfig = {
  USD: { symbol: '$', position: 'before', decimals: 2 },
  EUR: { symbol: '€', position: 'before', decimals: 2 },
  GBP: { symbol: '£', position: 'before', decimals: 2 },
  JPY: { symbol: '¥', position: 'before', decimals: 0 },
  CNY: { symbol: '¥', position: 'before', decimals: 2 },
  INR: { symbol: '₹', position: 'before', decimals: 2 },
  CAD: { symbol: 'C$', position: 'before', decimals: 2 },
  AUD: { symbol: 'A$', position: 'before', decimals: 2 },
  CHF: { symbol: 'CHF', position: 'after', decimals: 2 },
  SEK: { symbol: 'kr', position: 'after', decimals: 2 },
  NOK: { symbol: 'kr', position: 'after', decimals: 2 },
  DKK: { symbol: 'kr', position: 'after', decimals: 2 }
}

// Props
const props = withDefaults(defineProps<{
  amount: number | string
  currency?: string
  decimals?: number
  showCurrency?: boolean
  locale?: string
  displayClass?: string
  negativeClass?: string
  positiveClass?: string
  zeroClass?: string
  thousandsSeparator?: boolean
}>(), {
  currency: 'USD',
  showCurrency: true,
  locale: 'en-US',
  displayClass: '',
  negativeClass: 'text-red-600 dark:text-red-400',
  positiveClass: '',
  zeroClass: 'text-muted-foreground',
  thousandsSeparator: true
})

// Computed
const numericAmount = computed(() => {
  const val = typeof props.amount === 'string' ? parseFloat(props.amount) : props.amount
  return isNaN(val) ? 0 : val
})

const config = computed(() => {
  return currencyConfig[props.currency] || currencyConfig.USD
})

const currencySymbol = computed(() => config.value.symbol)
const currencyPosition = computed(() => config.value.position)

const decimalsToUse = computed(() => {
  return props.decimals !== undefined ? props.decimals : config.value.decimals
})

const formattedValue = computed(() => {
  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: decimalsToUse.value,
    maximumFractionDigits: decimalsToUse.value,
    useGrouping: props.thousandsSeparator
  }
  
  if (!props.showCurrency) {
    return new Intl.NumberFormat(props.locale, options).format(numericAmount.value)
  }
  
  // Format without currency symbol since we're adding it manually
  return new Intl.NumberFormat(props.locale, options).format(Math.abs(numericAmount.value))
})

const displayClass = computed(() => {
  const classes = [props.displayClass]
  
  if (numericAmount.value < 0) {
    classes.push(props.negativeClass)
  } else if (numericAmount.value > 0) {
    classes.push(props.positiveClass)
  } else {
    classes.push(props.zeroClass)
  }
  
  return classes.filter(Boolean).join(' ')
})
</script>

<style scoped>
.currency-display {
  @apply inline-flex items-center gap-0.5 font-mono;
}

.currency-symbol {
  @apply text-sm;
}

.currency-value {
  @apply font-medium;
}
</style>