// Mock data for testing

export const mockUsers = [
  {
    Username: 'john.doe',
    Email: 'john.doe@example.com',
    UserStatus: 'CONFIRMED',
    groups: ['admin', 'user'],
    Attributes: [
      { Name: 'email', Value: 'john.doe@example.com' }
    ]
  },
  {
    Username: 'jane.smith',
    Email: 'jane.smith@example.com',
    UserStatus: 'CONFIRMED',
    groups: ['user'],
    Attributes: [
      { Name: 'email', Value: 'jane.smith@example.com' }
    ]
  }
]

export const mockGroups = [
  { GroupName: 'admin', Description: 'Administrator group' },
  { GroupName: 'user', Description: 'Regular user group' },
  { GroupName: 'manager', Description: 'Manager group' }
]

export const mockCountryConfig = {
  usa: ['P1', 'P2', 'P3'],
  canada: ['P1', 'P4'],
  uk: ['P2', 'P5', 'P6']
}

export const mockBillingData = {
  Items: [
    {
      rkey: '2024-01-15',
      by_product: {
        'P1': {
          'AWB001': {
            paidAt: '2024-01-15T10:00:00Z',
            uid: 'UID001',
            credit: true,
            isRedirect: false,
            consulate: 'NYC',
            surchargeAmount: 25
          }
        }
      }
    }
  ]
}

export const mockSchedulingData = {
  slots: [
    {
      date: '2024-01-20',
      time: '10:00',
      endTime: '10:30',
      capacityMax: 25,
      capacityUsed: 10
    },
    {
      date: '2024-01-20',
      time: '10:30',
      endTime: '11:00',
      capacityMax: 25,
      capacityUsed: 15
    }
  ],
  dayAggregation: {
    '2024-01-20': { used: 25, totalCapacity: 50 }
  },
  blockedDays: ['2024-01-21']
}

export const mockHalData = {
  items: [
    {
      uid: 'HAL001',
      key: 'KEY001',
      pickupCode: 'PC001',
      cityIndex: 0,
      dayIndex: 1,
      profile: {
        profileImage: 'https://example.com/image1.jpg'
      }
    },
    {
      uid: 'HAL002',
      key: 'KEY002',
      pickupCode: 'PC002',
      cityIndex: 0,
      dayIndex: 2,
      profile: {
        profileImage: 'https://example.com/image2.jpg'
      }
    }
  ],
  reservations: [],
  appointments: [],
  totalWaiting: 2,
  anyReserved: false,
  isCountryDefined: true,
  isAppointmentRequired: false
}

export const mockEmailTemplates = [
  {
    id: 'TMPL001',
    name: 'Welcome Email',
    subject: 'Welcome to GTS',
    body: '<h1>Welcome!</h1><p>Thank you for joining.</p>',
    type: 'welcome',
    active: true
  },
  {
    id: 'TMPL002',
    name: 'Appointment Reminder',
    subject: 'Your Appointment Reminder',
    body: '<p>Your appointment is tomorrow at {{time}}</p>',
    type: 'reminder',
    active: true
  }
]

export const mockApplications = [
  {
    uid: 'APP001',
    status: 'pending',
    applicantName: 'John Doe',
    passportNumber: 'P123456',
    createdAt: '2024-01-15T10:00:00Z',
    country: 'USA'
  },
  {
    uid: 'APP002',
    status: 'approved',
    applicantName: 'Jane Smith',
    passportNumber: 'P789012',
    createdAt: '2024-01-14T14:00:00Z',
    country: 'Canada'
  }
]

export const mockEmailLogs = [
  {
    email: 'test@example.com',
    type: 'appointment',
    template: 'appointment_reminder_v2',
    success: true,
    updatedAt: '2024-01-15T10:30:00Z',
    error: null
  },
  {
    email: 'test@example.com',
    type: 'notification',
    template: 'status_update_v1',
    success: false,
    updatedAt: '2024-01-15T09:15:00Z',
    error: 'SMTP connection timeout after 30 seconds. Unable to reach mail server smtp.example.com:587'
  },
  {
    email: 'test@example.com',
    type: 'confirmation',
    template: 'booking_confirmed_v3',
    success: true,
    updatedAt: '2024-01-14T16:45:00Z',
    error: null
  },
  {
    email: 'test@example.com',
    type: 'reminder',
    template: 'payment_reminder_v1',
    success: true,
    updatedAt: '2024-01-14T14:20:00Z',
    error: null
  },
  {
    email: 'test@example.com',
    type: 'alert',
    template: 'security_alert_v2',
    success: false,
    updatedAt: '2024-01-14T11:00:00Z',
    error: 'Invalid recipient email format. Email validation failed for domain.'
  }
]

export const mockAWBs = [
  {
    awb: 'AWB001',
    status: 'in-transit',
    origin: 'NYC',
    destination: 'LAX',
    createdAt: '2024-01-15T10:00:00Z',
    items: ['DOC001', 'DOC002']
  },
  {
    awb: 'AWB002',
    status: 'delivered',
    origin: 'LAX',
    destination: 'CHI',
    createdAt: '2024-01-14T08:00:00Z',
    items: ['DOC003']
  }
]

export const mockBatchData = {
  batchId: 'BATCH001',
  status: 'processing',
  items: [
    { id: 'ITEM001', status: 'processed' },
    { id: 'ITEM002', status: 'pending' },
    { id: 'ITEM003', status: 'error', error: 'Invalid format' }
  ],
  createdAt: '2024-01-15T10:00:00Z',
  totalItems: 3,
  processedItems: 1,
  errorItems: 1
}