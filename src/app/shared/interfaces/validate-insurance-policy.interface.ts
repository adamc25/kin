import { InsurancePolicy } from './insurance-policy.interface';

export interface ValidatedInsurancePolicy extends InsurancePolicy {
  result: string;
  isValid: boolean;
}