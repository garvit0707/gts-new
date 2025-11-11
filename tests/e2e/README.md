# E2E Test Suite for Applications Component

This directory contains the Playwright E2E test suite for the modernized Applications component in the Nuxt 3 migration project.

## Test Structure

```
tests/e2e/
├── applications/           # Tests specific to applications component
│   ├── smoke/             # Critical path smoke tests
│   ├── features/          # Feature-specific tests  
│   ├── user-journeys/     # End-to-end user workflows
│   └── accessibility/     # WCAG compliance tests
├── fixtures/              # Test data and mock responses
├── helpers/               # Reusable test utilities
└── playwright.config.ts   # Playwright configuration
```

## Running Tests

### Prerequisites
```bash
# Install Playwright
npm install -D @playwright/test

# Install browsers
npx playwright install
```

### Run All Tests
```bash
# Run all E2E tests
npx playwright test

# Run in headed mode (see browser)
npx playwright test --headed

# Run specific test file
npx playwright test tests/e2e/applications/smoke/app-loads.spec.ts

# Run tests in specific browser
npx playwright test --project=chromium
```

### Run Smoke Tests Only
```bash
npx playwright test tests/e2e/applications/smoke/
```

## Test Categories

### Smoke Tests (/smoke)
Critical path tests that verify basic functionality:
- **app-loads.spec.ts**: Verifies application loads without errors
- **auth-check.spec.ts**: Tests authentication and authorization
- **basic-navigation.spec.ts**: Tests navigation flows

### Feature Tests (/features) - To Be Implemented
Detailed tests for each feature:
- Search functionality (UID, UUID, email)
- Atlas search integration
- Context menu operations
- Bulk operations
- Print functionality
- Data export features
- Relationship management

### User Journey Tests (/user-journeys) - To Be Implemented
End-to-end workflows:
- Search and process application
- Bulk selection and operations
- Admin override workflows
- Payment processing flows

### Accessibility Tests (/accessibility) - To Be Implemented
WCAG 2.1 AA compliance:
- Keyboard navigation
- Screen reader compatibility
- Color contrast validation
- Focus management

## Helper Classes

### AuthHelper
Manages authentication for tests:
```typescript
const authHelper = new AuthHelper(page);
await authHelper.authenticateUser('admin'); // or 'regularUser'
await authHelper.logout();
await authHelper.isAuthenticated();
await authHelper.getUserGroups();
```

### NavigationHelper
Handles page navigation and common interactions:
```typescript
const navHelper = new NavigationHelper(page);
await navHelper.navigateToPage('applications');
await navHelper.clickMenuItem('Applications');
await navHelper.changeTheme('haloNight');
await navHelper.waitForPageLoad();
```

## Test Data

Test data is stored in `fixtures/test-data.json`:
- Test users (admin, regularUser)
- Sample search data (UIDs, UUIDs, emails)
- Mock API responses
- Theme configurations

## Authentication

Tests use JWT token injection for authentication:
1. Mock JWT tokens are generated with appropriate user groups
2. Tokens are injected into browser storage
3. Pinia auth store is populated
4. Page reloads trigger auth guards

## Writing New Tests

### Test Template
```typescript
import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { NavigationHelper } from '../helpers/navigation.helper';

test.describe('Feature Name', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    await authHelper.authenticateUser('admin');
  });

  test('test description', async ({ page }) => {
    // Test implementation
  });
});
```

### Best Practices
1. Use data-test attributes for reliable element selection
2. Wait for page loads and animations
3. Test all 4 HALO themes
4. Verify both desktop and mobile viewports
5. Check for console errors
6. Use meaningful test descriptions
7. Group related tests with describe blocks

## CI/CD Integration

To run in CI/CD pipelines:
```yaml
- name: Install Playwright
  run: npm ci && npx playwright install --with-deps

- name: Run E2E Tests
  run: npx playwright test

- name: Upload Test Results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

## Debugging Tests

### Debug Mode
```bash
# Run with debug mode
npx playwright test --debug

# Run with UI mode
npx playwright test --ui
```

### Screenshots on Failure
Playwright automatically captures screenshots on test failure. Find them in:
- `test-results/` directory
- `playwright-report/` for HTML reports

### Trace Viewer
```bash
# Run with trace
npx playwright test --trace on

# View trace
npx playwright show-trace trace.zip
```

## Maintenance

1. Update test data in fixtures when API changes
2. Update selectors if UI structure changes
3. Add new tests for new features
4. Remove obsolete tests
5. Keep helpers up to date with application changes

## Coverage Goals

- Smoke Tests: 100% of critical paths
- Feature Tests: 100% of user-facing features
- Accessibility: WCAG 2.1 AA compliance
- Performance: Core Web Vitals thresholds
- Cross-browser: Chrome, Firefox, Safari, Edge
- Mobile: iOS Safari, Android Chrome