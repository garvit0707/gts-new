# Billing Component - Deployment Guide

## 🚀 Deployment Overview

This guide provides step-by-step instructions for deploying the modernized billing component to production environments, ensuring zero-downtime deployment and comprehensive validation.

## 📋 Pre-Deployment Checklist

### **Environment Verification**
- [ ] Node.js 18.20.1+ installed
- [ ] npm 10.5.0+ available
- [ ] Production environment variables configured
- [ ] Database connectivity verified
- [ ] CDN and asset hosting ready
- [ ] SSL certificates valid and active

### **Code Quality Gates**
- [ ] All E2E tests passing (`npm run test:e2e`)
- [ ] Performance tests meeting budgets (`npm run test:perf`)
- [ ] Accessibility compliance verified (`npm run test:accessibility`)
- [ ] Security scan completed (`npm audit --production`)
- [ ] Build process successful (`npm run build`)

### **Feature Validation**
- [ ] Month selection functionality working
- [ ] Product prefix filtering operational
- [ ] Favorites management functional
- [ ] Paid/unpaid toggle working
- [ ] Export functionality tested
- [ ] Data table operations validated
- [ ] Responsive layout verified across devices

## 🔧 Environment Configuration

### **Production Environment Variables**
```bash
# API Configuration
NUXT_PUBLIC_API_BASE=https://http-api-admin.gtspremium.com
NUXT_PUBLIC_APPLICATIONS_URL=https://http-api-admin.gtspremium.com
NUXT_PUBLIC_SEARCH_ATLAS_URL=https://rest-api-admin.gtspremium.com/atlas

# Authentication
NUXT_PUBLIC_COGNITO_USER_POOL_ID=eu-west-1_wd2goO87B
NUXT_PUBLIC_COGNITO_CLIENT_ID=6u6fbu3kg0i6tqqa5btt09nm7o
NUXT_PUBLIC_COGNITO_DOMAIN=gtspremium-admin.auth.eu-west-1.amazoncognito.com
NUXT_PUBLIC_AWS_REGION=eu-west-1

# Features
NUXT_PUBLIC_JSPM_ENABLED=true
NODE_ENV=production
```

### **Staging Environment Variables**
```bash
# API Configuration
NUXT_PUBLIC_API_BASE=https://dev-http-admin.gtspremium.com
NUXT_PUBLIC_APPLICATIONS_URL=https://dev-http-admin.gtspremium.com
NUXT_PUBLIC_SEARCH_ATLAS_URL=https://dev-rest-admin.gtspremium.com/atlas

# Same authentication as production for testing
# Features
NODE_ENV=staging
```

## 🏗️ Build Process

### **1. Dependency Installation**
```bash
# Clean install for production
rm -rf node_modules package-lock.json
npm ci --production=false

# Verify critical dependencies
npm list vue vuetify typescript
```

### **2. Type Checking**
```bash
# Validate TypeScript compilation
npm run typecheck

# Check billing component specifically
npx tsc --noEmit --skipLibCheck src/pages/billing.vue
```

### **3. Production Build**
```bash
# Build for production
NODE_ENV=production npm run build

# Verify build output
ls -la .output/
du -sh .output/public/*
```

### **4. Build Validation**
```bash
# Test production build locally
npm run preview

# Verify key pages load
curl -I http://localhost:3000/billing
curl -I http://localhost:3000/api/health
```

## 🧪 Deployment Testing

### **1. Pre-Deployment Testing**
```bash
# Run full test suite
npm run test:all

# Run billing-specific tests
./scripts/run-tests.sh -b chromium tests/e2e/billing/

# Performance validation
./scripts/run-tests.sh -m performance -b all
```

### **2. Staging Deployment Testing**
```bash
# Deploy to staging environment
# Run smoke tests against staging
./scripts/run-tests.sh -m smoke --baseURL=https://staging.admin.gtspremium.com

# Run full feature tests
./scripts/run-tests.sh -m feature --baseURL=https://staging.admin.gtspremium.com

# Cross-browser testing
./scripts/run-tests.sh -b all --baseURL=https://staging.admin.gtspremium.com
```

### **3. Production Deployment Testing**
```bash
# Immediate post-deployment validation
./scripts/run-tests.sh -m smoke --baseURL=https://admin.gtspremium.com

# Full validation (run after initial verification)
./scripts/run-tests.sh --baseURL=https://admin.gtspremium.com
```

## 🚀 Deployment Steps

### **1. Staging Deployment**
```bash
# 1. Deploy to staging environment
git checkout main
git pull origin main

# 2. Install dependencies and build
npm ci
npm run build

# 3. Deploy to staging server
rsync -avz .output/ staging-server:/var/www/admin/
systemctl restart nginx
systemctl restart pm2-admin

# 4. Run staging tests
npm run test:e2e -- --baseURL=https://staging.admin.gtspremium.com
```

### **2. Production Deployment**
```bash
# 1. Final validation on staging
npm run test:all

# 2. Create production build
NODE_ENV=production npm run build

# 3. Backup current production (if applicable)
ssh production-server "cp -r /var/www/admin /var/www/admin.backup.$(date +%Y%m%d_%H%M%S)"

# 4. Deploy to production
rsync -avz --exclude=node_modules .output/ production-server:/var/www/admin/

# 5. Restart services
ssh production-server "systemctl restart nginx && systemctl restart pm2-admin"

# 6. Immediate smoke test
curl -f https://admin.gtspremium.com/billing || echo "Deployment verification failed"

# 7. Run post-deployment validation
npm run test:e2e -- --baseURL=https://admin.gtspremium.com --grep="Smoke Tests"
```

## 📊 Monitoring & Validation

### **1. Health Checks**
```bash
# Application health
curl -f https://admin.gtspremium.com/api/health

# Billing page load
curl -f https://admin.gtspremium.com/billing

# API endpoints
curl -f https://admin.gtspremium.com/api/billing
curl -f https://admin.gtspremium.com/api/atlas/my_prefixes
```

### **2. Performance Monitoring**
```bash
# Core Web Vitals validation
./scripts/run-tests.sh -m performance --baseURL=https://admin.gtspremium.com

# Bundle size verification
du -sh .output/public/_nuxt/*
```

### **3. User Acceptance Testing**
- [ ] Login flow verification
- [ ] Billing page loads within 3 seconds
- [ ] Month selection works correctly
- [ ] Product filtering functions properly
- [ ] Favorites can be managed
- [ ] Export functionality generates files
- [ ] Data table displays and sorts correctly
- [ ] Responsive design works on mobile devices

## 🔄 Rollback Procedures

### **1. Quick Rollback**
```bash
# If immediate issues detected
ssh production-server "
  systemctl stop pm2-admin
  rm -rf /var/www/admin
  mv /var/www/admin.backup.* /var/www/admin
  systemctl start pm2-admin
  systemctl restart nginx
"

# Verify rollback
curl -f https://admin.gtspremium.com/billing
```

### **2. Database Rollback** (if applicable)
```bash
# If database changes need rollback
# Follow your organization's database rollback procedures
# Ensure data consistency with application state
```

## 🎯 Post-Deployment Validation

### **1. Functional Testing**
```bash
# Complete feature validation
./scripts/run-tests.sh -m feature --baseURL=https://admin.gtspremium.com

# User journey testing
./scripts/run-tests.sh --grep="Complete billing workflow" --baseURL=https://admin.gtspremium.com
```

### **2. Performance Validation**
```bash
# Core Web Vitals check
./scripts/run-tests.sh -m performance --headed --baseURL=https://admin.gtspremium.com

# Load testing (if applicable)
# Run your organization's load testing tools
```

### **3. Accessibility Validation**
```bash
# WCAG compliance check
./scripts/run-tests.sh -m accessibility --baseURL=https://admin.gtspremium.com

# Cross-theme testing
./scripts/run-tests.sh --theme dawn --baseURL=https://admin.gtspremium.com
./scripts/run-tests.sh --theme night --baseURL=https://admin.gtspremium.com
```

## 🚨 Troubleshooting

### **Common Issues & Solutions**

#### **Build Failures**
```bash
# Clear cache and reinstall
rm -rf node_modules .nuxt .output
npm ci
npm run build
```

#### **Runtime Errors**
```bash
# Check server logs
journalctl -u pm2-admin -f

# Check nginx logs
tail -f /var/log/nginx/error.log
```

#### **Performance Issues**
```bash
# Check bundle sizes
du -sh .output/public/_nuxt/*

# Verify CDN configuration
curl -I https://admin.gtspremium.com/_nuxt/main.js
```

#### **API Connectivity Issues**
```bash
# Test API endpoints
curl -v https://http-api-admin.gtspremium.com/billing
curl -v https://rest-api-admin.gtspremium.com/atlas/my_prefixes
```

## 📈 Success Metrics

### **Deployment Success Indicators**
- [ ] Application loads without errors
- [ ] All E2E tests pass in production
- [ ] Core Web Vitals meet requirements (LCP < 2.5s, FCP < 1.5s, FID < 100ms)
- [ ] User workflows complete successfully
- [ ] No increase in error rates
- [ ] Performance metrics within acceptable ranges

### **Monitoring Dashboard**
- Application response times
- Error rates and types
- User engagement metrics
- Performance budgets compliance
- Accessibility compliance scores

This deployment guide ensures a systematic, validated approach to deploying the modernized billing component with minimal risk and comprehensive validation at each step.