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
  }
];
