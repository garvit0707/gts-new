declare module 'vue-json-excel3' {
  import { DefineComponent } from 'vue'
  
  interface JsonExcelProps {
    data: any[]
    fields?: Record<string, string | { field: string; callback?: (value: any) => any }>
    type?: 'xls' | 'csv'
    name?: string
    header?: string
    footer?: string
    defaultValue?: string
    worksheet?: string
    fetchData?: () => Promise<any[]>
    beforeGenerate?: () => void
    beforeFinish?: () => void
  }
  
  const JsonExcel: DefineComponent<JsonExcelProps>
  export default JsonExcel
}