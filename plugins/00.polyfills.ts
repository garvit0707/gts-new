// ES2023 Array Methods Polyfill for Node.js 18.x compatibility
// This fixes the "toReversed is not a function" error in Vuetify data tables
// Must run before Vuetify loads

// Import core-js polyfills for ES2023 Array methods
import 'core-js/es/array/to-reversed'
import 'core-js/es/array/to-sorted'
import 'core-js/es/array/to-spliced'
import 'core-js/es/array/with'

if (process.dev) {
  console.log('[Polyfills] ES2023 Array methods polyfilled via core-js for Node.js 18.x compatibility')
}

export default defineNuxtPlugin(() => {
  // Plugin runs after polyfills are applied
})