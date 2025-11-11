# CLAUDE.md - Nuxt 3 Migration

This file provides guidance to Claude Code (claude.ai/code) when working with the Nuxt 3 migration of the GTS Admin System.

## 🎨 UI/UX Design System - MANDATORY READING

**CRITICAL: This project uses the HALO Design System. You MUST read and follow `HALO_STYLE_GUIDE.md` for ALL UI implementations.**
THIS APPLICATION IS AN SPA 

### Before ANY UI Work:
1. **READ** `HALO_STYLE_GUIDE.md` completely
2. **USE** the exact component patterns documented
3. **TEST** across all 4 themes (Dawn, Night, Nexus, Legacy)
4. **VERIFY** mobile responsiveness
5. **FOLLOW** the spacing and density rules exactly

### Key Requirements:
- **Space Efficiency**: 50-70% space reduction is mandatory
- **Theme Support**: Every component must have theme-specific styling (not just dark/light)
- **Compact Density**: Always use `density="compact"` for form controls
- **Modern Patterns**: Implement floating UI, micro-interactions, and animations
- **Consistency**: Never deviate from the established patterns

The style guide contains ready-to-use code snippets for:
- Ultra-compact headers (44px height)
- Space-efficient control panels
- Compact data tables with custom headers
- Floating action buttons (FABs)
- Theme-specific color palettes
- Animation library (shimmer, border beam, pop-in)
- Mobile-responsive patterns

## 📝 IMPORTANT: Migration Memory

**CRITICAL: Read `SHORT_IMPORTANT_MEMORY.md` for detailed migration lessons learned and common pitfalls to avoid.**

This file contains:
- Vuetify 3 migration issues and solutions
- Plugin architecture best practices
- Service layer migration patterns
- UI consistency patterns
- Common errors and how to fix them

## Project Context

This is the Nuxt 3 migration of the GTS Admin System, upgrading from:
- Nuxt 2 → Nuxt 3
- Vue 2 → Vue 3
- Vuetify 1.5 → Vuetify 3
- Options API → Composition API

### Current Migration Status
- ✅ Project structure setup
- ✅ Authentication (AWS Amplify)
- ✅ API client setup with repository pattern
- ✅ Theme system (4 HALO themes)
- ✅ Navigation drawer
- ✅ Configuration page (with modern compact layout)
- ✅ User admin page (with FAB and enhanced features)
- ✅ Billing page (with CSV export)
- ✅ Scheduling management page (with FullCalendar)
- ✅ All 10 services migrated from original project
- 🚧 Other pages pending migration

## Technical Stack

- **Framework**: Nuxt 3.14.x
- **UI Library**: Vuetify 3.7.x
- **State Management**: Pinia
- **Authentication**: AWS Amplify v6
- **API Client**: Axios with Nuxt plugin
- **Styling**: SCSS with theme system
- **Icons**: Material Design Icons (mdi)

## Project Structure

```
/nuxt3-migration/
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── themes.scss      # HALO theme system styles
│   ├── components/              # Vue components
│   ├── composables/
│   │   ├── useApi.ts           # API service methods
│   │   └── useHaloTheme.ts    # Theme system composable
│   ├── layouts/
│   │   └── dashboard.vue       # Main app layout
│   ├── pages/                  # Auto-routed pages
│   ├── plugins/
│   │   └── apiClient.client.ts # Axios configuration
│   └── stores/                 # Pinia stores
├── HALO_STYLE_GUIDE.md        # UI/UX design system (MUST READ)
├── API_SETUP.md               # API configuration guide
└── nuxt.config.ts             # Nuxt configuration
```

## Key Differences from Vue 2/Nuxt 2

### Composition API
```typescript
// Use setup script syntax
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Define reactive state
const items = ref<any[]>([])

// Computed properties
const itemCount = computed(() => items.value.length)

// Lifecycle hooks
onMounted(() => {
  loadData()
})
</script>
```

### Pinia Store
```typescript
// No more Vuex mutations/actions
const authStore = useAuthStore()
authStore.setToken(token) // Direct method calls
```

### API Usage
```typescript
// Replace this.$api with composable
const api = useApi()
const response = await api.configuration.doLoadConfiguration('courier')
```

### Theme System
- 4 custom HALO themes (not just light/dark)
- Theme-specific styling required for all components
- Use `v-theme--haloDawn`, `v-theme--haloNight`, etc.

## Development Guidelines

### Component Development
1. Always follow patterns in `HALO_STYLE_GUIDE.md`
2. Use TypeScript for type safety
3. Implement proper loading and error states
4. Add theme-specific styling for all 4 themes
5. Test mobile responsiveness

### API Integration
- Use the `useApi` composable
- Handle errors gracefully
- Show loading states during API calls
- Use proper TypeScript types for API responses

### State Management
- Use Pinia stores for global state
- Keep component state local when possible
- Implement proper store persistence

### Performance
- Use lazy loading for routes
- Implement virtual scrolling for large lists
- Optimize bundle size with tree shaking
- Use compact layouts to reduce DOM nodes

## Common Patterns

### Page Setup
```vue
<template>
  <!-- Follow HALO_STYLE_GUIDE.md patterns -->
</template>

<script setup lang="ts">
// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Composables
const api = useApi()

// Component logic
</script>

<style scoped>
/* Theme-specific styles for all 4 themes */
</style>
```

### API Calls
```typescript
const loading = ref(false)
const error = ref<string | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await api.service.method()
    // Handle response
  } catch (err) {
    error.value = 'Failed to load data'
    console.error(err)
  } finally {
    loading.value = false
  }
}
```

## Testing Checklist

Before considering any UI component complete:

- [ ] Follows HALO_STYLE_GUIDE.md exactly
- [ ] Works in all 4 themes (Dawn, Night, Nexus, Legacy)
- [ ] Uses compact density throughout
- [ ] Implements proper loading states
- [ ] Handles errors gracefully
- [ ] Mobile responsive
- [ ] Animations under 0.6s
- [ ] Space usage reduced by 50%+
- [ ] TypeScript types defined
- [ ] No console errors

## Important Notes

1. **HALO Style Guide is Law**: Never deviate from the patterns in `HALO_STYLE_GUIDE.md`
2. **Theme Testing**: Always test all 4 themes, not just light/dark
3. **Space Efficiency**: If a component uses more than 50% of traditional space, redesign it
4. **Consistency**: Use the exact same patterns across all pages
5. **Performance**: Compact layouts should also improve performance

## Migration Workflow

When migrating a page from Vue 2 to Vue 3:
1. Copy the original page functionality
2. Rewrite using Composition API
3. Apply HALO Design System patterns
4. Reduce space usage by 50-70%
5. Add theme-specific styling
6. Test all functionality
7. Verify mobile responsiveness
8. Document any API changes

## Key Migration Patterns

### Always Include in Every Page:
```vue
// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// API access
const { $api } = useNuxtApp()
```

### Standard UI Components for Consistency:
- **Table Search**: Right side of table header
- **Refresh Button**: Icon button in table header
- **FAB Speed Dial**: Bottom right with 4+ actions
- **Stats Toolbar**: Below table header with chips
- **Show More Pattern**: For lists > 10 items

### Common Vuetify 3 Fixes:
- Use `:expanded` not `v-model:expanded` for data tables
- Check Vuetify installation before registering
- Import components: `import JsonExcel from 'vue-json-excel3'`
- Use `density="compact"` on all form controls

Remember: The goal is not just to migrate, but to modernize with the HALO Design System.

## Playwright MCP Testing with JWT Authentication

For JWT authentication testing, see the updated guide in `/nuxt3-migration/CLAUDE.md`.

The recommended approach uses OAuth implicit flow format:
```javascript
await mcp__playwright__playwright_navigate({
  url: `http://localhost:3000/dashboard#id_token=JWT_TOKEN&access_token=JWT_TOKEN&expires_in=3600&token_type=Bearer`
})
```

This method leverages the existing OAuth redirect handler for cleaner, more reliable authentication.
