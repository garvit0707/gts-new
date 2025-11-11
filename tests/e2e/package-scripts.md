# E2E Test Scripts for package.json

Add these scripts to your package.json file to run the E2E tests:

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:smoke": "playwright test tests/e2e/applications/smoke/",
    "test:e2e:report": "playwright show-report",
    "test:e2e:codegen": "playwright codegen http://localhost:3000",
    "test:e2e:install": "playwright install --with-deps"
  }
}
```

## Script Descriptions

- **test:e2e**: Run all E2E tests in headless mode
- **test:e2e:headed**: Run tests with visible browser
- **test:e2e:debug**: Run tests in debug mode with Playwright Inspector
- **test:e2e:ui**: Run tests with Playwright UI mode for better debugging
- **test:e2e:smoke**: Run only smoke tests
- **test:e2e:report**: Open the HTML test report
- **test:e2e:codegen**: Open Playwright code generator to record new tests
- **test:e2e:install**: Install Playwright browsers and dependencies

## Usage Examples

```bash
# Run all tests
npm run test:e2e

# Run smoke tests only
npm run test:e2e:smoke

# Debug a specific test
npm run test:e2e:debug tests/e2e/applications/smoke/app-loads.spec.ts

# Generate new test code by recording actions
npm run test:e2e:codegen

# View test report after tests complete
npm run test:e2e:report
```

## Dependencies to Install

```bash
npm install -D @playwright/test
```

Then install browsers:
```bash
npm run test:e2e:install
```