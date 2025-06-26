import { DefaultInsurancePolicyValidator } from './default-insurance-policy-validator.service';
import { InsurancePolicy, ValidatedInsurancePolicy } from '../interfaces';

describe('DefaultInsurancePolicyValidator', () => {

  let validator: DefaultInsurancePolicyValidator<InsurancePolicy, ValidatedInsurancePolicy>;

  beforeEach(() => {
    validator = new DefaultInsurancePolicyValidator();
  });

  it('should return additional fields as ["Result"]', () => {
    const fields = validator.getAdditionalFields();
    const isValid = fields.length === 1 && fields[0] === 'Result';
    expect(isValid).toEqual(true);
  });

  describe('isValidPolicy', () => {

    it('should return false for null policy', () => {
      const result = validator.isValidPolicy(null as any);
      const isValid = result === false;
      expect(isValid).toEqual(true);
    });

    it('should return false for undefined policy', () => {
      const result = validator.isValidPolicy(undefined as any);
      const isValid = result === false;
      expect(isValid).toEqual(true);
    });

    it('should return false for policy with id = 0', () => {
      const result = validator.isValidPolicy({
        id: 0,
        policyNumber: 123456789
      } as InsurancePolicy);
      const isValid = result === false;
      expect(isValid).toEqual(true);
    });

    it('should return false for policyNumber that is not 9 digits', () => {
      // This test will also potentitally hit the checksum logic if the amount of digit requirement changes
      const result = validator.isValidPolicy({
        id: 1,
        policyNumber: 12345678 // only 8 digits
      } as InsurancePolicy);
      const isValid = result === false;
      expect(isValid).toEqual(true);
    });

    it('should return true for a valid policyNumber (123456789)', () => {
      const result = validator.isValidPolicy({
        id: 1,
        policyNumber: 123456789
      } as InsurancePolicy);
      const isValid = result === true;
      expect(isValid).toEqual(true);
    });

    it('should return false for policyNumber 987654321 (fails checksum)', () => {
      const result = validator.isValidPolicy({
        id: 1,
        policyNumber: 987654321
      } as InsurancePolicy);
      const isValid = result === false;
      expect(isValid).toEqual(true);
    });

    it('should return false for policyNumber 111111111 (fails checksum)', () => {
      const result = validator.isValidPolicy({
        id: 1,
        policyNumber: 111111111
      } as InsurancePolicy);
      const isValid = result === false;
      expect(isValid).toEqual(true);
    });

  });

  describe('getValidatedPolicies', () => {

    it('should return 3 policies with correct isValid and result fields', () => {
      const inputPolicies: InsurancePolicy[] = [
        { id: 1, policyNumber: 123456789 }, // valid
        { id: 0, policyNumber: 123456789 }, // invalid (id 0)
        { id: 2, policyNumber: 111111111 }, // invalid (checksum)
      ];

      const validated = validator.getValidatedPolicies(inputPolicies);

      expect(validated.length).toBe(3);

      expect(validated[0]).toEqual({
        id: 1,
        policyNumber: 123456789,
        result: 'valid',
        isValid: true
      });

      expect(validated[1]).toEqual({
        id: 0,
        policyNumber: 123456789,
        result: 'error',
        isValid: false
      });

      expect(validated[2]).toEqual({
        id: 2,
        policyNumber: 111111111,
        result: 'error',
        isValid: false
      });

    });

  });

  describe('getValidatedPoliciesAsTuple', () => {

    it('should return a tuple array of strings for each validated policy', () => {
      const validatedPolicies: ValidatedInsurancePolicy[] = [
        { id: 1, policyNumber: 123456789, result: 'valid', isValid: true },
        { id: 0, policyNumber: 123456789, result: 'error', isValid: false },
        { id: 2, policyNumber: 111111111, result: 'error', isValid: false }
      ];

      const result = validator.getValidatedPoliciesAsTuple(validatedPolicies);

      expect(result).toEqual([
        ['1', '123456789', 'valid'],
        ['0', '123456789', 'error'],
        ['2', '111111111', 'error']
      ]);
    });

  });

});
