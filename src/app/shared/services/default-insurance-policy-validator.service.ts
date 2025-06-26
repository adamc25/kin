import { Injectable } from '@angular/core';
import { InsurancePolicy, ValidatedInsurancePolicy } from '../interfaces/';
import { InsurancePolicyValidatorService } from './insurance-policy-validator.service';
import { isNullOrUndefined } from '../standalone';

@Injectable()
export class DefaultInsurancePolicyValidator<T extends InsurancePolicy, U extends T & ValidatedInsurancePolicy> implements InsurancePolicyValidatorService<T, U> {

  public getAdditionalFields(): string[] {
    return ['Result'];
  }

  public getValidatedPolicies(policies: T[]): U[] {
    return policies.map((policy: T) => {
      if (this.isValidPolicy(policy)) {
        return {...policy, result: 'valid', isValid: true} as U;
      }
      return {...policy, result: 'error', isValid: false} as U;
    });
  }

  // This is purely used in the view as an iterable data structure to ensure that fields are in the same order as the headers. This is the definition of a tuple.
  public getValidatedPoliciesAsTuple(validatedPolicies: U[]): string[][] {
    return validatedPolicies.map((policy: U) =>  {
      return [policy.id.toString(), policy.policyNumber.toString(), policy.result];
    });
  }

  public isValidPolicy(policy: T): boolean {
    if (isNullOrUndefined(policy)) {
      return false;
    }
    if (policy.id === 0) {
      return false;
    }
    const digits = policy.policyNumber.toString();
    if (digits.length != 9) {
      return false;
    }
    const checksum: number = digits
      .split('')
      .reduce((accumulator: number, digit: string, index: number) => {
        const calculatedSum = (9 - index) * (+digit);
        return accumulator + calculatedSum;
      }, 0);
    return checksum % 11 === 0;
  }

}
