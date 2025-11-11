export interface MenuItem {
  header?: string;
  title?: string;
  group?: string;
  icon?: string;
  name?: string;
  href?: string | { path: string; query?: Record<string, any> };
  role?: string | string[];
  commonRole?: string[];
  items?: MenuItem[];
  divider?: boolean;
  disabled?: boolean;
  target?: string;
  loop_for?: any[];
  commonAttributes?: Record<string, any>;
  subAction?: string;
  countryData?: any;
  loop_value?: any;
}

export const appsMenu: MenuItem[] = [
  { header: "Apps" },
  {
    title: "Dashboard",
    group: "apps",
    icon: "mdi-view-dashboard",
    name: "Dashboard",
    href: "/dashboard",
  },
  {
    title: "Applications",
    group: "apps",
    icon: "mdi-apps",
    name: "Applications",
    href: "/applications",
  },
  {
    title: "Airway Bills",
    group: "apps",
    icon: "mdi-airplane-takeoff",
    name: "AirwayBills",
    href: "/awbs",
    role: "admin",
  },
  {
    title: "Setup",
    group: "apps",
    icon: "mdi-cog",
    name: "Configuration",
    items: [
      {
        title: "Configuration",
        name: "Configuration",
        href: "/configuration",
      },
      {
        title: "Country Products",
        name: "Country Products",
        href: "/country-config",
      },
      {
        title: "Email Templates",
        name: "Email Templates",
        href: "/email-templates",
        // role: ["admin", "vfs_admin", "email_templates"],
      },
      {
        title: "Email Template Audit",
        name: "Email Templates Audit",
        href: "/email-template-audit",
        // role: ["admin"],
      },
      {
        title: "User Management",
        name: "User Management",
        href: "/user-admin",
      },
      {
        title: "Surcharges",
        name: "Surcharges",
        href: "/surcharge",
      },
      {
        title: "Email Logs",
        name: "Email Logs",
        href: "/email-log",
      },
      {
        title: "Secrets Manager",
        name: "Secrets Manager",
        href: "/secrets-manager",
        icon: "mdi-key-variant",
        role: "admin",
      },
    ],
  },
  {
    title: "Fee Transfer",
    group: "apps",
    icon: "mdi-cash",
    name: "FeeTransfer",
    role: "admin",
    items: [
      {
        title: "Daily Transactions",
        name: "Daily Transactions",
        href: "/mrv/daily-transactions",
        role: "admin",
      },
      {
        title: "Daily Errors",
        name: "Daily Errors",
        href: "/mrv/daily-errors",
        role: "admin",
      },
    ],
  },
  {
    group: "apps",
    icon: "mdi-truck-fast",
    title: "Courier Tracking",
    name: "Courier Tracking",
    href: "/courier-tracking",
    role: [
      "admin",
      "australia",
      "vfs_admin",
      "switzerland",
      "indonesia",
      "tracking",
    ],
  },
  {
    group: "apps",
    icon: "mdi-clock-outline",
    title: "Unbatched",
    name: "Unbatched",
    href: "/unbatched",
  },
  {
    title: "Hold At Location (Deprecated)",
    group: "apps",
    icon: "mdi-map-marker",
    name: "Hold At Location (Deprecated)",
    href: "/hal-optimized",
    disabled: true,
  },
  {
    title: "Hold At Location",
    group: "apps",
    icon: "mdi-map-marker-check",
    name: "Hold At Location",
    href: "/hal-optimized",
  },
  {
    title: "Delivery To Post",
    group: "apps",
    icon: "mdi-mailbox",
    name: "Delivery To Post",
    href: "/dtp",
  },
  {
    title: "Trouble!!!",
    group: "apps",
    icon: "mdi-alert",
    name: "Trouble!!!",
    href: "/undelivered",
    role: "admin",
  },
  {
    title: "Email Applicants",
    group: "apps",
    icon: "mdi-email",
    name: "EmailApplicants",
    items: [
      {
        title: "Email Undelivered Documents",
        group: "apps",
        icon: "mdi-email-outline",
        name: "Email Undelivered",
        href: "/email-undelivered",
        role: ["admin"],
      },
    ],
  },
  { divider: true },
  { header: "Finance" },
  {
    title: "Billing",
    group: "billing",
    icon: "mdi-credit-card",
    name: "Billing",
    role: ["admin", "billing"],
    href: "/billing",
  },
  {
    title: "Batch Billing",
    group: "billing",
    icon: "mdi-credit-card-multiple",
    name: "BatchBilling",
    role: ["admin", "billing"],
    items: [
      {
        title: "Batch Billing",
        name: "BatchBilling",
        href: "/batch-billing",
      },
      {
        title: "Manifester",
        name: "Manifester",
        href: "/manifester",
      },
    ],
  },
  {
    title: "Scheduling Management",
    group: "billing",
    icon: "mdi-calendar-clock",
    name: "SchedulingManagement",
    role: ["admin", "billing", "office"],
    href: "/scheduling-management",
  },
  {
    title: "Process and Sort",
    group: "billing",
    icon: "mdi-sort",
    name: "ProcessAndSort",
    role: ["admin", "billing", "office"],
    href: "/process-and-sort",
  },
  { divider: true },
  { header: "Batch Processing" },
  {
    title: "Create Batch",
    group: "batch",
    icon: "mdi-plus-box",
    name: "CreateBatch",
    commonRole: ["admin"],
    items: [
      {
        title: "Create Batch",
        name: "CreateBatch",
        href: "/create-batch",
      },
      {
        title: "Start Batch",
        name: "StartBatch",
        href: "/start-batch",
      },
      {
        title: "Start Batch V0",
        name: "StartBatchV0",
        href: "/start-batch-v0",
      },
    ],
  },
  {
    title: "Process Passports",
    group: "batch",
    icon: "mdi-passport",
    name: "ProcessPassports",
    items: [
      {
        title: "Individual",
        name: "ProcessPassportsIndividual",
        href: "/process-passports",
      },
      {
        title: "Bulk",
        name: "ProcessPassportsBulk",
        href: "/process-bulk-passports",
      },
    ],
  },
  {
    title: "Print Labels",
    group: "batch",
    icon: "mdi-printer",
    name: "PrintLabels",
    items: [
      {
        title: "Print Labels",
        name: "PrintLabels",
        href: "/print-labels",
      },
      {
        title: "Print Division Labels",
        name: "PrintDivisionLabels",
        href: "/print-div-labels",
      },
    ],
  },
  {
    title: "Status Updater",
    group: "batch",
    icon: "mdi-update",
    name: "StatusUpdater",
    href: "/status-updater",
  },
];

// Utility functions for date calculations
const threeYearsAgo = new Date();
threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);

const oneYearAgo = new Date();
oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

export const consulatesMenu: MenuItem[] = [];

export const countriesMenu: MenuItem[] = [
  // Poland/Serbia group
  {
    loop_for: [
      { country: "Poland", city: "Warsaw", countryCode: "POL" },
      { country: "Poland", city: "Krakow", countryCode: "POL" },
      { country: "Serbia", city: "Belgrade", countryCode: "SRB" },
    ],
    title: "{{loop_value}}",
    group: "apps",
    icon: "mdi-business",
    name: "All Processes For {{loop_value}}",
    commonRole: ["{{city}}", "{{countryRole}}", "admin"],
    commonAttributes: {
      batch_id: "{{countryCode}}{{city}}",
      atlas360: true,
      product_prefix: "{{countryCode}}",
      consulate: "{{loop_value}}",
      country: "{{country}}",
    },
    items: [
      {
        title: "Start Batch By UID",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {
            useUid: true,
          },
        },
      },
      {
        title: "Start Batch By PPT",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {},
        },
      },
      {
        title: "Start Batch By Barcode",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {
            useBarcode: true,
          },
        },
      },
      {
        title: "Status Updater",
        name: "Status Update for",
        href: {
          path: "/status-updater",
          query: { exportDetails: "true" },
        },
      },
      {
        title: "Individual",
        name: "Process Passports for",
        href: {
          path: "/process-passports",
          query: {
            no_legacy: true,
            update_atlas: true,
          },
        },
      },
      {
        title: "Sorting",
        name: "Sorting for",
        href: {
          path: "/process-and-sort",
          query: {
            no_legacy: true,
            update_atlas: false,
            ignore_atlas_status: true,
            skip_unpaid: false,
            email_unpaid: false,
            auto: false,
          },
        },
      },
      {
        title: "Schedule",
        name: "Schedule",
        href: {
          path: "/scheduling-management",
          query: {},
        },
      },
      {
        title: "Bulk",
        name: "Bulk Process Passports for",
        href: {
          path: "/process-bulk-passports",
          query: {
            no_legacy: true,
            update_atlas: true,
            ignore_atlas_status: true,
          },
        },
      },
    ],
  },

  // Multi-country group (Saudi, Bangladesh, Qatar, etc.)
  {
    loop_for: [
      { country: "Saudi Arabia", city: "Riyadh", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Jeddah", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Damman", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Mekkah", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Madinah", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Dhahran", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Jizan", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Najran", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Al Jouf", countryCode: "SAU" },
      { country: "Saudi Arabia", city: "Buraidah", countryCode: "SAU" },
      { country: "Bangladesh", city: "Dhaka", countryCode: "BGD" },
      { country: "Bangladesh", city: "Sylhet", countryCode: "BGD" },
      { country: "Bangladesh", city: "Chittagong", countryCode: "BGD" },
      { country: "Qatar", city: "Doha", countryCode: "QAT" },
      { country: "Qatar", city: "Mannai", countryCode: "QAT" },
      { country: "Qatar", city: "Salwa", countryCode: "QAT" },
      { country: "Tunisia", city: "Tunis", countryCode: "TUN" },
      { country: "Sri Lanka", city: "Colombo", countryCode: "LKA" },
      { country: "Sri Lanka", city: "Male", countryCode: "LKA" },
      { country: "Armenia", city: "Yerevan", countryCode: "ARM" },
      { country: "Albania", city: "Tirana", countryCode: "ALB" },
      { country: "Azerbaijan", city: "Baku", countryCode: "AZE" },
      { country: "Bulgaria", city: "Sofia", countryCode: "BGR" },
      { country: "Croatia", city: "Zagreb", countryCode: "HRV" },
      { country: "Georgia", city: "Tbilisi", countryCode: "GEO" },
      { country: "Romania", city: "Bucharest", countryCode: "ROU" },
      { country: "Turkiye", city: "Ankara", countryCode: "TUR" },
      { country: "Turkiye", city: "Istanbul", countryCode: "TUR" },
      { country: "UAE", city: "Abu Dhabi", countryCode: "ARE" },
      { country: "UAE", city: "Dubai", countryCode: "ARE" },
      { country: "Ukraine", city: "Kiev", countryCode: "UKR" },
      { country: "North Macedonia", city: "Skopje", countryCode: "MKD" },
      { country: "Switzerland", city: "Bern", countryCode: "CHE" },
      { country: "Israel", city: "Jerusalem", countryCode: "ISR", isAcs: true },
      { country: "Israel", city: "Tel Aviv", countryCode: "ISR", isAcs: true },
      { country: "Israel", city: "Ramallah", countryCode: "ISR", isAcs: true },
      { country: "Vietnam", city: "Hanoi", countryCode: "VNM" },
      { country: "Vietnam", city: "Ho Chi Min", countryCode: "VNM" },
      { country: "Thailand", city: "Chiang Mai", countryCode: "THA" },
      { country: "Thailand", city: "Bangkok", countryCode: "THA" },
      { country: "Taiwan", city: "Taipei", countryCode: "TWN" },
      { country: "Philippines", city: "Manila", countryCode: "PHL" },
      { country: "Czech Republic", city: "Prague", countryCode: "CZE" },
    ],
    title: "{{loop_value}}",
    group: "apps",
    icon: "mdi-business",
    name: "All Processes For {{loop_value}}",
    commonRole: ["{{city}}", "{{countryRole}}", "admin", "vfs_admin"],
    commonAttributes: {
      batch_id: "{{countryCode}}{{city}}",
      atlas360: true,
      product_prefix: "{{countryCode}}",
      consulate: "{{loop_value}}",
      country: "{{country}}",
    },
    items: [
      {
        title: "Start Batch By UID",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {
            useUid: true,
          },
        },
      },
      {
        title: "Start Batch By PPT",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {},
        },
      },
      {
        title: "Start Batch By PPT Legacy",
        name: "Start Batch for ",
        href: {
          path: "/start-batch-v0",
          query: {},
        },
      },
      {
        title: "Start Batch By Barcode",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {
            useBarcode: true,
          },
        },
      },
      {
        title: "Status Updater",
        name: "Status Update for",
        href: {
          path: "/status-updater",
          query: { exportDetails: "true" },
        },
      },
      {
        title: "Individual",
        name: "Process Passports for",
        href: {
          path: "/process-passports",
          query: {
            no_legacy: true,
            update_atlas: true,
          },
        },
      },
      {
        title: "Bulk",
        name: "Bulk Process Passports for",
        href: {
          path: "/process-bulk-passports",
          query: {
            no_legacy: true,
            update_atlas: true,
            ignore_atlas_status: true,
          },
        },
      },
      {
        title: "Schedule",
        name: "Schedule",
        href: {
          path: "/scheduling-management",
          query: {},
        },
      },
      {
        title: "NO API Batch Return",
        name: "Create a Batch file for",
        href: {
          path: "/create-batch",
          query: {
            product: false,
            no_legacy: true,
            update_atlas: false,
          },
        },
      },
      {
        title: "NO API Batch 221G",
        name: "Create a Batch file for",
        href: {
          path: "/create-batch",
          query: {
            product: false,
            is221G: true,
          },
        },
      },
    ],
  },

  // China-specific group
  {
    loop_for: [
      "Beijing",
      "Shanghai",
      "Wuhan",
      "Guangzhou",
      "Shenyang",
      "Kunming",
      "Chongqing",
      "Chengdu",
      "Jinan",
      "Hangzhou",
      "Nanjing",
      "Fuzhou",
      "Changsha",
      "Xian",
      "Shenzhen",
    ],
    title: "{{loop_value}}",
    group: "apps",
    icon: "mdi-business",
    name: "All Processes For {{loop_value}}",
    commonRole: ["china", "admin", "vfs_admin"],
    commonAttributes: {
      batch_id: "CHN{{loop_value}}",
      atlas360: true,
      product_prefix: "CHN",
      consulate: "{{loop_value}}",
      country: "China",
      no_legacy: true,
    },
    items: [
      {
        title: "Start Batch",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {
            useUid: true,
          },
        },
      },
      {
        title: "Start Batch Legacy",
        name: "Start Batch for ",
        href: {
          path: "/start-batch-v0",
          query: {
            useUid: true,
          },
        },
      },
      {
        title: "IV Batch",
        name: "IV Batch for ",
        href: {
          path: "/start-batch",
          query: {},
        },
      },
      {
        title: "Individual",
        name: "Process Passports for",
        href: {
          path: "/process-passports",
          query: {
            skip_unpaid: true,
            email_unpaid: false,
            update_atlas: true,
            ignore_atlas_status: true,
          },
        },
      },
      {
        title: "Status Updater",
        name: "Status Update for",
        href: {
          path: "/status-updater",
          query: { exportDetails: "true" },
        },
      },
      {
        title: "Schedule",
        name: "Schedule",
        href: {
          path: "/scheduling-management",
          query: {},
        },
      },
      {
        title: "Bulk",
        name: "Bulk Process Passports for",
        href: {
          path: "/process-bulk-passports",
          query: {
            no_legacy: true,
            update_atlas: true,
            ignore_atlas_status: true,
          },
        },
      },
    ],
  },

  //Added By Prakhar
  {
    loop_for: [
      {
        country: "germany",
        city: "Frankfurt",
        countryCode: "GER",
        isAcs: true,
      },
    ],
    title: "{{loop_value}}",
    group: "apps",
    icon: "mdi-business",
    name: "All Processes For {{loop_value}}",
    commonRole: ["{{city}}", "{{countryRole}}", "admin", "vfs_admin"],
    commonAttributes: {
      batch_id: "DEUFrankfurt",
      atlas360: true,
      product_prefix: "{{countryCode}}",
      consulate: "{{loop_value}}",
      country: "{{country}}",
      ignore_atlas_status: true,
    },
    items: [
      {
        title: "Start Batch",
        name: "Start Batch for ",
        href: {
          path: "/start-batch",
          query: {
            country: "Germany",
            loadFromS3: false,
          },
        },
      },
      {
        title: "Individual",
        name: "Process Passports for",
        href: {
          path: "/process-passports",
          query: {
            update_atlas: true,
            ignore_atlas_status: true,
            printNow: "both",
            country: "germany",
            paidAfter: threeYearsAgo.toISOString(),
            batch_id: "DEUFrankfurt",
          },
        },
      },
      {
        title: "Bulk",
        name: "Bulk Process Passports for",
        href: {
          path: "/process-bulk-passports",
           query: {
            update_atlas: true,
            ignore_atlas_status: true,
            paidAfter: threeYearsAgo.toISOString(),
          },
        },
      },
      {
        title: "Sorting",
        name: "Sorting for",
        href: {
          path: "/process-and-sort",
           query: {
            no_legacy: false,
            update_atlas: true,
            ignore_atlas_status: true,
            skip_unpaid: false,
            email_unpaid: false,
            auto: false,
            //  use_courier: "ups",
            printNow: "free",
            createNow: "free",
            paidAfter: threeYearsAgo.toISOString(),
          },
        },
      },
    ],
  },
];

const Menu = [...appsMenu, ...consulatesMenu, ...countriesMenu];

export default Menu;
