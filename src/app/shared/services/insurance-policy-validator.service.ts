import { Observable } from 'rxjs';

export abstract class InsurancePolicyValidatorService<T, U> {

  abstract getAdditionalFields(): string[];

  abstract getValidatedPolicies(policies: T[]): U[];

  abstract getValidatedPoliciesAsTuple(validatedPolicies: U[]): string[][];

  abstract isValidPolicy(policy: T): boolean;

}