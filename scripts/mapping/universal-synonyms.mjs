// Synonyms and match hints for mapping UI fields to actual PDF field names
// Matching is case-insensitive and uses normalized strings (letters+digits only)

export const pdfFormByFile = {
  'KYC Client Questionnaire - Feb 2022.pdf': 'kyc',
  'FATCA_CRS_individual_self_cert_final_Dec_15.pdf': 'fatca',
  'Netz_Private_Credit_Fund_-_Main_Subscription_Documents_-_FINAL Compacted.pdf': 'subscription',
  'Source_of_Funds_and_Wealth_Form.pdf': 'sourceOfWealth',
  'Subscription Pack Individuals.pdf': 'subscriptionIndividuals',
  'Subscription Pack Companies.pdf': 'subscriptionCompanies',
}

export const uiToSynonyms = {
  fullName: {
    kyc: [
      'full name as it appears on passport',
      'full name',
      'full legal name',
      'name of individual/entity',
      'name of ultimate beneficial owner ubo',
      'name'
    ],
    fatca: ['account holder name'],
    sourceOfWealth: ['name of individual', 'name of entity', 'name of individual/entity', 'name'],
    subscription: ['investor name', 'name', 'namerow1', 'namerow2', 'name of signatoryrow1', 'name of signatoryrow2'],
    subscriptionIndividuals: ['investor name', 'account holder name', 'name'],
    subscriptionCompanies: ['entity name', 'company name', 'name of entity', 'name']
  },
  birthDate: {
    kyc: ['date of birth', 'date of birth (dd/mm/yyyy)'],
    fatca: ['date of birth ddmmyyyy', 'date ddmmyyyy', 'date of birth (dd/mm/yyyy)']
  },
  address: {
    kyc: ['residential address', 'current residential address', 'mailing address if different'],
    fatca: ['number street', 'permanent residence address'],
    subscriptionIndividuals: ['residential address', 'mailing address'],
    subscriptionCompanies: ['registered office address', 'principal place of business']
  },
  nationality: {
    kyc: ['nationality', 'nationality(ies)', 'nationalityies']
  },
  countryOfBirth: {
    kyc: ['place of birth', 'country of birth'],
    fatca: ['place and country of birth']
  },
  occupation: {
    kyc: ['occupation', 'occupation / legal form']
  },
  email: {
    kyc: ['email'],
    subscription: ['email'],
    subscriptionIndividuals: ['email'],
    subscriptionCompanies: ['email']
  },
  phone: {
    kyc: ['phone number', 'phone numbers', 'contact details'],
    subscriptionIndividuals: ['telephone', 'phone'],
    subscriptionCompanies: ['telephone', 'phone']
  },
  sourceOfFunds: {
    kyc: ['source of funds', 'source of funds refer to guidance set out on the first page'],
    sourceOfWealth: ['source of funds']
  },
  sourceOfWealth: {
    kyc: ['source of wealth', 'source of wealth may be required where simplified due'],
    sourceOfWealth: ['source of wealth']
  },
  employerName: {
    sourceOfWealth: ['employer', 'employer name', 'name of transferring bank or asset custodian']
  },
  isPEP: {
    kyc: ['pep status', 'pep', 'politically exposed', 'if yes please provide name of pep andor rca and']
  },
  isUsCitizen: {
    fatca: ['us citizen', 'us person']
  },
  ustin: {
    fatca: ['u.s. tin', 'us tin', 'ustin']
  },
  shareClass: {
    subscription: ['class', 'a2', 'b2'],
    subscriptionIndividuals: ['class', 'a2', 'b2'],
    subscriptionCompanies: ['class', 'a2', 'b2']
  },
  subscriptionAmount: {
    subscription: ['subscription amount', 'amount in us dollars2usd 100000  usd 10000_2', 'amount in us dollars2usd 100000  usd 10000_4'],
    subscriptionIndividuals: ['subscription amount', 'amount in us dollars'],
    subscriptionCompanies: ['subscription amount', 'amount in us dollars']
  }
}

export function normalize(s){
  return String(s || '')
    .toLowerCase()
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[^a-z0-9]/g, '')
}
