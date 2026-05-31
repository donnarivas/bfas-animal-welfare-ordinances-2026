/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StateData {
  name: string;
  key: "CA" | "OR" | "WA";
  population: number;
  estimatedPets: number;
  spayedNeuteredPct: number;
  spayedNeuteredPets: number;
  unalteredPets: number;
  defaultRule: string;
  fallbackCode: string;
  lawDetails: string;
  countiesMandateDistribution: {
    active: number;       // Must spay/neuter before return
    conditional: number;  // Spay/neuter on repeat offenses or specific circumstances
    dangerousOnly: number;// Only dangerous dogs require spay/neuter
    standard: number;     // Standard return intact upon costs
  };
}

export interface CountyData {
  name: string;
  state: "CA" | "OR" | "WA";
  rtoMandateType: "Active" | "Conditional" | "Dangerous Only" | "Standard";
  triggerThreshold: string;
  mandateExemptions: string[];
  codeSection: string;
  description: string;
  explanation: string;
  linkName: string;
  licensingFeeIntact: number | string;
  licensingFeeAltered: number | string;
  lookbackPeriod: string;
  repeatPenalty: string;
  highlightSterilisationFocus: boolean; // Mandates that require sterilization before returning to owner (Requirement 8)
  population: number;
  estimatedPets: number;
  spayedNeuteredPct: number;
}

export interface ShelterReport {
  id: string;
  countyName: string;
  state: "CA" | "OR" | "WA";
  month: string;
  intakes: number;
  adoptions: number;
  returnToOwner: number;
  sterilizedInShelter: number;
  euthanasia: number;
}
