# KNOWN_ISSUES.md - Nuxt 3 Migration Known Issues & Solutions

This document tracks framework-specific issues discovered during development and their proven solutions. Update this file whenever you encounter and solve a new issue.

## 🚨 Critical Issues - Check These First!

### 1. Tailwind Class Parsing Issues
**Problem**: Classes like `duration-[600ms]` cause Vite compilation errors
**Error**: `[vite] Internal server error: [postcss] /path/to/file.vue:1:1: Unknown word`
**Solution**: 
```vue
<!-- ❌ WRONG -->
<div class="duration-[600ms]">

<!-- ✅ CORRECT - Use Tailwind's built-in classes -->
<div class="duration-500">

<!-- ✅ CORRECT - Or use style attribute for custom values -->
<div :style="{ transitionDuration: '600ms' }">
```
**Root Cause**: Tailwind's JIT compiler has issues with certain dynamic class formats in Vue templates

---

### 2. Vue 3 Component Structure Order
**Problem**: Components fail to compile with wrong tag order
**Error**: `[vite] Failed to reload /components/Example.vue`
**Solution**:
```vue
<!-- ✅ CORRECT ORDER -->
<template>
  <!-- template content -->
</template>

<script setup>
// script content
</script>

<style scoped>
/* styles */
</style>
```
**Root Cause**: Vue 3 SFC compiler requires specific tag order

---

### 3. Pinia Store Persistence with Auth
**Problem**: Auth state lost on page refresh despite localStorage
**Error**: User redirected to login even with valid tokens
**Solution**:
```javascript
// In plugins/02.auth.client.ts
export default defineNuxtPlugin(async (nuxtApp) => {
  // Initialize store first
  const authStore = useAuthStore();
  
  // Then check for tokens
  const idToken = sessionStorage.getItem('idToken');
  if (idToken) {
    await authStore.initializeFromTokens({
      idToken,
      accessToken: sessionStorage.getItem('accessToken')
    });
  }
});
```
**Root Cause**: Pinia persistence plugin initializes after auth check

---

## 🔧 Common Nuxt 3 Migration Patterns

### 1. Replacing Vuetify Grid System
**Vuetify Pattern**:
```vue
<v-row>
  <v-col cols="12" md="6">Content</v-col>
</v-row>
```

**Tailwind Replacement**:
```vue
<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
  <div>Content</div>
</div>
```

### 2. Replacing Vuetify Form Inputs
**Issue**: Direct v-model binding doesn't work with custom inputs
**Solution**: Use modelValue prop and emit pattern
```vue
<!-- Custom Input Component -->
<script setup>
const props = defineProps(['modelValue']);
const emit = defineEmits(['update:modelValue']);
</script>

<template>
  <input 
    :value="modelValue"
    @input="emit('update:modelValue', $event.target.value)"
  />
</template>
```

### 3. Dynamic Component Imports
**Issue**: Vite can't analyze dynamic imports with variables
**Solution**: Use explicit imports or glob imports
```javascript
// ❌ WRONG
const component = await import(`./components/${name}.vue`);

// ✅ CORRECT - Use glob import
const modules = import.meta.glob('./components/*.vue');
const component = await modules[`./components/${name}.vue`]();
```

---

## 🐛 API & Backend Integration Issues

### 1. CORS with Credentials
**Problem**: API calls fail with CORS errors despite correct headers
**Solution**: Ensure both frontend and backend configuration:
```javascript
// Frontend (useFetch)
const { data } = await useFetch('/api/endpoint', {
  credentials: 'include',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Backend must respond with:
// Access-Control-Allow-Credentials: true
// Access-Control-Allow-Origin: [specific origin, not *]
```

### 2. JWT Token Expiration Handling
**Problem**: No automatic token refresh
**Solution**: Implement interceptor in ~/plugins/api.client.ts
```javascript
$fetch.create({
  onResponseError({ response }) {
    if (response.status === 401) {
      // Clear auth and redirect to login
      const authStore = useAuthStore();
      authStore.logout();
      navigateTo('/login');
    }
  }
});
```

---

## 📱 UI/UX Specific Issues

### 1. Theme Switching Flicker
**Problem**: Page flickers when switching themes
**Solution**: Use CSS transitions on html element
```css
html {
  transition: background-color 0.3s ease, color 0.3s ease;
}

html.changing-theme * {
  transition: none !important;
}
```

### 2. Tailwind Purge Missing Dynamic Classes
**Problem**: Dynamically constructed classes get purged
**Solution**: Use safelist in tailwind.config.js
```javascript
module.exports = {
  safelist: [
    'bg-status-active',
    'bg-status-inactive',
    'bg-status-pending',
    // ... other dynamic classes
  ]
}
```

---

## 🎯 Testing & Development Issues

### 1. Playwright + Vite HMR Conflicts
**Problem**: Tests fail due to HMR updates during test execution
**Solution**: Disable HMR for test runs
```javascript
// In test setup
await page.goto('http://localhost:3000', {
  waitUntil: 'networkidle'
});
await page.waitForTimeout(2000); // Wait for any HMR to complete
```

### 2. SSR Hydration Mismatches
**Problem**: "Hydration mismatch" errors in console
**Common Causes & Solutions**:
- Date/time rendering: Use `<ClientOnly>` wrapper
- Random IDs: Use stable IDs or `useId()` composable
- User-specific content: Defer rendering until mounted

```vue
<ClientOnly>
  <div>{{ new Date().toLocaleString() }}</div>
  <template #fallback>
    <div>Loading...</div>
  </template>
</ClientOnly>
```

---

## 🔄 State Management Issues

### 1. Pinia Store Not Reactive
**Problem**: Store updates don't trigger component re-renders
**Solution**: Use storeToRefs for destructuring
```javascript
// ❌ WRONG
const { user, isAuthenticated } = useAuthStore();

// ✅ CORRECT
const authStore = useAuthStore();
const { user, isAuthenticated } = storeToRefs(authStore);
```

### 2. Store Actions in Setup
**Problem**: Calling store actions before app is ready
**Solution**: Use onMounted or await in setup
```javascript
// ✅ In component
onMounted(async () => {
  await authStore.checkAuth();
});

// ✅ In middleware
export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  await authStore.checkAuth();
});
```

---

## 📝 How to Update This Document

When you encounter a new issue:

1. **Add to the appropriate section** (or create a new one)
2. **Include**:
   - Clear problem description
   - Exact error message
   - Working solution with code examples
   - Root cause explanation
3. **Format**:
   ```markdown
   ### [Issue Number]. [Descriptive Title]
   **Problem**: [What happens]
   **Error**: `[Exact error message]`
   **Solution**:
   ```[language]
   // ❌ WRONG
   [bad code]
   
   // ✅ CORRECT
   [good code]
   ```
   **Root Cause**: [Why it happens]
   ```

## 🔍 Quick Debug Commands

```javascript
// Check for Vuetify remnants
grep -r "vuetify\|v-\|Vuetify" pages/ components/ --include="*.vue"

// Find dynamic Tailwind classes
grep -r "class=.*\${" pages/ components/ --include="*.vue"

// Check for wrong component structure
grep -B2 -A2 "</template>" pages/ components/ --include="*.vue" | grep -E "(script|style)"

// Find potential SSR issues
grep -r "window\|document\|localStorage" pages/ components/ --include="*.vue"
```

---

Last Updated: [Date]
Contributors: [Your Name]
