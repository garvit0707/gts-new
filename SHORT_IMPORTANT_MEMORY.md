# SHORT IMPORTANT MEMORY - Nuxt 3 Migration

## Project Overview
- **Project Name**: GTS Admin System - Nuxt 3 Migration
- **Main Purpose**: Modernizing the GTS Admin platform from Nuxt 2/Vue 2 to Nuxt 3/Vue 3
- **Current Phase**: Active migration with HALO design system implementation
- **Migration From**: Nuxt.js 2.x + Vue.js 2.x + Vuetify 1.5.x
- **Migration To**: Nuxt 3.14.x + Vue 3.x + Vuetify 3.7.x

## Technology Stack
- **Framework**: Nuxt 3.14.x with Composition API
- **UI Library**: Vuetify 3.7.x
- **State Management**: Pinia (replacing Vuex)
- **Authentication**: AWS Amplify v6
- **API Client**: Axios with Nuxt plugin architecture
- **Styling**: SCSS with HALO theme system
- **Icons**: Material Design Icons (mdi)

## Critical Migration Lessons Learned (February 2025)

### Vuetify 3 Migration Issues
1. **Duplicate Registration Warning**: 
   - Check if Vuetify is already installed before registering
   - Use `app.vueApp._context.provides.vuetify` check
   - Ensure plugin runs on both client and server for SSR

2. **Data Table Expansion**:
   - `v-model:expanded` doesn't work in Vuetify 3
   - Use `:expanded` prop with manual array management
   - Toggle expansion by manipulating the array directly

3. **Component Registration**:
   - Import all components: `import * as components from 'vuetify/components'`
   - Import all directives: `import * as directives from 'vuetify/directives'`

### Plugin Architecture Issues
1. **Lifecycle Hooks in Plugins**:
   - Cannot use `onUnmounted` in plugin context
   - Use `nuxtApp.hook('app:unmounted', callback)` instead
   - Plugins run at app level, not component level

2. **Plugin Loading Order**:
   - Name plugins with numbers for explicit order (01.apiClient, 02.repository)
   - Use `dependsOn` property in defineNuxtPlugin for dependencies
   - Client-only plugins use `.client.ts` suffix

3. **SSR Considerations**:
   - Theme composables may fail during SSR
   - Wrap theme initialization in `onMounted` or check `process.client`
   - Vuetify plugin must handle both SSR and client

### Service Layer Migration
1. **Repository Pattern**:
   - Migrated from class-based services to hybrid approach
   - Services accessible via `$api` object throughout app
   - Lazy loading with Proxy for performance
   - All 10 services must be migrated (not just partial)

2. **API Client Setup**:
   - Use axios instance with interceptors
   - Add auth headers in request interceptor
   - Handle 401 errors with navigation to login

### CSV Export Migration
1. **vue-json-to-csv Alternative**:
   - No Vue 3 version available
   - Use `vue-json-excel3` as replacement
   - Created compatibility layer with `useCsvExport` composable

### UI Consistency Patterns (HALO Design)
1. **Standard Page Components**:
   - Magic header with icon badge and border beam animation
   - Search field in table header (right side)
   - Refresh button in upper right
   - Floating Action Button (FAB) with speed dial
   - Stats toolbar below table header

2. **Space Efficiency**:
   - Use `density="compact"` on all form controls
   - Custom table headers with 40px row height
   - 50-70% space reduction target
   - Wrap long content with show more/less pattern

3. **Group/Tag Display Best Practices**:
   - Show initial 10 items, then "Show X more" button
   - Contained scrollable area (max-height: 200px)
   - Custom styled scrollbars matching theme
   - Hover effects on interactive elements

### FullCalendar Integration
- Use `@fullcalendar/vue3` (not vue2 version)
- Import specific plugins: dayGridPlugin, timeGridPlugin, interactionPlugin

### Page Setup Requirements
1. **Always Define Page Meta**:
   ```typescript
   definePageMeta({
     layout: 'dashboard',
     middleware: 'auth'
   })
   ```

2. **Import Order Matters**:
   - Import components before using them in template
   - Import external libraries in script setup

### Vue 3 Reactive System Issues (February 2025)
1. **Maximum Recursive Updates**:
   - **Cause**: Watchers that emit updates without comparing old vs new values
   - **Solution**: Use `JSON.stringify()` comparison in watchers before emitting
   - **Example**: DataTable selection watchers causing infinite loops
   - **Prevention**: Always compare before reactive updates

2. **Context Menu Implementation**:
   - **Issue**: Right-click actions not working due to selection conflicts  
   - **Solution**: Store right-clicked item separately from main selection
   - **Key Pattern**: Use `contextMenuItem.ref()` for right-click targets
   - **Event Handling**: Use `stopImmediatePropagation()` for reliable event isolation

3. **Plugin Lifecycle Issues**:
   - **Issue**: Router not available in early plugin initialization
   - **Solution**: Use `window.location` directly or defer router access
   - **Pattern**: Check for router availability before using composables

4. **Performance Optimization**:
   - **Lazy Loading**: Use `defineAsyncComponent()` for heavy components
   - **Event Simplification**: Remove unnecessary reactive loops and hover effects
   - **Debouncing**: Use debounced search to prevent excessive API calls

5. **Component Configurability**:
   - **Best Practice**: Make UI elements configurable via props
   - **Example**: `showRefreshButton` prop for DataTable flexibility
   - **Default Values**: Provide sensible defaults while allowing customization

## Common Pitfalls to Avoid
1. ❌ Don't use `v-model:expanded` on v-data-table
2. ❌ Don't use `onUnmounted` in plugins
3. ❌ Don't forget page meta for dashboard pages
4. ❌ Don't use Set/Map in reactive state (use Arrays/Objects)
5. ❌ Don't skip the Vuetify already-installed check
6. ❌ Don't assume all services are migrated - check and migrate all
7. ❌ Don't display unlimited items - use show more/less pattern
8. ❌ Don't forget to test all 4 HALO themes
9. ❌ Don't emit from watchers without comparing old vs new values
10. ❌ Don't modify selection state in context menu handlers
11. ❌ Don't use `useRouter()` in early plugin lifecycle
12. ❌ Don't create competing reactive systems between parent/child components

## Quick Reference Commands
```bash
cd /home/fatboy/development/gts/admin/nuxt3-migration
npm run dev                    # Start development server
npm list [package-name]        # Check if package is installed
```

## Important File Locations
- **Nuxt 3 Project**: /home/fatboy/development/gts/admin/nuxt3-migration/
- **Original Vue 2 Project**: /home/fatboy/development/gts/admin/front_end/
- **Plugins**: /src/plugins/
- **Services**: /src/services/
- **Pages**: /src/pages/
- **Menu Config**: /src/config/menu/
- **Components**: /src/components/
- **HALO Style Guide**: HALO_STYLE_GUIDE.md

## Navigation Menu Migration
1. **Menu Structure**:
   - Migrated from `/api/menu.js` to `/src/config/menu/`
   - Split into: `apps.ts`, `countries.ts`, `consulates.ts`
   - Uses TypeScript interfaces for type safety

2. **AppDrawer Component**:
   - Modern implementation with HALO design system
   - Features: Search, favorites, virtual scrolling
   - Efficient menu filtering for consulates
   - Uses WeakMap caching for performance
   - Supports 50+ consulates with grouping

3. **Dynamic Menu Generation**:
   - `loop_for` pattern for country/city menus
   - Role-based filtering with `commonRole`
   - Support for ACS (isAcs) variations
   - Query parameter injection with `commonAttributes`

4. **Performance Optimizations**:
   - Virtual scrolling (50 items initially)
   - Debounced search (300ms)
   - Menu item caching with WeakMap
   - Lazy loading with "Show more" button

---
*Last Updated: 2025-02-01*