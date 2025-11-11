# CLAUDE.md - Nuxt 3 Migration Quick Reference

This file provides MANDATORY guidance for Claude Code when working with the Nuxt 3 migration.

Activate the project in /home/fatboy/development/gts/admin/nuxt3-migration

# Error Detection and Validation

## Build Process Validation
Before reporting any task as successful, you MUST:

1. **Check for compilation errors** - Look for error messages in build output including:
   - Vue compilation errors (`[plugin:vite:vue]`)
   - TypeScript errors (`TS####:`)
   - ESLint errors
   - Syntax errors
   - Import/export errors
   - Missing dependency errors

2. **Validate build completion** - Ensure the build process completes without errors:
   - Watch for "Build failed" messages
   - Check that dev server starts successfully
   - Verify hot reload works without errors
   - Confirm no red error overlays appear

3. **Syntax and Structure Validation** - Before claiming success:
   - Verify all opening tags have matching closing tags
   - Check that Vue SFC structure is correct (`<template>`, `<script>`, `<style>` order)
   - Ensure proper nesting and indentation
   - Validate that all imports resolve correctly

## Error Response Protocol
When errors are detected:

1. **Never claim success** if there are any compilation or build errors
2. **Identify the specific error** and its location
3. **Provide the corrected code** that fixes the issue
4. **Explain what was wrong** and why the fix works
5. **Re-validate** after providing the fix

## Common Vue/Nuxt Error Patterns to Watch For:
- Invalid end tag errors (mismatched or misordered tags)
- Template syntax errors
- Script setup issues
- Style scoping problems
- Component import/registration issues
- TypeScript type errors
- Missing props or incorrect prop types

## Success Criteria
Only report a task as successful when:
- ✅ No compilation errors in terminal output
- ✅ Dev server runs without errors
- ✅ No error overlays in browser
- ✅ Hot reload works correctly
- ✅ All functionality works as expected

## Example Error Detection
If you see errors like:
```
[plugin:vite:vue] Invalid end tag.
/path/to/component.vue:98:1
```

This indicates a Vue SFC structure problem. DO NOT report success until this is resolved.

## 🚨 CRITICAL RULES - MUST FOLLOW EVERY TIME

## 0. 📋 Before Starting Any Task

1. **Read the Vue 3 Migration Guide**: [Vue 3 Migration Patterns](./docs/plans/vue3-migration-patterns.md) - Comprehensive guide with component mappings, code examples, and step-by-step checklists
2. Check KNOWN_ISSUES.md for similar problems , read SHORT_IMPORTANT_MEMORY.md
3. Update KNOWN_ISSUES.md when solving new issues
4. Check the docs directory for documentation on the original functionality
5. working vue2 / vuetify 1.5 code is always at /home/fatboy/development/gts/admin/front_end/pages for review and analysis
6. Do not start , stop or restart the server unless explicitly told to do so. I will run server in a seperate terminal.

### 📚 Vue 3 Migration Resources

**MUST READ**: [Vue 3 Migration Patterns Guide](./docs/plans/vue3-migration-patterns.md)

This comprehensive guide provides:
- ✅ Complete Vuetify → shadcn-vue component mapping with API docs
- ✅ Real code examples from successfully migrated pages
- ✅ Reusable patterns (PageHeader, Control Panels, Data Tables, Dialogs)
- ✅ Style transformation guide (Vuetify classes → Tailwind)
- ✅ Script migration guide (Options API → Composition API)
- ✅ Step-by-step migration checklist
- ✅ Common gotchas and solutions
- ✅ Quality standards and best practices

**Successfully Migrated Pages** (use as reference):
- `country-config.vue` - Complex CRUD with dialogs and nested data
- `courier-tracking.vue` - Advanced filtering with expandable rows
- `email-log.vue` - Search-driven interface with statistics

### 1. ✅ ALWAYS USE PLAYWRIGHT MCP FOR TESTING

**MANDATORY**: After EVERY code change, no matter how small:

```javascript
// 1. Check for errors
await mcp__playwright__playwright_console_logs({ type: "error", limit: 10 });

// 2. Take screenshot
await mcp__playwright__playwright_screenshot({ selector: "body" });

// 3. Verify functionality
await mcp__playwright__playwright_evaluate({ script: "document.title" });
```

### 2. ✅ COMPLETE ALL TASKS - NO STOPPING

- **NEVER** stop mid-task
- **ALWAYS** complete the entire migration for each component/page
- **ALWAYS** ask for and remember a valid JWT when starting tasks. If JWT is expired, ask me for a new one
- If encountering an error, fix it and continue
- Track progress but don't stop until 100% complete

### 3. ✅ WORK IN PARALLEL

When migrating multiple components:

- Open multiple files simultaneously
- Make related changes across files at once
- Don't do sequential edits when parallel is possible
- Example: Update component + its imports + tests all together

### 4. ✅ NO DUPLICATE COMPONENTS

**BEFORE creating any new component**:

1. Check if it exists: `ls -la components/`
2. Check style guide for existing patterns
3. Reuse or extend existing components
4. Create shared base components for common patterns

### 5. ✅ JWT AUTHENTICATION - CORRECT METHOD

**_DO NOT DISABLE middleware authentication guards_**
**THIS IS THE ONLY CORRECT WAY**:

```javascript
// STEP 1: Get JWT from user
const jwt = "eyJ0eXAiOiJKV1QiLCJhbGci..."; // User provides this

// STEP 2: Navigate with OAuth implicit flow
await mcp__playwright__playwright_navigate({
  url: `http://localhost:3000/dashboard#id_token=${jwt}&access_token=${jwt}&expires_in=3600&token_type=Bearer`,
  headless: false,
});

// STEP 3: Wait for auth processing
await new Promise((resolve) => setTimeout(resolve, 1000));

// STEP 4: Verify authentication worked
const authCheck = await mcp__playwright__playwright_evaluate({
  script: `({
    authenticated: !!sessionStorage.getItem('idToken'),
    currentPath: window.location.pathname,
    hasTokens: !!sessionStorage.getItem('accessToken')
  })`,
});

if (!authCheck.authenticated || authCheck.currentPath === "/login") {
  throw new Error("Authentication failed - request fresh JWT token");
}
```

## 🔄 MANDATORY WORKFLOW FOR EVERY CHANGE

### Step 1: Make Code Changes

```bash
# Edit files in parallel when possible
# Example: Update component + remove Vuetify imports + update tests
```

### Step 2: IMMEDIATELY Test with Playwright

```javascript
// ALWAYS run this sequence after changes
async function testChanges() {
  // 1. Clear previous errors
  await mcp__playwright__playwright_console_logs({ clear: true });

  // 2. Navigate to affected page
  await mcp__playwright__playwright_navigate({
    url: "http://localhost:3000/your-page",
  });

  // 3. Wait for Vite rebuild
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // 4. Check for errors
  const errors = await mcp__playwright__playwright_console_logs({
    type: "error",
    limit: 10,
  });

  if (errors.length > 0) {
    console.error("❌ ERRORS FOUND:", errors);
    // FIX IMMEDIATELY - DON'T PROCEED
    return false;
  }

  // 5. Take screenshot for visual verification
  await mcp__playwright__playwright_screenshot({
    selector: "body",
    full_page: true,
  });

  // 6. Test functionality
  await mcp__playwright__playwright_click({ selector: ".your-button" });

  return true;
}

// Run after EVERY change
await testChanges();
```

### Step 3: Fix Issues Immediately

- **DON'T** move to next task with errors
- **DON'T** commit broken code
- **DO** fix errors as soon as detected

## 🚫 COMPONENT DUPLICATION PREVENTION

### BEFORE Creating Any Component:

1. **Check Existing Components**:

```bash
# List all components
find components -name "*.vue" | sort

# Search for similar components
grep -r "YourComponentIdea" components/
```

2. **Review Style Guide Patterns**:

```javascript
// Check HALO_STYLE_GUIDE.md for:
// - Existing component patterns
// - Reusable layouts
// - Common UI elements
```

3. **Extend Rather Than Duplicate**:

```vue
<!-- DON'T create new similar components -->
<!-- DO extend existing ones -->

<!-- Base component -->
<BaseDataTable :columns="customColumns" :theme-variant="applications" />

<!-- Rather than creating ApplicationsTable.vue -->
```

### Common Reusable Components to Create ONCE:

1. **PageLayout.vue** - For consistent page structure
2. **ControlPanel.vue** - For filters and controls
3. **DataTable.vue** - Base table component
4. **ActionButton.vue** - Consistent button styling
5. **EmptyState.vue** - No data messages
6. **LoadingState.vue** - Loading skeletons
7. **ErrorState.vue** - Error displays

## 📊 PARALLEL WORK EXAMPLES

### Good - Parallel Approach ✅

```bash
# Open all related files at once
# Make changes simultaneously
# Test once after all changes

1. Update ApplicationCard.vue (remove Vuetify)
2. Update ApplicationList.vue (update imports)
3. Update applications.vue (update layout)
4. Remove old Vuetify component files
5. Test everything together
```

### Bad - Sequential Approach ❌

```bash
# DON'T do this:
1. Update ApplicationCard.vue
2. Test
3. Update ApplicationList.vue
4. Test
5. Update applications.vue
6. Test
# This wastes time!
```

## 🧪 CONTINUOUS TESTING CHECKLIST

**Run after EVERY file save**:

- [ ] Console errors checked
- [ ] Page loads without errors
- [ ] Components render correctly
- [ ] Interactions work (clicks, forms)
- [ ] No 404 errors for assets
- [ ] No Vite compilation errors
- [ ] Authentication still valid

## 🔐 JWT Authentication Troubleshooting

### If Authentication Fails:

1. **Request Fresh Token**:

```markdown
Authentication failed. I need a fresh JWT token.

Please:

1. Go to your dashboard
2. Click "Copy Cognito Token" button
3. Provide the new token here

Tokens expire after ~3 hours.
```

2. **Verify Correct Usage**:

```javascript
// ❌ WRONG - Don't manually set storage
sessionStorage.setItem("idToken", jwt);

// ✅ CORRECT - Use OAuth flow
await mcp__playwright__playwright_navigate({
  url: `http://localhost:3000/dashboard#id_token=${jwt}&access_token=${jwt}&expires_in=3600&token_type=Bearer`,
});
```

3. **Debug Authentication**:

```javascript
// Check what's in storage
const debug = await mcp__playwright__playwright_evaluate({
  script: `({
    url: window.location.href,
    pathname: window.location.pathname,
    hash: window.location.hash,
    idToken: !!sessionStorage.getItem('idToken'),
    accessToken: !!sessionStorage.getItem('accessToken'),
    authStore: !!localStorage.getItem('pinia-auth')
  })`,
});
console.log("Auth Debug:", debug);
```

## 🎯 TASK COMPLETION RULES

### NEVER Stop Until:

1. ✅ All Vuetify imports removed
2. ✅ All components migrated to Tailwind
3. ✅ All functionality tested and working
4. ✅ No console errors
5. ✅ UI matches style guide
6. ✅ All related files updated

### Track Progress But Don't Stop:

```javascript
// Good - Track progress, continue working
console.log("Progress: 3/5 components migrated, continuing...");

// Bad - Stopping mid-task
console.log("Progress: 3/5 components migrated. Stopping here.");
```

## 📋 MIGRATION CHECKLIST FOR EVERY PAGE

- [ ] Remove ALL Vuetify imports
- [ ] Convert to Tailwind classes
- [ ] Check for duplicate components
- [ ] Test with Playwright MCP
- [ ] Fix all console errors
- [ ] Verify authentication works
- [ ] Check all themes (Dawn, Night, Nexus, Legacy)
- [ ] Ensure 50-70% space reduction
- [ ] Update any related test files
- [ ] Remove unused component files

## 🚨 COMMON MISTAKES TO AVOID

1. **Stopping at errors** → Fix and continue
2. **Not testing changes** → Test EVERY change
3. **Creating duplicate components** → Check first, reuse always
4. **Manual JWT storage** → Use OAuth flow only
5. **Sequential work** → Work in parallel
6. **Partial migrations** → Complete 100% before moving on

## 💡 QUICK COMMANDS

### Test Current Page

```javascript
await mcp__playwright__playwright_screenshot({ full_page: true });
await mcp__playwright__playwright_console_logs({ type: "error" });
```

### Authenticate

```javascript
const jwt = "YOUR_JWT_HERE";
await mcp__playwright__playwright_navigate({
  url: `http://localhost:3000/dashboard#id_token=${jwt}&access_token=${jwt}&expires_in=3600&token_type=Bearer`,
});
```

### Check Component Structure

```javascript
await mcp__playwright__playwright_evaluate({
  script: `document.querySelectorAll('[class*="v-"]').length`,
}); // Should be 0 after migration
```

### Verify No Vuetify

```bash
grep -r "vuetify" pages/ components/ --include="*.vue"
# Should return nothing after migration
```

Remember: **COMPLETE EVERY TASK. TEST EVERYTHING. NO DUPLICATES.**
