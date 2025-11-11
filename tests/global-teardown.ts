import { FullConfig } from '@playwright/test'
import fs from 'fs'
import path from 'path'

/**
 * Global test teardown for Billing Component E2E tests
 * Cleans up test environment and generates reports
 */

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global test teardown...')
  
  try {
    // Clean up temporary files
    console.log('📁 Cleaning up temporary files...')
    
    const tempFiles = [
      'tests/auth-state.json',
      'tests/test-data.json',
      'screenshots/',
      'videos/',
      'traces/'
    ]
    
    for (const file of tempFiles) {
      const filePath = path.join(process.cwd(), file)
      if (fs.existsSync(filePath)) {
        if (fs.statSync(filePath).isDirectory()) {
          // Don't delete these directories as they contain valuable test artifacts
          console.log(`📂 Keeping test artifacts in: ${file}`)
        } else {
          fs.unlinkSync(filePath)
          console.log(`🗑️  Removed: ${file}`)
        }
      }
    }
    
    // Generate test summary report
    console.log('📊 Generating test summary...')
    
    const testResultsPath = path.join(process.cwd(), 'test-results/test-results.json')
    if (fs.existsSync(testResultsPath)) {
      const testResults = JSON.parse(fs.readFileSync(testResultsPath, 'utf8'))
      
      const summary = {
        totalTests: testResults.stats?.expected || 0,
        passedTests: testResults.stats?.passed || 0,
        failedTests: testResults.stats?.failed || 0,
        skippedTests: testResults.stats?.skipped || 0,
        duration: testResults.stats?.duration || 0,
        suites: testResults.suites?.map((suite: any) => ({
          title: suite.title,
          tests: suite.specs?.length || 0,
          passed: suite.specs?.filter((spec: any) => spec.ok).length || 0,
          failed: suite.specs?.filter((spec: any) => !spec.ok).length || 0
        })) || []
      }
      
      console.log('\n📋 Test Summary:')
      console.log(`   Total Tests: ${summary.totalTests}`)
      console.log(`   ✅ Passed: ${summary.passedTests}`)
      console.log(`   ❌ Failed: ${summary.failedTests}`)
      console.log(`   ⏭️  Skipped: ${summary.skippedTests}`)
      console.log(`   ⏱️  Duration: ${(summary.duration / 1000).toFixed(2)}s`)
      
      if (summary.suites.length > 0) {
        console.log('\n📂 Test Suites:')
        summary.suites.forEach((suite: any) => {
          console.log(`   ${suite.title}: ${suite.passed}/${suite.tests} passed`)
        })
      }
      
      // Save summary
      const summaryPath = path.join(process.cwd(), 'test-results/summary.json')
      fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2))
      console.log(`💾 Test summary saved to: ${summaryPath}`)
    }
    
    // Generate coverage report if available
    const coveragePath = path.join(process.cwd(), 'coverage')
    if (fs.existsSync(coveragePath)) {
      console.log('📈 Coverage report available at: ./coverage/index.html')
    }
    
    // Generate performance report
    console.log('⚡ Performance metrics available in test artifacts')
    
    console.log('✅ Global teardown completed successfully')
    
  } catch (error) {
    console.error('❌ Global teardown failed:', error)
    // Don't throw error in teardown to avoid masking test failures
  }
}

export default globalTeardown