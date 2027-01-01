import { expect } from 'chai';
import 'mocha';
import { FieldErrors, TsoaRoute, ValidationService } from '@tsoa/runtime';

const keyValidators = {
  pattern: { value: '^[a-z0-9.-]+$', errorMsg: 'Should be a valid site domain.' },
};

describe('Record key validators runtime validation', () => {
  const config = { noImplicitAdditionalProperties: 'ignore' as const, bodyCoercion: true };

  it('rejects an invalid key on a nested object literal', () => {
    const value = new ValidationService({}, config);
    const property: TsoaRoute.PropertySchema = {
      dataType: 'nestedObjectLiteral',
      nestedProperties: {},
      additionalProperties: { dataType: 'string' },
      keyValidators,
      required: true,
    };
    const errors: FieldErrors = {};
    value.ValidateParam(property, { 'https://some.domain.com': 'x' }, 'record', errors, true);

    expect(Object.keys(errors)).to.deep.equal(['record.https://some.domain.com']);
    expect(errors['record.https://some.domain.com'].message).to.equal('Should be a valid site domain.');
  });

  it('combines key and value validation errors for the same property', () => {
    const value = new ValidationService({}, config);
    const property: TsoaRoute.PropertySchema = {
      dataType: 'nestedObjectLiteral',
      nestedProperties: {},
      additionalProperties: {
        dataType: 'string',
        validators: { minLength: { value: 3, errorMsg: 'Value is too short' } },
      },
      keyValidators,
      required: true,
    };
    const errors: FieldErrors = {};
    value.ValidateParam(property, { 'https://some.domain.com': 'x' }, 'record', errors, true);

    expect(Object.keys(errors)).to.deep.equal(['record.https://some.domain.com']);
    expect(errors['record.https://some.domain.com'].message).to.equal('Value is too short; Should be a valid site domain.');
    expect(errors['record.https://some.domain.com'].value).to.equal('x');
  });

  it('combines key and value validation errors on a refObject model', () => {
    const models: TsoaRoute.Models = {
      DomainRecord: {
        dataType: 'refObject',
        properties: {},
        additionalProperties: { dataType: 'string' },
        keyValidators,
      },
    };
    const value = new ValidationService(models, config);
    const errors: FieldErrors = {};
    value.ValidateParam({ ref: 'DomainRecord', required: true }, { 'https://some.domain.com': 123 }, 'record', errors, true);

    expect(Object.keys(errors)).to.deep.equal(['record.https://some.domain.com']);
    expect(errors['record.https://some.domain.com'].message).to.equal(
      'No matching model found in additionalProperties to validate https://some.domain.com; Should be a valid site domain.',
    );
  });

  it('accepts a valid key on a nested object literal', () => {
    const value = new ValidationService({}, config);
    const property: TsoaRoute.PropertySchema = {
      dataType: 'nestedObjectLiteral',
      nestedProperties: {},
      additionalProperties: { dataType: 'string' },
      keyValidators,
      required: true,
    };
    const errors: FieldErrors = {};
    const result = value.ValidateParam(property, { 'some.domain.com': 'x' }, 'record', errors, true);

    expect(errors).to.deep.equal({});
    expect(result).to.deep.equal({ 'some.domain.com': 'x' });
  });

  it('rejects an invalid key on a refObject model', () => {
    const models: TsoaRoute.Models = {
      DomainRecord: {
        dataType: 'refObject',
        properties: {},
        additionalProperties: { dataType: 'string' },
        keyValidators,
      },
    };
    const value = new ValidationService(models, config);
    const errors: FieldErrors = {};
    value.ValidateParam({ ref: 'DomainRecord', required: true }, { 'https://some.domain.com': 'x' }, 'record', errors, true);

    expect(Object.keys(errors)).to.deep.equal(['record.https://some.domain.com']);
    expect(errors['record.https://some.domain.com'].message).to.equal('Should be a valid site domain.');
  });

  it('accepts a valid key on a refObject model', () => {
    const models: TsoaRoute.Models = {
      DomainRecord: {
        dataType: 'refObject',
        properties: {},
        additionalProperties: { dataType: 'string' },
        keyValidators,
      },
    };
    const value = new ValidationService(models, config);
    const errors: FieldErrors = {};
    const result = value.ValidateParam({ ref: 'DomainRecord', required: true }, { 'some.domain.com': 'x' }, 'record', errors, true);

    expect(errors).to.deep.equal({});
    expect(result).to.deep.equal({ 'some.domain.com': 'x' });
  });
});
