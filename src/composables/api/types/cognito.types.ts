// Cognito Data Types
export interface CognitoCallParams {
  [key: string]: any
}

export interface CognitoResponse {
  data: any
}

// Cognito API methods signature types
export interface CognitoApiMethods {
  doCognitoCall: (path?: string, params?: CognitoCallParams | null) => Promise<any>
}