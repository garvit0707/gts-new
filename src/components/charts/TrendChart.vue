<template>
  <div class="trend-chart-container">
    <h4 class="chart-title">{{ title }}</h4>
    <div class="chart-wrapper">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useHaloTheme } from '~/composables/useHaloTheme'

// Register Chart.js components
Chart.register(...registerables)

// Theme setup
const { currentTheme } = useHaloTheme()

// Props
interface Props {
  chartData: {
    labels: string[]
    datasets: Array<{
      label: string
      backgroundColor: string
      borderColor: string
      borderWidth: number
      data: number[]
      borderDash?: number[]
      fill?: boolean
      pointStyle?: string
      yAxisID?: string
    }>
    _chartType?: 'bar' | 'line'
  }
  title?: string
  chartType?: 'bar' | 'line'
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Chart',
  chartType: 'bar'
})

// State
const chartCanvas = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null

// Computed theme colors
const themeColors = computed(() => {
  const themeName = currentTheme.value
  
  // Theme-specific chart colors
  const colorPalettes = {
    'halo-dawn': {
      text: '#0D47A1',
      grid: 'rgba(25, 118, 210, 0.1)',
      datasets: [
        { bg: 'rgba(25, 118, 210, 0.2)', border: '#1976D2' },
        { bg: 'rgba(0, 188, 212, 0.2)', border: '#00BCD4' },
        { bg: 'rgba(3, 169, 244, 0.2)', border: '#03A9F4' },
        { bg: 'rgba(33, 150, 243, 0.2)', border: '#2196F3' },
        { bg: 'rgba(63, 81, 181, 0.2)', border: '#3F51B5' }
      ]
    },
    'halo-night': {
      text: '#90CAF9',
      grid: 'rgba(144, 202, 249, 0.1)',
      datasets: [
        { bg: 'rgba(144, 202, 249, 0.2)', border: '#90CAF9' },
        { bg: 'rgba(3, 218, 198, 0.2)', border: '#03DAC6' },
        { bg: 'rgba(29, 233, 182, 0.2)', border: '#1DE9B6' },
        { bg: 'rgba(100, 181, 246, 0.2)', border: '#64B5F6' },
        { bg: 'rgba(121, 134, 203, 0.2)', border: '#7986CB' }
      ]
    },
    'halo-nexus': {
      text: '#00695C',
      grid: 'rgba(0, 137, 123, 0.1)',
      datasets: [
        { bg: 'rgba(0, 137, 123, 0.2)', border: '#00897B' },
        { bg: 'rgba(100, 221, 23, 0.2)', border: '#64DD17' },
        { bg: 'rgba(0, 150, 136, 0.2)', border: '#009688' },
        { bg: 'rgba(0, 191, 165, 0.2)', border: '#00BFA5' },
        { bg: 'rgba(76, 175, 80, 0.2)', border: '#4CAF50' }
      ]
    },
    'halo-legacy': {
      text: '#283593',
      grid: 'rgba(57, 73, 171, 0.1)',
      datasets: [
        { bg: 'rgba(57, 73, 171, 0.2)', border: '#3949AB' },
        { bg: 'rgba(255, 179, 0, 0.2)', border: '#FFB300' },
        { bg: 'rgba(92, 107, 192, 0.2)', border: '#5C6BC0' },
        { bg: 'rgba(121, 85, 72, 0.2)', border: '#795548' },
        { bg: 'rgba(94, 53, 177, 0.2)', border: '#5E35B1' }
      ]
    }
  }
  
  return colorPalettes[themeName] || colorPalettes['halo-dawn']
})

// Methods
const renderChart = () => {
  if (!chartCanvas.value) return

  // Destroy existing chart if it exists
  if (chartInstance) {
    chartInstance.destroy()
  }

  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) return

  // Apply theme colors to datasets
  const themedDatasets = props.chartData.datasets.map((dataset, index) => {
    const colorIndex = index % themeColors.value.datasets.length
    const colors = themeColors.value.datasets[colorIndex]
    
    return {
      ...dataset,
      backgroundColor: dataset.backgroundColor || colors.bg,
      borderColor: dataset.borderColor || colors.border,
      borderWidth: dataset.borderWidth || 2
    }
  })

  // Configure y-axes based on datasets
  const hasComparisonAxis = props.chartData.datasets.some(d => d.yAxisID === 'comparison')
  
  const scales: any = {
    y: {
      beginAtZero: true,
      title: {
        display: true,
        text: 'Percentage (%)',
        color: themeColors.value.text
      },
      ticks: {
        color: themeColors.value.text
      },
      grid: {
        color: themeColors.value.grid,
        drawBorder: false
      }
    },
    x: {
      ticks: {
        color: themeColors.value.text
      },
      grid: {
        color: themeColors.value.grid,
        drawBorder: false
      }
    }
  }

  if (hasComparisonAxis) {
    scales.comparison = {
      type: 'linear',
      display: true,
      position: 'right',
      beginAtZero: true,
      max: 100,
      title: {
        display: true,
        text: 'Market Share (%)',
        color: themeColors.value.text
      },
      ticks: {
        color: themeColors.value.text
      },
      grid: {
        drawOnChartArea: false
      }
    }
  }

  // Determine chart type from props or chart data
  const currentChartType = props.chartType || props.chartData._chartType || 'bar'
  
  chartInstance = new Chart(ctx, {
    type: currentChartType,
    data: {
      ...props.chartData,
      datasets: themedDatasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: themeColors.value.text,
            font: {
              size: 12
            }
          }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: themeColors.value.datasets[0].border,
          borderWidth: 1
        }
      },
      scales
    }
  })
}

// Watchers
watch(() => props.chartData, () => {
  renderChart()
}, { deep: true })

// Watch for theme changes
watch(() => currentTheme.value, () => {
  renderChart()
})

// Watch for chart type changes
watch(() => props.chartType, () => {
  renderChart()
})

watch(() => props.chartData._chartType, () => {
  renderChart()
})

// Lifecycle
onMounted(() => {
  renderChart()
  
  // Listen for theme changes
  if (process.client) {
    window.addEventListener('theme-changed', renderChart)
  }
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  if (process.client) {
    window.removeEventListener('theme-changed', renderChart)
  }
})
</script>

<style scoped>
.trend-chart-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-title {
  font-size: 1rem;
  font-weight: 500;
  text-align: center;
  margin-bottom: 12px;
  opacity: 0.9;
}

.chart-wrapper {
  position: relative;
  flex: 1;
  min-height: 300px;
  max-height: 400px;
}

canvas {
  width: 100% !important;
  height: 100% !important;
}

/* Theme-specific styles */
.halo-dawn .chart-title {
  color: #0D47A1;
}

.halo-night .chart-title {
  color: #90CAF9;
}

.halo-nexus .chart-title {
  color: #00695C;
}

.halo-legacy .chart-title {
  color: #283593;
}
</style>