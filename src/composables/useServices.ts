// Base service class for all API services
export abstract class BaseService {
  protected apiClient: any
  
  constructor(apiClient: any) {
    this.apiClient = apiClient
    if (!this.apiClient) {
      throw new Error(`API Client not available for ${this.constructor.name}`)
    }
  }
}

// Re-export for convenience
export { BaseService as default }