import { appsMenu } from './apps'
import { consulatesMenu } from './consulates'
import { countriesMenu } from './countries'
import type { MenuItem } from './apps'

// Sort menu items alphabetically when they have the same icon
export function sortMenuItems(menuItems: MenuItem[]) {
  menuItems.sort((a, b) => {
    if (a.header || b.header) return 0
    if (a.divider || b.divider) return 0
    
    const aTitle = a.title || ''
    const bTitle = b.title || ''
    const aIcon = a.icon || ''
    const bIcon = b.icon || ''
    
    if (aIcon === bIcon) {
      return aTitle.localeCompare(bTitle)
    }
    return 0
  })
}

const Menu = [...appsMenu, ...consulatesMenu, ...countriesMenu]
sortMenuItems(Menu)

export default Menu
export type { MenuItem }