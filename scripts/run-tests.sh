#!/bin/bash

# Comprehensive Test Execution Script for Billing Component
# Supports different test modes and environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
MODE="all"
BROWSER="chromium"
HEADED="false"
WORKERS="auto"
RETRIES="2"
DEBUG="false"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[TEST RUNNER]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -m, --mode MODE        Test mode: smoke|feature|performance|accessibility|all (default: all)"
    echo "  -b, --browser BROWSER  Browser: chromium|firefox|webkit|edge|all (default: chromium)"
    echo "  -h, --headed           Run tests in headed mode (default: headless)"
    echo "  -w, --workers N        Number of parallel workers (default: auto)"
    echo "  -r, --retries N        Number of retries on failure (default: 2)"
    echo "  -d, --debug            Enable debug mode"
    echo "  --theme THEME          Test specific HALO theme: dawn|night|nexus|legacy"
    echo "  --help                 Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                              # Run all tests"
    echo "  $0 -m smoke -b chromium         # Run smoke tests on Chrome"
    echo "  $0 -m performance -h            # Run performance tests in headed mode"
    echo "  $0 -b all --theme dawn          # Run all tests on all browsers with Dawn theme"
    echo "  $0 -m accessibility -d          # Run accessibility tests with debugging"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -m|--mode)
            MODE="$2"
            shift 2
            ;;
        -b|--browser)
            BROWSER="$2"
            shift 2
            ;;
        -h|--headed)
            HEADED="true"
            shift
            ;;
        -w|--workers)
            WORKERS="$2"
            shift 2
            ;;
        -r|--retries)
            RETRIES="$2"
            shift 2
            ;;
        -d|--debug)
            DEBUG="true"
            shift
            ;;
        --theme)
            THEME="$2"
            shift 2
            ;;
        --help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate mode
if [[ ! "$MODE" =~ ^(smoke|feature|performance|accessibility|all)$ ]]; then
    print_error "Invalid mode: $MODE"
    show_usage
    exit 1
fi

# Validate browser
if [[ ! "$BROWSER" =~ ^(chromium|firefox|webkit|edge|all)$ ]]; then
    print_error "Invalid browser: $BROWSER"
    show_usage
    exit 1
fi

print_status "Starting Playwright E2E Test Suite for Billing Component"
print_status "Mode: $MODE | Browser: $BROWSER | Headed: $HEADED"

# Ensure we're in the correct directory
if [[ ! -f "tests/playwright.config.ts" ]]; then
    print_error "playwright.config.ts not found. Are you in the correct directory?"
    exit 1
fi

# Install dependencies if needed
if [[ ! -d "node_modules/@playwright" ]]; then
    print_status "Installing Playwright dependencies..."
    npm install
    npx playwright install
fi

# Start development server if not running
print_status "Checking if development server is running..."
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    print_warning "Development server not running. Starting..."
    npm run dev &
    SERVER_PID=$!
    
    # Wait for server to start
    print_status "Waiting for server to start..."
    for i in {1..30}; do
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            print_success "Development server is ready"
            break
        fi
        sleep 1
        if [[ $i -eq 30 ]]; then
            print_error "Server failed to start within 30 seconds"
            kill $SERVER_PID 2>/dev/null || true
            exit 1
        fi
    done
else
    print_success "Development server is already running"
    SERVER_PID=""
fi

# Cleanup function
cleanup() {
    if [[ -n "$SERVER_PID" ]]; then
        print_status "Stopping development server..."
        kill $SERVER_PID 2>/dev/null || true
    fi
}

# Set up cleanup trap
trap cleanup EXIT

# Build test command
PLAYWRIGHT_CMD="npx playwright test"

# Add browser selection
if [[ "$BROWSER" != "all" ]]; then
    PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --project=$BROWSER"
fi

# Add specific theme if requested
if [[ -n "$THEME" ]]; then
    case $THEME in
        dawn)
            PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --project='Dawn Theme'"
            ;;
        night)
            PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --project='Night Theme'"
            ;;
        nexus)
            PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --project='Nexus Theme'"
            ;;
        legacy)
            PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --project='Legacy Theme'"
            ;;
    esac
fi

# Add test files based on mode
case $MODE in
    smoke)
        PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD tests/e2e/billing/billing.spec.ts --grep='Smoke Tests'"
        ;;
    feature)
        PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD tests/e2e/billing/billing.spec.ts --grep='Feature Tests|User Journey Tests'"
        ;;
    performance)
        PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD tests/e2e/billing/billing-performance.spec.ts"
        ;;
    accessibility)
        PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD tests/e2e/billing/billing-accessibility.spec.ts"
        ;;
    all)
        PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD tests/e2e/billing/"
        ;;
esac

# Add additional options
if [[ "$HEADED" == "true" ]]; then
    PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --headed"
fi

if [[ "$WORKERS" != "auto" ]]; then
    PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --workers=$WORKERS"
fi

if [[ "$RETRIES" != "2" ]]; then
    PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --retries=$RETRIES"
fi

if [[ "$DEBUG" == "true" ]]; then
    PLAYWRIGHT_CMD="$PLAYWRIGHT_CMD --debug"
fi

# Create results directory
mkdir -p test-results

# Run the tests
print_status "Executing: $PLAYWRIGHT_CMD"
echo ""

if eval $PLAYWRIGHT_CMD; then
    print_success "All tests completed successfully! 🎉"
    
    # Generate and display summary
    if [[ -f "test-results/test-results.json" ]]; then
        print_status "Generating test report..."
        npx playwright show-report --host=0.0.0.0 &
        REPORT_PID=$!
        
        print_success "Test report is available at: http://localhost:9323"
        print_status "Press Ctrl+C to stop the report server"
        
        # Wait for user interrupt
        wait $REPORT_PID 2>/dev/null || true
    fi
    
    exit 0
else
    print_error "Some tests failed! Check the output above for details."
    
    # Show failed test report
    if [[ -f "test-results/test-results.json" ]]; then
        print_status "Opening test report for failed tests..."
        npx playwright show-report
    fi
    
    exit 1
fi