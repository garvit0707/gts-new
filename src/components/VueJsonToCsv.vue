<template>
  <div @click="handleExport" class="csv-export-wrapper">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { useCsvExport } from '~/composables/useCsvExport';

// Props to match vue-json-to-csv API
interface Props {
  jsonData: any[];
  csvTitle?: string;
  fileName?: string;
  fields?: Record<string, string>;
  separator?: string;
  showLabels?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  csvTitle: '',
  fileName: 'export',
  separator: ',',
  showLabels: true
});

const { exportToCSV } = useCsvExport();

const handleExport = () => {
  if (!props.jsonData || !props.jsonData.length) {
    console.warn('No data to export');
    return;
  }
  
  exportToCSV(props.jsonData, props.fileName || props.csvTitle, props.fields);
};
</script>

<style scoped>
.csv-export-wrapper {
  display: inline-block;
  cursor: pointer;
}
</style>