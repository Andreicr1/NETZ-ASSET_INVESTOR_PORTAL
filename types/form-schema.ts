export type InvestorType = 'individual' | 'company'

export interface TaxResidency {
  country: string
  tin: string
}

export interface Signer {
  name: string
  date?: string
  capacity?: string
}

export interface SubscriptionFormData {
  // Common
  fullName?: string
  companyName?: string
  address?: string
  email?: string
  phone?: string
  shareClass?: 'A' | 'B'
  subscriptionAmount?: string | number
  isUsCitizen?: 'yes' | 'no'
  isPEP?: 'yes' | 'no'
  isPep?: 'yes' | 'no'
  cpf?: string
  cnpj?: string
  sourceOfFunds?: string
  sourceOfWealth?: string
  wealthDetails?: string
  employerName?: string
  taxResidencies?: TaxResidency[]
  // Companies-specific
  registeredOffice?: string
}

export interface FillPayload {
  investorType: InvestorType
  formData: SubscriptionFormData
  signers?: Signer[]
  checkboxChoices?: Record<string, Record<string, boolean>>
}
