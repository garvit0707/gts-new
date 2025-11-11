// ES2023 Array Methods Polyfill for Node.js 18.x compatibility
// This fixes the "toReversed is not a function" error in Vuetify data tables

export default defineNuxtPlugin(() => {
  // Only run on client side to avoid SSR issues
  if (process.client) {
    // Polyfill for Array.prototype.toReversed (ES2023)
    if (!Array.prototype.toReversed) {
      Array.prototype.toReversed = function() {
        return this.slice().reverse()
      }
    }

    // Polyfill for Array.prototype.toSorted (ES2023)
    if (!Array.prototype.toSorted) {
      Array.prototype.toSorted = function(compareFn) {
        return this.slice().sort(compareFn)
      }
    }

    // Polyfill for Array.prototype.toSpliced (ES2023)
    if (!Array.prototype.toSpliced) {
      Array.prototype.toSpliced = function(start, deleteCount, ...items) {
        const result = this.slice()
        result.splice(start, deleteCount, ...items)
        return result
      }
    }

    // Polyfill for Array.prototype.with (ES2023)
    if (!Array.prototype.with) {
      Array.prototype.with = function(index, value) {
        const result = this.slice()
        result[index] = value
        return result
      }
    }

    console.log('[Polyfills] ES2023 Array methods polyfilled for Node.js 18.x compatibility')
  }
})