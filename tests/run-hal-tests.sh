#!/bin/bash

# HAL Component Test Execution Script

echo "================================================"
echo "HAL Optimized Component - Playwright Test Suite"
echo "================================================"

# Check if JWT token is provided
if [ -z "$1" ]; then
    echo "Error: JWT token required"
    echo "Usage: ./run-hal-tests.sh <JWT_TOKEN>"
    echo ""
    echo "To get a valid JWT token:"
    echo "1. Login to the application normally"
    echo "2. Open browser DevTools (F12)"
    echo "3. Go to Application/Storage > Session Storage"
    echo "4. Copy the value of 'idToken'"
    exit 1
fi

JWT_TOKEN=$1

# Update the test file with the provided JWT token
sed -i "s|YOUR_JWT_TOKEN_HERE|$JWT_TOKEN|g" hal-optimized.spec.ts

echo "✓ JWT token configured"

# Check if the dev server is running
if ! curl -s http://localhost:3002 > /dev/null; then
    echo "Warning: Dev server not running on port 3002"
    echo "Starting dev server in background..."
    npm run dev &
    SERVER_PID=$!
    echo "Waiting for server to start..."
    sleep 10
fi

echo "✓ Dev server is running"

# Install Playwright if not already installed
if ! npx playwright --version > /dev/null 2>&1; then
    echo "Installing Playwright..."
    npm install -D @playwright/test
    npx playwright install chromium
fi

echo "✓ Playwright is installed"

# Run the tests
echo ""
echo "Running tests..."
echo "----------------"

# Run tests with different configurations
echo "1. Running tests in headed mode (visible browser)..."
npx playwright test hal-optimized.spec.ts --headed --project=chromium

echo ""
echo "2. Running tests in headless mode..."
npx playwright test hal-optimized.spec.ts --project=chromium

echo ""
echo "3. Generating HTML report..."
npx playwright show-report

# Cleanup
if [ ! -z "$SERVER_PID" ]; then
    echo ""
    echo "Stopping dev server..."
    kill $SERVER_PID
fi

# Restore the placeholder in test file
sed -i "s|$JWT_TOKEN|YOUR_JWT_TOKEN_HERE|g" hal-optimized.spec.ts

echo ""
echo "================================================"
echo "Test execution completed!"
echo "================================================"
echo ""
echo "Test Summary:"
echo "- Search functionality tests"
echo "- Reserved filter tests"
echo "- FAB speed dial tests"
echo "- Metrics dialog tests"
echo "- Returns dialog tests"
echo "- Data export tests"
echo "- Theme compliance tests"
echo "- Responsive design tests"
echo "- Performance tests"
echo ""
echo "View the detailed report in your browser"