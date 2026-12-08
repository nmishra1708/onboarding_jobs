import type { OnboardingCase } from "./contracts.js";

export const syntheticCases: OnboardingCase[] = [
  {
    externalRef: "SYN-001",
    customerType: "INDIVIDUAL",
    autonomyMode: "HUMAN_REVIEW_ON_EXCEPTION",
    customerProfile: { name: "John Smith", dateOfBirth: "1985-04-12", customerId: "SYN-I-001" },
    identityDetails: { fullName: "John Smith", dateOfBirth: "1985-04-12", identityNumber: "SYN-ID-001" },
    addressDetails: { street: "10 Sample Street", city: "Sample City", country: "GB" },
    employmentDetails: { employer: "Example Employer", status: "EMPLOYED" },
    companyDetails: {},
    supportingDocuments: [
      { id: "d1", category: "IDENTITY_PROOF", name: "Synthetic Passport", status: "VALID", expiryDate: "2030-01-01" },
      { id: "d2", category: "ADDRESS_PROOF", name: "Synthetic Utility Bill", status: "VALID", expiryDate: "2027-06-01" },
      { id: "d3", category: "EMPLOYMENT_PROOF", name: "Synthetic Employment Letter", status: "VALID", expiryDate: null }
    ],
    riskIndicators: []
  },
  {
    externalRef: "SYN-002",
    customerType: "INDIVIDUAL",
    autonomyMode: "HUMAN_APPROVAL_REQUIRED",
    customerProfile: { name: "Maria Garcia", dateOfBirth: "1990-08-22", customerId: "SYN-I-002" },
    identityDetails: { fullName: "Maria Garcia", dateOfBirth: "1990-08-22", identityNumber: "SYN-ID-002" },
    addressDetails: { street: "44 Demo Road", city: "Exampleton", country: "ES" },
    employmentDetails: { employer: "Demo Company", status: "EMPLOYED" },
    companyDetails: {},
    supportingDocuments: [
      { id: "d4", category: "IDENTITY_PROOF", name: "Synthetic Identity Card", status: "VALID", expiryDate: "2029-01-01" }
    ],
    riskIndicators: [{ type: "ADDRESS_PROOF_MISSING", severity: "MEDIUM", description: "Required address evidence was not supplied" }]
  },
  {
    externalRef: "SYN-003",
    customerType: "CORPORATE",
    autonomyMode: "HUMAN_APPROVAL_REQUIRED",
    customerProfile: { name: "North Example Holdings", customerId: "SYN-C-003" },
    identityDetails: { fullName: "North Example Holdings", identityNumber: "SYN-REG-003" },
    addressDetails: { street: "100 Corporate Avenue", city: "Testville", country: "US" },
    employmentDetails: {},
    companyDetails: { registrationNumber: "SYN-REG-003", registrationCountry: "US" },
    supportingDocuments: [
      { id: "d5", category: "BUSINESS_REGISTRATION", name: "Synthetic Registration", status: "VALID", expiryDate: null },
      { id: "d6", category: "DIRECTOR_IDENTITY", name: "Synthetic Director ID", status: "VALID", expiryDate: "2031-01-01" },
      { id: "d7", category: "OWNERSHIP_DECLARATION", name: "Synthetic Ownership Declaration", status: "VALID", expiryDate: null }
    ],
    riskIndicators: [{ type: "SCREENING_MATCH", severity: "HIGH", description: "Synthetic screening match requires review" }]
  },
  {
    externalRef: "SYN-004",
    customerType: "INDIVIDUAL",
    autonomyMode: "HUMAN_REVIEW_ON_EXCEPTION",
    customerProfile: { name: "Jon Smith", dateOfBirth: "1985-04-12", customerId: "SYN-I-004" },
    identityDetails: { fullName: "John Smith", dateOfBirth: "1985-04-12", identityNumber: "SYN-ID-004" },
    addressDetails: { street: "10 Sample Street", city: "Sample City", country: "GB" },
    employmentDetails: { employer: "Example Employer", status: "EMPLOYED" },
    companyDetails: {},
    supportingDocuments: [
      { id: "d8", category: "IDENTITY_PROOF", name: "Synthetic Passport", status: "VALID", expiryDate: "2030-01-01" },
      { id: "d9", category: "ADDRESS_PROOF", name: "Synthetic Utility Bill", status: "VALID", expiryDate: "2027-06-01" },
      { id: "d10", category: "EMPLOYMENT_PROOF", name: "Synthetic Employment Letter", status: "VALID", expiryDate: null }
    ],
    riskIndicators: [{ type: "NAME_VARIATION", severity: "MEDIUM", description: "Minor synthetic name variation requires identity confirmation" }]
  },
  {
    externalRef: "SYN-005",
    customerType: "INDIVIDUAL",
    autonomyMode: "HUMAN_APPROVAL_REQUIRED",
    customerProfile: { name: "Aisha Patel", dateOfBirth: "1988-11-03", customerId: "SYN-I-005" },
    identityDetails: { fullName: "Aisha Patel", dateOfBirth: "1988-11-03", identityNumber: "SYN-ID-005" },
    addressDetails: { street: "8 Test Lane", city: "Demo Town", country: "IN" },
    employmentDetails: { employer: "Inactive Employer", status: "UNVERIFIED" },
    companyDetails: {},
    supportingDocuments: [
      { id: "d11", category: "IDENTITY_PROOF", name: "Synthetic Identity Card", status: "EXPIRED", expiryDate: "2024-01-01" },
      { id: "d12", category: "ADDRESS_PROOF", name: "Synthetic Address Letter", status: "VALID", expiryDate: null }
    ],
    riskIndicators: [{ type: "EMPLOYMENT_INFORMATION", severity: "HIGH", description: "Synthetic employment status is unverified" }]
  },
  {
    externalRef: "SYN-006",
    customerType: "CORPORATE",
    autonomyMode: "HUMAN_REVIEW_ON_EXCEPTION",
    customerProfile: { name: "Testfield Services Ltd", customerId: "SYN-C-006" },
    identityDetails: { fullName: "Testfield Services Ltd", identityNumber: "SYN-REG-006" },
    addressDetails: { street: "25 Registry Road", city: "Example City", country: "AU" },
    employmentDetails: {},
    companyDetails: { registrationNumber: "SYN-REG-006", registrationCountry: "AU" },
    supportingDocuments: [
      { id: "d13", category: "BUSINESS_REGISTRATION", name: "Synthetic Registration", status: "VALID", expiryDate: null },
      { id: "d14", category: "DIRECTOR_IDENTITY", name: "Synthetic Director ID", status: "VALID", expiryDate: "2032-01-01" },
      { id: "d15", category: "OWNERSHIP_DECLARATION", name: "Synthetic Ownership Declaration", status: "VALID", expiryDate: null },
      { id: "d16", category: "TAX_REGISTRATION", name: "Synthetic Tax Certificate", status: "VALID", expiryDate: null }
    ],
    riskIndicators: []
  }
];
