// CSV Export utility for Vue 3
// Provides a simple API for exporting data to CSV format

import { defineComponent, h, type PropType } from 'vue';

export function useCsvExport() {
  /**
   * Export an array of objects to CSV file
   * @param data - Array of objects to export
   * @param filename - Name of the file (without .csv extension)
   * @param fields - Optional field mapping configuration
   */
  const exportToCSV = (
    data: any[],
    filename: string = 'export',
    fields?: Record<string, string>
  ) => {
    if (!data || !data.length) {
      console.warn('No data to export');
      return;
    }

    // Ensure filename ends with .csv
    const csvFilename = filename.endsWith('.csv') ? filename : `${filename}.csv`;

    // Get headers from fields mapping or first object keys
    const headers = fields 
      ? Object.keys(fields)
      : Object.keys(data[0]);
    
    const fieldMapping = fields || headers.reduce((acc, key) => {
      acc[key] = key;
      return acc;
    }, {} as Record<string, string>);

    // Build CSV content
    const csvContent = [
      // Header row
      headers.map(h => fieldMapping[h] || h).join(','),
      // Data rows
      ...data.map(row => 
        headers.map(header => {
          const value = row[header] ?? '';
          // Handle different data types
          if (value === null || value === undefined) {
            return '';
          }
          if (typeof value === 'object') {
            return JSON.stringify(value).replace(/"/g, '""');
          }
          // Escape quotes and wrap in quotes if contains comma, newline, or quote
          const stringValue = String(value);
          if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        }).join(',')
      )
    ].join('\n');

    // Add BOM for Excel UTF-8 compatibility
    const BOM = '\uFEFF';
    const csvWithBOM = BOM + csvContent;

    // Create blob and download
    const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.href = url;
    link.download = csvFilename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
  };

  return {
    exportToCSV
  };
}

// For compatibility with components expecting a component-based approach
export const CsvExportButton = defineComponent({
  name: 'CsvExportButton',
  props: {
    data: {
      type: Array as PropType<any[]>,
      required: true
    },
    fileName: {
      type: String,
      default: 'export'
    },
    fields: {
      type: Object as PropType<Record<string, string>>,
      default: undefined
    },
    buttonText: {
      type: String,
      default: 'Export CSV'
    },
    buttonProps: {
      type: Object,
      default: () => ({})
    }
  },
  setup(props, { slots }) {
    const { exportToCSV } = useCsvExport();

    const handleExport = () => {
      exportToCSV(props.data, props.fileName, props.fields);
    };

    return () => h(
      'button',
      {
        ...props.buttonProps,
        onClick: handleExport
      },
      slots.default ? slots.default() : props.buttonText
    );
  }
});