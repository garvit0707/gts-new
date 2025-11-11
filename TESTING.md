# Testing Guide - GTS Admin Nuxt 3 Migration

This guide provides comprehensive testing instructions for the GTS Admin Nuxt 3 migration using Playwright MCP.

## Quick Start

### 1. Authentication Setup

**Always start by requesting a fresh JWT token from the user:**

```
Please provide your Cognito JWT token for testing. You can get this by:
1. Logging into the dashboard normally
2. Clicking the "Copy Cognito Token" button (development only)
3. Providing the token here for automated testing
```

### 2. Authentication Helper Function

Use this standard pattern for authenticated testing:

```javascript
// Navigate with OAuth implicit flow format
await mcp__playwright__playwright_navigate({
  url: `http://localhost:3000/dashboard#id_token=${JWT_TOKEN}&access_token=${JWT_TOKEN}&token_type=Bearer&expires_in=3600`
})

// Wait for auth processing
await new Promise(resolve => setTimeout(resolve, 1500))

// Verify authentication success
const isAuthenticated = await mcp__playwright__playwright_evaluate({
  script: "!!sessionStorage.getItem('idToken')"
})

if (!isAuthenticated) {
  throw new Error("Authentication failed - token may be expired")
}
```

## Testing Workflow Patterns

### Component Testing

1. **Authentication**: Use the helper function above
2. **Navigation**: Navigate to the target page
3. **Component Interaction**: Test component functionality
4. **Console Monitoring**: Check for errors during testing
5. **Screenshot**: Capture results for verification

### Feature Testing

1. **Fresh Session**: Start with clean browser state
2. **Authenticate**: Use JWT token authentication
3. **Test Flow**: Execute complete user workflow
4. **Validation**: Verify expected outcomes
5. **Error Handling**: Test edge cases and error scenarios

### HALO Theme Testing

Test components across all 4 HALO themes:

```javascript
const themes = ['dawn', 'night', 'nexus', 'legacy']

for (const theme of themes) {
  // Set theme
  await mcp__playwright__playwright_evaluate({
    script: `document.documentElement.className = 'theme-${theme}'`
  })
  
  // Test component in this theme
  // ... component testing code ...
  
  // Screenshot for verification
  await mcp__playwright__playwright_screenshot({
    name: `component-${theme}-theme`,
    savePng: true
  })
}
```

## Authentication System Details

### OAuth Flow

The system uses AWS Cognito with OAuth implicit flow:

1. **Login Trigger**: User clicks login button
2. **Cognito Redirect**: Redirects to Cognito hosted UI
3. **OAuth Callback**: Returns to `/dashboard` with tokens in URL hash
4. **Token Processing**: Auth plugin extracts and stores tokens
5. **Session Persistence**: Tokens stored in sessionStorage
6. **URL Cleanup**: Hash parameters removed from URL

### Plugin Execution Order

1. **02.auth.client.ts**: Configures Amplify and processes OAuth tokens
2. **04.auth-guard.client.ts**: Validates authentication on route changes

### Authentication States

- **Unauthenticated**: No tokens in sessionStorage
- **Authenticating**: Tokens being processed from URL hash
- **Authenticated**: Valid tokens in sessionStorage
- **Expired**: Tokens present but expired

## Security Testing

### Token Validation

```javascript
// Check token expiration
const checkTokenExpiry = async () => {
  const token = sessionStorage.getItem('idToken')
  if (!token) return false
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp > currentTime
  } catch {
    return false
  }
}
```

### Session Management

```javascript
// Clear session for fresh testing
await mcp__playwright__playwright_evaluate({
  script: `
    sessionStorage.clear()
    localStorage.clear()
  `
})
```

## Common Testing Scenarios

### 1. Component Creation

```javascript
// Authenticate
await authenticateWithJWT(JWT_TOKEN)

// Navigate to component test page
await mcp__playwright__playwright_navigate({
  url: "http://localhost:3000/test-component"
})

// Test component functionality
await mcp__playwright__playwright_click({ selector: ".test-button" })

// Verify results
const result = await mcp__playwright__playwright_get_visible_text()
```

### 2. Dialog Testing

```javascript
// Authenticate and navigate
await authenticateWithJWT(JWT_TOKEN)
await mcp__playwright__playwright_navigate({
  url: "http://localhost:3000/dashboard"
})

// Open dialog
await mcp__playwright__playwright_click({ selector: ".open-dialog-btn" })

// Verify dialog appears
await mcp__playwright__playwright_screenshot({
  name: "dialog-open",
  savePng: true
})

// Test dialog functionality
await mcp__playwright__playwright_fill({
  selector: "input[type='text']",
  value: "test data"
})
```

### 3. API Integration Testing

```javascript
// Authenticate
await authenticateWithJWT(JWT_TOKEN)

// Monitor network requests
await mcp__playwright__playwright_expect_response({
  id: "api-call",
  url: "**/api/**"
})

// Trigger API call
await mcp__playwright__playwright_click({ selector: ".fetch-data-btn" })

// Verify response
await mcp__playwright__playwright_assert_response({
  id: "api-call",
  value: "expected-data"
})
```

## Troubleshooting

### Authentication Issues

**Problem**: Redirected back to login
**Solution**: 
- Check token expiry
- Verify URL hash format
- Check console for plugin errors

**Problem**: Plugin execution order issues
**Solution**: 
- Clear browser cache
- Check for JavaScript errors
- Verify plugin configuration

### Testing Issues

**Problem**: Component not rendering
**Solution**:
- Check Vue component errors in console
- Verify proper authentication
- Check for missing dependencies

**Problem**: Theme-specific styling issues
**Solution**:
- Test across all HALO themes
- Check CSS custom properties
- Verify theme class application

## Best Practices

1. **Always use fresh tokens** for testing sessions
2. **Clear session storage** between test runs
3. **Monitor console logs** for errors and warnings
4. **Test across all themes** for UI components
5. **Verify responsive behavior** on different screen sizes
6. **Check accessibility** with screen reader testing
7. **Test error scenarios** not just happy paths
8. **Document test cases** for future reference

## Example Test Template

```javascript
// Test: Component Functionality
async function testComponent(JWT_TOKEN) {
  try {
    // 1. Setup
    await mcp__playwright__playwright_navigate({ 
      url: "http://localhost:3000/login" 
    })
    
    // 2. Authenticate
    await mcp__playwright__playwright_navigate({
      url: `http://localhost:3000/dashboard#id_token=${JWT_TOKEN}&access_token=${JWT_TOKEN}&token_type=Bearer&expires_in=3600`
    })
    
    // 3. Wait for processing
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 4. Navigate to test page
    await mcp__playwright__playwright_navigate({
      url: "http://localhost:3000/test-page"
    })
    
    // 5. Test component
    await mcp__playwright__playwright_click({ 
      selector: ".component-button" 
    })
    
    // 6. Verify results
    const result = await mcp__playwright__playwright_get_visible_text()
    console.log("Test result:", result)
    
    // 7. Screenshot
    await mcp__playwright__playwright_screenshot({
      name: "component-test-result",
      savePng: true
    })
    
    return { success: true, result }
    
  } catch (error) {
    console.error("Test failed:", error)
    return { success: false, error: error.message }
  }
}
```

This testing guide ensures consistent, reliable testing procedures for the GTS Admin Nuxt 3 migration.