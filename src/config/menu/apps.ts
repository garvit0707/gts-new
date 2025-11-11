export interface MenuItem {
  title?: string
  header?: string
  divider?: boolean
  group?: string
  icon?: string
  name?: string
  href?: string | { path: string; query?: Record<string, any> }
  role?: string | string[]
  commonRole?: string[]
  target?: string
  disabled?: boolean
  action?: string
  actionClass?: string
  subAction?: string
  items?: MenuItem[]
  loop_for?: any[]
  commonAttributes?: Record<string, any>
}

export const appsMenu: MenuItem[] = [
  { header: "Apps" },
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
    commonRole: ["admin"],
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
        role: ["admin", "vfs_admin"],
      },
      {
        title: "Email Template Audit",
        name: "Email Templates Audit",
        href: "/email-template-audit",
        role: ["admin"],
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
    ],
  },
  {
    title: "Fee Transfer",
    group: "apps",
    icon: "mdi-cash-multiple",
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
    icon: "mdi-truck-delivery",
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
        href: "/email_undelivered",
        role: ["admin"],
      },
      {
        title: "Email Applicants",
        group: "apps",
        icon: "mdi-send",
        name: "EmailApplicants",
        href: "/email_applicants",
        role: ["admin", "switzerland", "australia", "romania", "vfs_admin"],
      },
      {
        title: "Email Applicants 2.0",
        group: "apps",
        icon: "mdi-email-fast",
        name: "EmailApplicants",
        href: "/email_applicants_20",
        role: ["admin", "australia", "vfs_admin"],
      },
    ],
  },
  {
    title: "Finance",
    group: "apps",
    icon: "mdi-bank",
    name: "Finance",
    items: [
      {
        title: "Billing",
        name: "Billing",
        href: "/billing",
        role: ["admin", "billing"],
      },
      {
        title: "Billing Trends",
        name: "Billing Trends",
        href: "/trends",
        role: ["admin", "billing"],
      },
      {
        title: "Batch Billing",
        name: "Batch Billing",
        href: "/batch_billing",
        role: ["mongolia", "china", "admin", "billing"],
      },
      {
        title: "Invoices",
        name: "Invoices",
        href: "/invoices",
        role: ["admin", "billing", "vfs_admin"],
      },
      {
        title: "Print Labels",
        name: "Print Labels",
        href: "/print-labels",
      },
    ],
  },
]