# Modern Vue 3 Caching System Usage

## 🚀 Overview

The new composable-based caching system provides significant improvements over the traditional approach:

- **🔄 Reactive State**: Cache statistics and loading states are reactive
- **⚡ Multi-Level Caching**: Memory + IndexedDB for optimal performance
- **🧹 Automatic Cleanup**: Memory management and TTL-based expiration
- **🚀 Prefetching**: Proactive data loading for better UX
- **📊 Analytics**: Real-time cache performance metrics
- **🔧 Request Deduplication**: Prevents duplicate API calls

## 💡 Usage Examples

### Basic Usage in Trends Component

```vue
<template>
  <div>
    <!-- Cache statistics (reactive) -->
    <div class="cache-stats" v-if="billingApi.cacheStats.hits > 0">
      Cache Hit Rate: {{ billingApi.cacheStats.hitRate }}
      ({{ billingApi.cacheStats.hits }} hits, {{ billingApi.cacheStats.misses }} misses)
    </div>

    <!-- Loading indicator combines API and cache loading -->
    <v-progress-linear 
      v-if="billingApi.loading || billingApi.cacheLoading"
      indeterminate
      class="mb-4"
    />

    <!-- Your existing trends UI -->
    <TrendChart :chart-data="chartData" />
  </div>
</template>

<script setup lang="ts">
import { useBillingApi } from '@/composables/api/useBillingApi'

const billingApi = useBillingApi()

// Load data with intelligent caching
const loadTrendsData = async () => {
  const months = getMonthsInRange(startMonthStr, endMonthStr)
  
  // Modern approach: prefetch all months in parallel
  await billingApi.prefetchBillingData(months)
  
  // Then load each month (will use cache)
  for (const month of months) {
    const monthData = await billingApi.getBilling(month, true)
    processMonthData(monthData)
  }
}

// Warm cache on component mount
onMounted(async () => {
  // Pre-populate cache with commonly accessed data
  const currentMonth = new Date().toISOString().substring(0, 7)
  const lastMonth = getLastMonth(currentMonth)
  
  await billingApi.prefetchBillingData([currentMonth, lastMonth])
})
</script>
```

### Advanced Caching Strategies

```typescript
// 1. Smart Prefetching Based on User Behavior
const smartPrefetch = async () => {
  const currentMonth = getCurrentMonth()
  const futureMonths = [
    getNextMonth(currentMonth),
    getNextMonth(getNextMonth(currentMonth))
  ]
  
  // Prefetch likely future requests
  await billingApi.prefetchBillingData(futureMonths)
}

// 2. Cache Warming with Historical Data
const warmCacheWithHistory = async () => {
  const historicalData = [
    { month: '2024-01', data: getStoredData('2024-01') },
    { month: '2024-02', data: getStoredData('2024-02') }
  ]
  
  await billingApi.warmBillingCache(historicalData)
}

// 3. Intelligent Cache Invalidation
const refreshDataWhenNeeded = async () => {
  // Clear old cache when new data is available
  await billingApi.clearBillingCache('billing-2024')
  
  // Reload with fresh data
  await loadTrendsData()
}

// 4. Real-time Cache Monitoring
watchEffect(() => {
  const stats = billingApi.cacheStats.value
  if (stats.hitRate && parseFloat(stats.hitRate) < 70) {
    console.warn('Low cache hit rate, consider prefetching more data')
  }
})
```

### Performance Optimization Patterns

```typescript
// 1. Batch Loading with Deduplication
const loadMultipleMonths = async (months: string[]) => {
  // All requests for the same month will be deduped automatically
  const promises = months.map(month => billingApi.getBilling(month))
  const results = await Promise.allSettled(promises)
  return results
}

// 2. Progressive Loading with Cache
const progressiveLoad = async () => {
  // Load current month immediately (likely cached)
  const currentData = await billingApi.getBilling(getCurrentMonth())
  updateUI(currentData)
  
  // Then load historical data in background
  const historicalMonths = getHistoricalMonths(6) // Last 6 months
  await billingApi.prefetchBillingData(historicalMonths)
  
  // UI updates automatically when cache is populated
}

// 3. Memory-Aware Loading
const memoryAwareLoad = async () => {
  const cache = billingApi.cache
  
  // Check cache size before loading more data
  if (billingApi.cacheStats.value.size > 80) {
    await cache.clear() // Clear cache if getting full
  }
  
  await loadTrendsData()
}
```

## 🔄 Migration Benefits

### Before (Traditional Approach)
```typescript
// Old way - manual cache management
const getBillingData = async (month: string) => {
  const cacheKey = `billing-${month}`
  const cached = await getCache(cacheKey)
  
  if (cached) {
    return cached.data
  }
  
  const data = await apiCall(month)
  await setCache(cacheKey, data)
  return data
}
```

### After (Modern Composable)
```typescript
// New way - reactive, intelligent caching
const billingApi = useBillingApi()

// Simple, but with advanced features under the hood
const data = await billingApi.getBilling(month)

// Reactive cache statistics available
const hitRate = billingApi.cacheStats.value.hitRate

// Advanced features when needed
await billingApi.prefetchBillingData(['2024-01', '2024-02'])
```

## 📊 Performance Improvements

### Memory Efficiency
- **Multi-level caching**: Hot data in memory, cold data in IndexedDB
- **Automatic cleanup**: Prevents memory leaks with size limits
- **Request deduplication**: Eliminates duplicate network requests

### User Experience
- **Faster initial loads**: Prefetching commonly accessed data
- **Smoother navigation**: Cache warming for predictable user flows  
- **Visual feedback**: Reactive loading states and cache statistics
- **Offline resilience**: IndexedDB persistence works offline

### Developer Experience
- **Reactive by default**: No manual state management needed
- **TypeScript support**: Full type safety throughout
- **Debugging tools**: Built-in cache statistics and monitoring
- **Flexible configuration**: Easy to customize per use case

## 🎯 Best Practices

### 1. Use Prefetching Strategically
```typescript
// Good: Prefetch based on user patterns
onMounted(() => {
  const likelyMonths = getUserLikelyMonths()
  billingApi.prefetchBillingData(likelyMonths)
})

// Avoid: Prefetching too much data
// Don't prefetch 12 months if user typically views 1-2
```

### 2. Monitor Cache Performance
```typescript
// Set up cache monitoring
watchEffect(() => {
  const stats = billingApi.cacheStats.value
  
  // Log performance metrics
  console.log(`Cache performance: ${stats.hitRate} hit rate`)
  
  // Alert on performance issues
  if (parseFloat(stats.hitRate) < 50) {
    console.warn('Consider optimizing cache strategy')
  }
})
```

### 3. Handle Cache Errors Gracefully
```typescript
// Always provide fallbacks
const loadData = async (month: string) => {
  try {
    return await billingApi.getBilling(month)
  } catch (error) {
    // Cache error shouldn't break the app
    console.warn('Cache error, falling back to direct API:', error)
    return await directApiCall(month)
  }
}
```

### 4. Use TypeScript for Better DX
```typescript
// Define your data types
interface BillingData {
  month: string
  revenue: number
  transactions: Transaction[]
}

// Use typed cache
const cache = useBillingCache<BillingData>()
const data = await cache.get('billing-2024-01') // TypeScript knows this is BillingData | null
```

## 🔮 Advanced Features

### Custom Cache Strategies
```typescript
// Create specialized cache for different data types
const reportsCache = useCache<ReportData>({
  ttl: 12 * 60 * 60 * 1000, // 12 hours for reports
  maxSize: 20, // Smaller cache for large report data
  enablePrefetch: false // Reports are accessed less predictably
})

const metricsCache = useCache<MetricData>({
  ttl: 5 * 60 * 1000, // 5 minutes for real-time metrics
  maxSize: 200, // Larger cache for small metric data
  enablePrefetch: true // Metrics follow predictable patterns
})
```

### Cache Analytics Dashboard
```vue
<template>
  <div class="cache-dashboard">
    <v-card>
      <v-card-title>Cache Performance</v-card-title>
      <v-card-text>
        <div class="metrics">
          <div class="metric">
            <span class="label">Hit Rate:</span>
            <span class="value">{{ cacheStats.hitRate }}</span>
          </div>
          <div class="metric">
            <span class="label">Size:</span>
            <span class="value">{{ cacheStats.size }} entries</span>
          </div>
          <div class="metric">
            <span class="label">Last Cleanup:</span>
            <span class="value">{{ formatTime(cacheStats.lastCleanup) }}</span>
          </div>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
const billingApi = useBillingApi()
const cacheStats = billingApi.cacheStats
</script>
```

This modern caching system transforms the trends component from a simple data loader into an intelligent, reactive system that provides better performance, user experience, and developer experience.