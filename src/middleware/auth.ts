// Disabled - using Vue Router guard in plugins/04.auth-guard.client.ts instead
// This prevents conflicts between Nuxt middleware and Vue Router guards

export default defineNuxtRouteMiddleware((to, from) => {
  // Router guard handles auth - this middleware is disabled
  return
})