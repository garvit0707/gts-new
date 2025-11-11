import type { MenuItem } from './apps'

const threeYearsAgo = new Date()
threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3)

const oneYearAgo = new Date()
oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

export const countriesMenu: MenuItem[] = [
  {
    loop_for: [
      { country: "Poland", city: "Warsaw", countryCode: "POL" },
      { country: "Poland", city: "Krakow", countryCode: "POL" },
      { country: "Serbia", city: "Belgrade", countryCode: "SRB" },
    ],
    title: "{{loop_value}}",
    group: "apps",
    icon: "mdi-office-building",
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
          path: "/process_and_sort",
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
    icon: "mdi-office-building",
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
    icon: "mdi-office-building",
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
]