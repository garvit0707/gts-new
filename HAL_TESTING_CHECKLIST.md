# HAL Component - Manual Testing Checklist

## Pre-Test Setup

- [ ] Development server running on port 3002
- [ ] Valid JWT token obtained from browser session
- [ ] Test data available in database
- [ ] All 4 HALO themes configured

## 1. Search Functionality Tests

### Basic Search
- [ ] Navigate to HAL page
- [ ] Select a city from dropdown
- [ ] Type a passport number in search box
- [ ] Verify items filter in real-time (300ms delay)
- [ ] Verify non-matching items are hidden
- [ ] Clear search box
- [ ] Verify all items reappear

### Search by Different Fields
- [ ] Search by UID
- [ ] Search by HAL tracking number
- [ ] Search by pickup code
- [ ] Search by partial name
- [ ] Verify each search type works correctly

### Search Performance
- [ ] Load a city with 100+ items
- [ ] Perform search
- [ ] Verify search completes within 1 second
- [ ] Verify UI remains responsive during search

## 2. Reserved Filter Tests

### Show/Hide Reserved Toggle
- [ ] Select a city that has reserved items
- [ ] Verify "Show Reserved" button appears
- [ ] Click "Show Reserved"
- [ ] Verify only reserved items display
- [ ] Verify button text changes to "Hide Reserved"
- [ ] Click "Hide Reserved"
- [ ] Verify non-reserved items display
- [ ] Select a city with no reserved items
- [ ] Verify reserved toggle button is hidden

### Combined Search and Filter
- [ ] Show only reserved items
- [ ] Perform a search
- [ ] Verify search works within reserved items only
- [ ] Clear filters
- [ ] Verify correct items display

## 3. FAB Speed Dial Tests

### FAB Menu
- [ ] Verify FAB button appears in bottom right
- [ ] Click FAB button
- [ ] Verify speed dial menu opens with animation
- [ ] Verify 4 action buttons appear:
  - [ ] Daily Returns (metrics)
  - [ ] Returns without Appointments (admin only)
  - [ ] Export CSV
  - [ ] Refresh Data
- [ ] Click FAB again
- [ ] Verify menu closes with animation

### FAB Actions
- [ ] Test each FAB action button
- [ ] Verify correct dialog/action triggers
- [ ] Verify tooltips appear on hover

## 4. Metrics Dialog Tests

### Basic Metrics
- [ ] Open metrics dialog from FAB
- [ ] Verify date pickers show last 7 days by default
- [ ] Click Refresh
- [ ] Verify loading state appears
- [ ] Verify data loads or "No data" message appears
- [ ] Close dialog

### Detailed Metrics Toggle
- [ ] Open metrics dialog
- [ ] Toggle "Show Detailed Metrics" ON
- [ ] Verify additional columns appear:
  - [ ] Same Day Returns
  - [ ] Same Day Rate
  - [ ] Without Appointment
  - [ ] Appointment Rate
  - [ ] Unique UIDs
- [ ] Toggle OFF
- [ ] Verify columns hide
- [ ] Verify data refreshes

### Metrics Export
- [ ] Load metrics data
- [ ] Click Copy button
- [ ] Paste in spreadsheet
- [ ] Verify data format is correct
- [ ] Click Export CSV
- [ ] Verify file downloads
- [ ] Open CSV file
- [ ] Verify data integrity

## 5. Returns Dialog Tests (Admin Only)

### Date Range Selection
- [ ] Open Returns dialog from FAB
- [ ] Verify last 7 days pre-selected
- [ ] Change start date
- [ ] Change end date
- [ ] Click Search
- [ ] Verify loading state
- [ ] Verify data updates

### Returns Data Display
- [ ] Verify correct columns display:
  - [ ] UID
  - [ ] Tracking Number
  - [ ] Return Date/Time
  - [ ] Created Date/Time
  - [ ] Days to Return
- [ ] Verify Days to Return calculation is correct
- [ ] Verify color coding:
  - [ ] Green: ≤1 day
  - [ ] Yellow: 2-3 days
  - [ ] Red: >3 days

### Returns Export
- [ ] Click Copy button
- [ ] Verify clipboard notification
- [ ] Paste and verify format
- [ ] Click Export CSV
- [ ] Verify file downloads with correct filename

## 6. Data Management Tests

### Item Removal
- [ ] Find item with bin location
- [ ] Click remove action
- [ ] Verify confirmation dialog
- [ ] Confirm removal
- [ ] Verify item disappears
- [ ] Verify bin location updated

### Pagination
- [ ] Load city with 50+ items
- [ ] Verify initial 50 items show
- [ ] Scroll to bottom
- [ ] Click "Load More"
- [ ] Verify next 50 items load
- [ ] Verify smooth scroll behavior

## 7. Theme Compliance Tests

### Test Each Theme
For each theme (Dawn, Night, Nexus, Legacy):
- [ ] Switch theme
- [ ] Verify header styling matches theme
- [ ] Verify button colors correct
- [ ] Verify card backgrounds appropriate
- [ ] Verify text contrast readable
- [ ] Verify hover states work
- [ ] Verify animations smooth

### Component Density
- [ ] Verify all inputs use compact density
- [ ] Verify tables use compact rows
- [ ] Verify minimal vertical spacing
- [ ] Verify 50%+ space savings vs traditional layout

## 8. Responsive Design Tests

### Mobile (375px width)
- [ ] Set browser to mobile width
- [ ] Verify header remains functional
- [ ] Verify search accessible
- [ ] Verify cards stack vertically
- [ ] Verify FAB remains visible
- [ ] Verify dialogs fit screen
- [ ] Test touch interactions

### Tablet (768px width)
- [ ] Set browser to tablet width
- [ ] Verify 2-column card layout
- [ ] Verify controls remain accessible
- [ ] Verify dialogs centered

### Desktop (1920px width)
- [ ] Verify 4-column card layout
- [ ] Verify optimal spacing
- [ ] Verify all features accessible

## 9. Performance Tests

### Initial Load
- [ ] Clear browser cache
- [ ] Navigate to HAL page
- [ ] Measure time to interactive
- [ ] Should be <3 seconds on fast connection

### Large Dataset
- [ ] Load city with 200+ items
- [ ] Verify initial render <2 seconds
- [ ] Perform search
- [ ] Verify search responsive
- [ ] Test pagination performance

### Memory Usage
- [ ] Open browser dev tools
- [ ] Monitor memory usage
- [ ] Perform various operations
- [ ] Verify no memory leaks
- [ ] Check after 10 minutes of use

## 10. Error Handling Tests

### Network Errors
- [ ] Disable network
- [ ] Try to load data
- [ ] Verify error toast appears
- [ ] Re-enable network
- [ ] Retry operation
- [ ] Verify recovery works

### Invalid Data
- [ ] If possible, corrupt test data
- [ ] Verify app handles gracefully
- [ ] Verify error messages helpful
- [ ] Verify app remains functional

## 11. Accessibility Tests

### Keyboard Navigation
- [ ] Tab through all controls
- [ ] Verify focus indicators visible
- [ ] Test Enter/Space activation
- [ ] Verify escape closes dialogs
- [ ] Test arrow keys in dropdowns

### Screen Reader (Optional)
- [ ] Enable screen reader
- [ ] Verify labels read correctly
- [ ] Verify button purposes clear
- [ ] Verify error messages announced

## 12. Cross-Browser Tests

Test in each browser:

### Chrome/Edge
- [ ] All features work
- [ ] Performance acceptable
- [ ] No console errors

### Firefox
- [ ] All features work
- [ ] Performance acceptable
- [ ] No console errors

### Safari (Mac only)
- [ ] All features work
- [ ] Performance acceptable
- [ ] No console errors

## Test Summary

### Pass Criteria
- All critical features working
- No console errors
- Performance within targets
- Theme compliance verified
- Responsive design working

### Issues Found
Document any issues discovered:
1. Issue: ________________
   - Steps to reproduce:
   - Expected behavior:
   - Actual behavior:
   - Severity: Critical/High/Medium/Low

### Sign-off
- [ ] Tester Name: ________________
- [ ] Test Date: ________________
- [ ] Environment: ________________
- [ ] Overall Result: Pass/Fail

## Notes
- Always test with real data when possible
- Document any deviations from expected behavior
- Take screenshots of any issues found
- Report critical issues immediately