import { vi } from 'vitest'
import * as mockData from './mockData'

// Mock API client
export const createMockApi = () => ({
  cognito: {
    doCognitoCall: vi.fn((endpoint: string, params?: any) => {
      switch (endpoint) {
        case 'list-users':
          return Promise.resolve({ Users: mockData.mockUsers })
        case 'list-groups':
          return Promise.resolve({ Groups: mockData.mockGroups })
        case 'list-user-groups':
          return Promise.resolve({ 
            Groups: mockData.mockGroups.filter(g => 
              mockData.mockUsers.find(u => u.Username === params?.username)?.groups.includes(g.GroupName)
            )
          })
        case '/add-user-to-group':
        case '/remove-user-from-group':
        case '/reset-user-password':
        case '/create-user':
        case '/create-group':
          return Promise.resolve({ success: true })
        default:
          return Promise.reject(new Error('Unknown endpoint'))
      }
    })
  },
  
  configuration: {
    doLoadConfiguration: vi.fn((type: string) => {
      if (type === 'countries') {
        return Promise.resolve({
          data: [{
            configuration: mockData.mockCountryConfig
          }]
        })
      }
      return Promise.resolve({ data: [] })
    }),
    doUpdateCountryConfiguration: vi.fn(() => Promise.resolve({ success: true }))
  },
  
  billing: {
    getBilling: vi.fn(() => Promise.resolve({ 
      data: mockData.mockBillingData,
      cached: false 
    })),
    doMyBillingRoles: vi.fn(() => Promise.resolve({ 
      roles: ['admin'] 
    }))
  },
  
  scheduling: {
    doMonthlyAdminView: vi.fn(() => Promise.resolve(mockData.mockSchedulingData)),
    doOpenDay: vi.fn(() => Promise.resolve({ message: 'Day opened successfully' })),
    doAppointmentsForDay: vi.fn(() => Promise.resolve({ data: [] })),
    doBlockDay: vi.fn(() => Promise.resolve({ message: 'Day blocked' })),
    doUnblockDay: vi.fn(() => Promise.resolve({ message: 'Day unblocked' })),
    doDeleteSlots: vi.fn(() => Promise.resolve({ message: 'Slots deleted' })),
    doDeleteSlotAtTime: vi.fn(() => Promise.resolve({ message: 'Slot deleted' }))
  },
  
  hal: {
    getCityData: vi.fn(() => Promise.resolve({ data: mockData.mockHalData })),
    getMetrics: vi.fn(() => Promise.resolve({ 
      data: [
        { date: '2024-01-15', city: 'NYC', sum: 25 },
        { date: '2024-01-16', city: 'NYC', sum: 30 }
      ]
    }))
  },
  
  config: {
    getCities: vi.fn(() => Promise.resolve({ data: ['NYC', 'LAX', 'CHI'] })),
    getCountries: vi.fn(() => Promise.resolve({ data: ['USA', 'Canada', 'UK'] })),
    updateCountry: vi.fn(() => Promise.resolve({ success: true }))
  },
  
  emailTemplates: {
    getTemplates: vi.fn(() => Promise.resolve({ data: mockData.mockEmailTemplates })),
    createTemplate: vi.fn(() => Promise.resolve({ success: true, id: 'TMPL003' })),
    updateTemplate: vi.fn(() => Promise.resolve({ success: true })),
    deleteTemplate: vi.fn(() => Promise.resolve({ success: true }))
  },
  
  applications: {
    searchApplications: vi.fn(() => Promise.resolve({ data: mockData.mockApplications })),
    updateApplication: vi.fn(() => Promise.resolve({ success: true }))
  },
  
  awbs: {
    searchAWBs: vi.fn(() => Promise.resolve({ data: mockData.mockAWBs })),
    createAWB: vi.fn(() => Promise.resolve({ success: true, awb: 'AWB003' })),
    updateAWB: vi.fn(() => Promise.resolve({ success: true }))
  },
  
  atlas: {
    doLoadUnbatched: vi.fn(() => Promise.resolve({ data: [] })),
    doRemoveFromBatch: vi.fn(() => Promise.resolve({ success: true })),
    doProcessBatch: vi.fn(() => Promise.resolve({ 
      success: true, 
      data: mockData.mockBatchData 
    })),
    doSearchInAtlas: vi.fn(() => Promise.resolve({ data: [] })),
    doGenerateDocumentTracker: vi.fn(() => Promise.resolve({ success: true }))
  },
  
  invoicing: {
    doFindLabel: vi.fn(() => Promise.resolve({ data: [] }))
  }
})

// Helper to setup API mock in tests
export const setupApiMock = () => {
  const mockApi = createMockApi()
  
  // Mock useApi composable
  vi.mock('~/composables/useApi', () => ({
    useApi: () => ({
      $api: mockApi,
      $isAdmin: vi.fn(() => true)
    })
  }))
  
  return mockApi
}