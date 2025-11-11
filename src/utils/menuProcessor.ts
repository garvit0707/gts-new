import type { MenuItem } from '~/config/menu'

interface LoopItem {
  country: string
  city: string
  countryCode: string
  isAcs?: boolean
}

interface ProcessedMenuItem extends MenuItem {
  originalLoopValue?: string
  countryData?: LoopItem
}

// Process template strings
function processTemplate(template: string, loopValue: LoopItem): string {
  return template
    .replace(/\{\{loop_value\}\}/g, `${loopValue.city}, ${loopValue.country}`)
    .replace(/\{\{city\}\}/g, loopValue.city)
    .replace(/\{\{country\}\}/g, loopValue.country)
    .replace(/\{\{countryCode\}\}/g, loopValue.countryCode)
    .replace(/\{\{countryRole\}\}/g, loopValue.country.toLowerCase().replace(/\s+/g, ''))
}

// Process query object with template replacement
function processQuery(query: Record<string, any>, loopValue: LoopItem): Record<string, any> {
  const processed: Record<string, any> = {}
  
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === 'string') {
      processed[key] = processTemplate(value, loopValue)
    } else {
      processed[key] = value
    }
  }
  
  return processed
}

// Process role arrays with template replacement
function processRoles(roles: string[] | undefined, loopValue: LoopItem): string[] {
  if (!roles) return []
  
  return roles.map(role => processTemplate(role, loopValue))
}

// Process common attributes with template replacement
function processCommonAttributes(attributes: Record<string, any> | undefined, loopValue: LoopItem): Record<string, any> {
  if (!attributes) return {}
  
  const processed: Record<string, any> = {}
  
  for (const [key, value] of Object.entries(attributes)) {
    if (typeof value === 'string') {
      processed[key] = processTemplate(value, loopValue)
    } else {
      processed[key] = value
    }
  }
  
  return processed
}

// Process menu items recursively
function processMenuItems(items: MenuItem[], loopValue: LoopItem, commonAttributes: Record<string, any>): MenuItem[] {
  return items.map(item => {
    const processedItem: MenuItem = {
      ...item,
      title: item.title ? processTemplate(item.title, loopValue) : undefined,
      name: item.name ? processTemplate(item.name, loopValue) + ` ${loopValue.city}` : undefined
    }

    // Process href
    if (typeof item.href === 'object' && item.href?.path) {
      processedItem.href = {
        path: item.href.path,
        query: {
          ...commonAttributes,
          ...processQuery(item.href.query || {}, loopValue)
        }
      }
    } else if (typeof item.href === 'string') {
      processedItem.href = item.href
    }

    return processedItem
  })
}

// Main function to process loop_for items
export function processLoopMenuItems(menuTemplate: MenuItem): ProcessedMenuItem[] {
  if (!menuTemplate.loop_for || !Array.isArray(menuTemplate.loop_for)) {
    return []
  }

  const processedItems: ProcessedMenuItem[] = []

  for (const loopItem of menuTemplate.loop_for) {
    let loopValue: LoopItem

    // Handle different loop_for formats
    if (typeof loopItem === 'string') {
      // China format - just city names
      loopValue = {
        country: 'China',
        city: loopItem,
        countryCode: 'CHN'
      }
    } else {
      // Full object format
      loopValue = loopItem
    }

    // Process common attributes
    const commonAttributes = processCommonAttributes(menuTemplate.commonAttributes, loopValue)
    
    // Process roles
    const processedRoles = processRoles(menuTemplate.commonRole, loopValue)

    // Create the processed menu item
    const processedMenuItem: ProcessedMenuItem = {
      ...menuTemplate,
      title: processTemplate(menuTemplate.title || '', loopValue),
      name: processTemplate(menuTemplate.name || '', loopValue),
      role: processedRoles,
      originalLoopValue: `${loopValue.city}, ${loopValue.country}`,
      countryData: loopValue,
      loop_for: undefined, // Remove loop_for from processed item
      commonRole: undefined, // Remove template data
      commonAttributes: undefined // Remove template data
    }

    // Process sub-items if they exist
    if (menuTemplate.items) {
      processedMenuItem.items = processMenuItems(menuTemplate.items, loopValue, commonAttributes)
    }

    processedItems.push(processedMenuItem)
  }

  return processedItems
}

// Group processed items by country for better organization
export function groupMenuItemsByCountry(items: ProcessedMenuItem[]): Record<string, ProcessedMenuItem[]> {
  const grouped: Record<string, ProcessedMenuItem[]> = {}

  for (const item of items) {
    if (item.countryData) {
      const country = item.countryData.country
      if (!grouped[country]) {
        grouped[country] = []
      }
      grouped[country].push(item)
    }
  }

  return grouped
}

// Search function for menu items
export function searchMenuItems(items: ProcessedMenuItem[], query: string): ProcessedMenuItem[] {
  if (!query) return items

  const searchQuery = query.toLowerCase()
  
  return items.filter(item => {
    // Search in title
    if (item.title?.toLowerCase().includes(searchQuery)) return true
    
    // Search in country and city
    if (item.countryData) {
      if (item.countryData.country.toLowerCase().includes(searchQuery)) return true
      if (item.countryData.city.toLowerCase().includes(searchQuery)) return true
      if (item.countryData.countryCode.toLowerCase().includes(searchQuery)) return true
    }
    
    // Search in sub-items
    if (item.items) {
      return item.items.some(subItem => 
        subItem.title?.toLowerCase().includes(searchQuery) ||
        subItem.name?.toLowerCase().includes(searchQuery)
      )
    }
    
    return false
  })
}

// Role-based filtering
export function filterMenuItemsByRole(items: ProcessedMenuItem[], userRoles: string[]): ProcessedMenuItem[] {
  return items.filter(item => {
    // If no role specified, show to everyone
    if (!item.role || (Array.isArray(item.role) && item.role.length === 0)) {
      return true
    }

    // Handle single role
    if (typeof item.role === 'string') {
      return userRoles.includes(item.role)
    }

    // Handle multiple roles
    if (Array.isArray(item.role)) {
      return item.role.some(role => userRoles.includes(role))
    }

    return false
  })
}