import { expect } from 'chai';
import 'mocha';
import { TsoaRoute, ValidateError, FieldErrors, ValidationService } from '@tsoa/runtime';
import { TypeAliasModel1, TypeAliasModel2 } from '../../fixtures/testModel';

it('ValidateError should be an instanceof ValidateError', () => {
  const validateError = new ValidateError({}, '');

  expect(validateError instanceof ValidateError).to.be.true;
  expect(validateError instanceof Error).to.be.true;
});

it('should allow additionalProperties (on a union) if noImplicitAdditionalProperties is set to silently-remove-extras', () => {
  // Arrange
  const refName = 'ExampleModel';
  const unionProperty: TsoaRoute.PropertySchema = {
    dataType: 'union',
    subSchemas: [{ ref: 'TypeAliasModel1' }, { ref: 'TypeAliasModel2' }],
    required: true,
  };
  const models: TsoaRoute.Models = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        or: unionProperty,
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
    TypeAliasModel2: {
      dataType: 'refObject',
      properties: {
        value2: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'silently-remove-extras',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const nameOfAdditionalProperty = 'I am the bad key name';
  const dataToValidate: TypeAliasModel1 = {
    value1: 'this is value 1',
  };
  dataToValidate[nameOfAdditionalProperty] = 'something extra';

  // Act
  const name = 'dataToValidate';
  const result = v.validateUnion('or', dataToValidate, errorDictionary, true, unionProperty, name + '.');

  // Assert
  expect(errorDictionary).to.deep.eq({});
  expect(result).to.eql({ value1: 'this is value 1' });
  if (result[nameOfAdditionalProperty]) {
    throw new Error(`dataToValidate.${nameOfAdditionalProperty} should have been removed because "silently-remove-extras" requires that excess properties be stripped.`);
  }
});

it('should throw if the data has additionalProperties (on a union) if noImplicitAdditionalProperties is set to throw-on-extras', () => {
  // Arrange
  const refName = 'ExampleModel';
  const unionPropertySchema: TsoaRoute.PropertySchema = {
    dataType: 'union',
    subSchemas: [{ ref: 'TypeAliasModel1' }, { ref: 'TypeAliasModel2' }],
    required: true,
  };
  const models: TsoaRoute.Models = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        or: unionPropertySchema,
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
    TypeAliasModel2: {
      dataType: 'refObject',
      properties: {
        value2: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'throw-on-extras',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const nameOfAdditionalProperty = 'I am the bad key name' as keyof TypeAliasModel1;
  const dataToValidate: TypeAliasModel1 = {
    value1: 'valueOne',
  };
  dataToValidate[nameOfAdditionalProperty] = 'something extra';

  // Act
  const name = 'dataToValidate';
  v.validateUnion('or', dataToValidate, errorDictionary, true, unionPropertySchema, name + '.');

  // Assert
  const errorKeys = Object.keys(errorDictionary);
  expect(errorKeys).to.have.lengthOf(1);
  const firstAndOnlyErrorKey = errorKeys[0];
  expect(errorDictionary[firstAndOnlyErrorKey].message).to.include(`Could not match the union against any of the items.`);
  expect(errorDictionary[firstAndOnlyErrorKey].message).to.include(nameOfAdditionalProperty);
  expect(errorDictionary[firstAndOnlyErrorKey].message).to.include(`is an excess property and therefore is not allowed`);
  if (!dataToValidate[nameOfAdditionalProperty]) {
    throw new Error(
      `dataToValidate.${nameOfAdditionalProperty} should have been there because .validateModel should NOT have removed it since it took the more severe option of producing an error instead.`,
    );
  }
});

it('should return null (not false) when validating null against a union of `boolean | null` (bodyCoercion enabled)', () => {
  const unionProperty: TsoaRoute.PropertySchema = {
    dataType: 'union',
    subSchemas: [{ dataType: 'boolean' }, { dataType: 'enum', enums: [null] }],
  };
  const v = new ValidationService({}, { noImplicitAdditionalProperties: 'ignore', bodyCoercion: true });
  const errors: FieldErrors = {};

  const result = v.validateUnion('field', null, errors, true, unionProperty, '');

  expect(errors).to.deep.eq({});
  expect(result).to.equal(null);
});

it('should return null when validating null against a union of `null | boolean` (order reversed, regression guard)', () => {
  const unionProperty: TsoaRoute.PropertySchema = {
    dataType: 'union',
    subSchemas: [{ dataType: 'enum', enums: [null] }, { dataType: 'boolean' }],
  };
  const v = new ValidationService({}, { noImplicitAdditionalProperties: 'ignore', bodyCoercion: true });
  const errors: FieldErrors = {};

  const result = v.validateUnion('field', null, errors, true, unionProperty, '');

  expect(errors).to.deep.eq({});
  expect(result).to.equal(null);
});

it('should return true when validating true against a union of `boolean | null`', () => {
  const unionProperty: TsoaRoute.PropertySchema = {
    dataType: 'union',
    subSchemas: [{ dataType: 'boolean' }, { dataType: 'enum', enums: [null] }],
  };
  const v = new ValidationService({}, { noImplicitAdditionalProperties: 'ignore', bodyCoercion: true });
  const errors: FieldErrors = {};

  const result = v.validateUnion('field', true, errors, true, unionProperty, '');

  expect(errors).to.deep.eq({});
  expect(result).to.equal(true);
});

it('should return false when validating false against a union of `boolean | null`', () => {
  const unionProperty: TsoaRoute.PropertySchema = {
    dataType: 'union',
    subSchemas: [{ dataType: 'boolean' }, { dataType: 'enum', enums: [null] }],
  };
  const v = new ValidationService({}, { noImplicitAdditionalProperties: 'ignore', bodyCoercion: true });
  const errors: FieldErrors = {};

  const result = v.validateUnion('field', false, errors, true, unionProperty, '');

  expect(errors).to.deep.eq({});
  expect(result).to.equal(false);
});

it('should throw if the data has additionalProperties (on a intersection) if noImplicitAdditionalProperties is set to throw-on-extras', () => {
  // Arrange
  const refName = 'ExampleModel';
  const subSchemas: TsoaRoute.PropertySchema[] = [{ ref: 'TypeAliasModel1' }, { ref: 'TypeAliasModel2' }];
  const models: TsoaRoute.Models = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        and: {
          dataType: 'intersection',
          subSchemas,
          required: true,
        },
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
    TypeAliasModel2: {
      dataType: 'refObject',
      properties: {
        value2: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'throw-on-extras',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const nameOfAdditionalProperty = 'extraKeyName' as keyof (TypeAliasModel1 & TypeAliasModel2); // pretend this is fine
  const expectedErrorMsg = `Could not match intersection against any of the possible combinations: [["value1","value2"]]`;
  const dataToValidate: TypeAliasModel1 & TypeAliasModel2 = {
    value1: 'this is value 1',
    value2: 'this is value 2',
  };
  dataToValidate[nameOfAdditionalProperty] = 'something extra';

  // Act
  const name = 'dataToValidate';
  v.validateIntersection('and', dataToValidate, errorDictionary, true, subSchemas, name + '.');

  // Assert
  const errorKeys = Object.keys(errorDictionary);
  expect(errorKeys).to.have.lengthOf(1);
  const firstAndOnlyErrorKey = errorKeys[0];
  expect(errorDictionary[firstAndOnlyErrorKey].message).to.eq(expectedErrorMsg);
  if (!dataToValidate[nameOfAdditionalProperty]) {
    throw new Error(
      `dataToValidate.${nameOfAdditionalProperty} should have been there because .validateModel should NOT have removed it since it took the more severe option of producing an error instead.`,
    );
  }
});

it('should throw if the data has additionalProperties (on a nested Object) if noImplicitAdditionalProperties is set to throw-on-extras', () => {
  // Arrange
  const refName = 'ExampleModel';
  const models: TsoaRoute.RefObjectModels = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        objLiteral: {
          dataType: 'nestedObjectLiteral',
          nestedProperties: {
            nested: {
              dataType: 'nestedObjectLiteral',
              nestedProperties: {
                additionals: {
                  dataType: 'nestedObjectLiteral',
                  nestedProperties: {},
                  additionalProperties: {
                    ref: 'TypeAliasModel1',
                  },
                },
                allNestedOptional: {
                  dataType: 'nestedObjectLiteral',
                  nestedProperties: {
                    two: {
                      dataType: 'string',
                    },
                    one: {
                      dataType: 'string',
                    },
                  },
                  required: true,
                },
                optional: {
                  dataType: 'double',
                },
                bool: {
                  dataType: 'boolean',
                  required: true,
                },
              },
            },
            name: { dataType: 'string', required: true },
          },
          required: true,
        },
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'throw-on-extras',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const dataToValidate = {
    name: '',
    // extra
    extra: 123,
    nested: {
      bool: true,
      allNestedOptional: {
        // extra
        removed: '123',
      },
      additionals: {
        one: { value1: 'one' },
        two: { value1: 'two' },
      },
    },
  };

  // Act
  const result = v.validateNestedObjectLiteral('objLiteral', dataToValidate, errorDictionary, true, models[refName].properties.objLiteral.nestedProperties, false, refName + '.');

  // Assert
  expect(errorDictionary).to.deep.eq({
    'ExampleModel.objLiteral': {
      message: '"extra" is an excess property and therefore is not allowed',
      value: { extra: 123 },
    },
    'ExampleModel.objLiteral.nested.allNestedOptional': {
      message: '"removed" is an excess property and therefore is not allowed',
      value: { removed: '123' },
    },
  });
  expect(result).to.eql(undefined);
});

it('should not throw if the data has additionalProperties (on a intersection) if noImplicitAdditionalProperties is set to silently-remove-extras', () => {
  // Arrange
  const refName = 'ExampleModel';
  const subSchemas: TsoaRoute.PropertySchema[] = [{ ref: 'TypeAliasModel1' }, { ref: 'TypeAliasModel2' }];
  const models: TsoaRoute.Models = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        and: {
          dataType: 'intersection',
          subSchemas,
          required: true,
        },
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
    TypeAliasModel2: {
      dataType: 'refObject',
      properties: {
        value2: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'silently-remove-extras',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const nameOfAdditionalProperty = 'extraKeyName' as keyof (TypeAliasModel1 & TypeAliasModel2); // pretend this is fine
  const dataToValidate: TypeAliasModel1 & TypeAliasModel2 = {
    value1: 'this is value 1',
    value2: 'this is value 2',
  };
  dataToValidate[nameOfAdditionalProperty] = 'something extra';

  // Act
  const name = 'dataToValidate';
  const result = v.validateIntersection('and', dataToValidate, errorDictionary, true, subSchemas, name + '.');

  // Assert
  expect(errorDictionary).to.deep.eq({});
  if (result[nameOfAdditionalProperty]) {
    throw new Error(`dataToValidate.${nameOfAdditionalProperty} should have been removed because "silently-remove-extras" requires that excess properties be stripped.`);
  }
  expect(result).to.eql({
    value1: 'this is value 1',
    value2: 'this is value 2',
  });
});

it('should not throw if the data has additionalProperties (on a intersection) if noImplicitAdditionalProperties is set to ignore', () => {
  // Arrange
  const refName = 'ExampleModel';
  const subSchemas: TsoaRoute.PropertySchema[] = [{ ref: 'TypeAliasModel1' }, { ref: 'TypeAliasModel2' }];
  const models: TsoaRoute.Models = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        and: {
          dataType: 'intersection',
          required: true,
          subSchemas,
        },
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
    TypeAliasModel2: {
      dataType: 'refObject',
      properties: {
        value2: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'ignore',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const nameOfAdditionalProperty = 'extraKeyName' as keyof (TypeAliasModel1 & TypeAliasModel2); // pretend this is fine
  const dataToValidate: TypeAliasModel1 & TypeAliasModel2 = {
    value1: 'this is value 1',
    value2: 'this is value 2',
  };
  dataToValidate[nameOfAdditionalProperty] = 'something extra';

  // Act
  const name = 'dataToValidate';
  const result = v.validateIntersection('and', dataToValidate, errorDictionary, true, subSchemas, name + '.');

  // Assert
  expect(errorDictionary).to.deep.eq({});
  expect(result).to.eql({
    value1: 'this is value 1',
    value2: 'this is value 2',
    [nameOfAdditionalProperty]: 'something extra',
  });
});

it('should not throw if the data has additionalProperties (on a nested Object) if noImplicitAdditionalProperties is set to silently-remove-extras', () => {
  // Arrange
  const refName = 'ExampleModel';
  const models: TsoaRoute.RefObjectModels = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        objLiteral: {
          dataType: 'nestedObjectLiteral',
          nestedProperties: {
            nested: {
              dataType: 'nestedObjectLiteral',
              nestedProperties: {
                additionals: {
                  dataType: 'nestedObjectLiteral',
                  nestedProperties: {},
                  additionalProperties: {
                    ref: 'TypeAliasModel1',
                  },
                },
                allNestedOptional: {
                  dataType: 'nestedObjectLiteral',
                  nestedProperties: {
                    two: { dataType: 'string' },
                    one: {
                      dataType: 'string',
                    },
                  },
                  required: true,
                },
                optional: { dataType: 'double' },
                bool: { dataType: 'boolean', required: true },
              },
            },
            name: { dataType: 'string', required: true },
          },
          required: true,
        },
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'silently-remove-extras',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const dataToValidate = {
    name: '',
    // extra
    extra: 123,
    nested: {
      bool: true,
      allNestedOptional: {
        // extra
        removed: '123',
      },
      additionals: {
        one: { value1: 'one' },
        two: { value1: 'two' },
      },
    },
  };

  // Act
  const result = v.validateNestedObjectLiteral('objLiteral', dataToValidate, errorDictionary, true, models[refName].properties.objLiteral.nestedProperties, false, refName + '.');

  // Assert
  expect(errorDictionary).to.deep.eq({});
  expect(result).to.eql({
    name: '',
    nested: {
      bool: true,
      allNestedOptional: {},
      additionals: {
        one: { value1: 'one' },
        two: { value1: 'two' },
      },
    },
  });
});

it('should not throw if the data has additionalProperties (on a nested Object) if noImplicitAdditionalProperties is set to ignore', () => {
  // Arrange
  const refName = 'ExampleModel';
  const models: TsoaRoute.RefObjectModels = {
    [refName]: {
      dataType: 'refObject',
      properties: {
        objLiteral: {
          dataType: 'nestedObjectLiteral',
          nestedProperties: {
            nested: {
              dataType: 'nestedObjectLiteral',
              nestedProperties: {
                additionals: {
                  dataType: 'nestedObjectLiteral',
                  nestedProperties: {},
                  additionalProperties: {
                    ref: 'TypeAliasModel1',
                  },
                },
                allNestedOptional: {
                  dataType: 'nestedObjectLiteral',
                  nestedProperties: {
                    two: {
                      dataType: 'string',
                    },
                    one: {
                      dataType: 'string',
                    },
                  },
                  required: true,
                },
                optional: {
                  dataType: 'double',
                },
                bool: {
                  dataType: 'boolean',
                  required: true,
                },
              },
            },
            name: { dataType: 'string', required: true },
          },
          required: true,
        },
      },
    },
    TypeAliasModel1: {
      dataType: 'refObject',
      properties: {
        value1: { dataType: 'string', required: true },
      },
      additionalProperties: false,
    },
  };
  const v = new ValidationService(models, {
    noImplicitAdditionalProperties: 'ignore',
    bodyCoercion: true,
  });
  const errorDictionary: FieldErrors = {};
  const dataToValidate = {
    name: '',
    // extra
    extra: 123,
    nested: {
      bool: true,
      allNestedOptional: {
        // extra
        removed: '123',
      },
      additionals: {
        one: { value1: 'one' },
        two: { value1: 'two' },
      },
    },
  };

  // Act
  const result = v.validateNestedObjectLiteral('objLiteral', dataToValidate, errorDictionary, true, models[refName].properties.objLiteral.nestedProperties, false, refName + '.');

  // Assert
  expect(errorDictionary).to.deep.eq({});
  expect(result).to.eql({
    name: '',
    // extra
    extra: 123,
    nested: {
      bool: true,
      allNestedOptional: {
        // extra
        removed: '123',
      },
      additionals: {
        one: { value1: 'one' },
        two: { value1: 'two' },
      },
    },
  });
});

it('should throw if properties on nOl are missing', () => {
  const schema: { [name: string]: TsoaRoute.PropertySchema } = {
    country: { dataType: 'string', required: true },
    street: {
      dataType: 'nestedObjectLiteral',
      nestedProperties: {
        streetName: { dataType: 'string', required: true },
      },
      required: true,
      additionalProperties: true,
    },
  };

  const v = new ValidationService(
    {},
    {
      noImplicitAdditionalProperties: 'silently-remove-extras',
      bodyCoercion: true,
    },
  );

  const errors = {};

  v.validateNestedObjectLiteral('nested', {}, errors, true, schema, true, 'Model.');

  expect(Object.keys(errors).length).to.equal(2);

  expect(errors).to.deep.eq({
    'Model.nested.country': { message: "'country' is required", value: undefined },
    'Model.nested.street': { message: "'street' is required", value: undefined },
  });

  const nestedErrors = {};

  v.validateNestedObjectLiteral('nested', { street: {} }, nestedErrors, true, schema, true, 'Model.');

  expect(nestedErrors).to.deep.eq({
    'Model.nested.country': {
      message: "'country' is required",
      value: undefined,
    },
    'Model.nested.street.streetName': {
      message: "'streetName' is required",
      value: undefined,
    },
  });
});

it('should throw an Error', () => {
  expect(new ValidateError({}, '')).to.be.an.instanceof(Error);
});

describe('large-array validation performance (issue #1975 regression)', () => {
  const config = { noImplicitAdditionalProperties: 'ignore' as const, bodyCoercion: true };

  it('should produce exact errors for invalid items in an array of models', () => {
    const v = new ValidationService(
      {
        M: {
          dataType: 'refObject',
          properties: {
            a: { dataType: 'string', required: true },
          },
        },
      },
      config,
    );
    const errors: FieldErrors = {};

    const result = v.ValidateParam({ dataType: 'array', array: { ref: 'M' }, required: true }, [{ a: 123 }, { a: 'ok' }, { a: 456 }], 'body', errors, true, '');

    expect(result).to.equal(undefined);
    expect(errors).to.deep.eq({
      'body.$0.a': { message: 'invalid string value', value: 123 },
      'body.$2.a': { message: 'invalid string value', value: 456 },
    });
  });

  it('should produce exact errors for invalid items in an array of nested object literals', () => {
    const v = new ValidationService({}, config);
    const errors: FieldErrors = {};

    const result = v.ValidateParam(
      { dataType: 'array', array: { dataType: 'nestedObjectLiteral', nestedProperties: { a: { dataType: 'string', required: true } } }, required: true },
      [{ a: 123 }, { a: 'ok' }],
      'body',
      errors,
      true,
      '',
    );

    expect(result).to.equal(undefined);
    expect(errors).to.deep.eq({
      'body.$0.a': { message: 'invalid string value', value: 123 },
    });
  });

  it('should produce exact errors for invalid items in nested arrays', () => {
    const v = new ValidationService({}, config);
    const errors: FieldErrors = {};

    const result = v.ValidateParam({ dataType: 'array', array: { dataType: 'array', array: { dataType: 'integer' } }, required: true }, [['x'], [1], ['y']], 'body', errors, true, '');

    expect(result).to.equal(undefined);
    expect(errors).to.deep.eq({
      'body.$0.$0': { message: 'invalid integer number', value: 'x' },
      'body.$2.$0': { message: 'invalid integer number', value: 'y' },
    });
  });

  it('should not fail a valid model when fieldErrors already contains unrelated errors', () => {
    const v = new ValidationService(
      {
        M: {
          dataType: 'refObject',
          properties: {
            a: { dataType: 'string', required: true },
          },
        },
      },
      config,
    );
    const errors: FieldErrors = { preexisting: { message: 'earlier error', value: 'kept' } };

    const result = v.ValidateParam({ ref: 'M', required: true }, { a: 'ok' }, 'body', errors, true, '');

    expect(result).to.deep.eq({ a: 'ok' });
    expect(errors).to.deep.eq({ preexisting: { message: 'earlier error', value: 'kept' } });
  });

  it('should validate 5,000 invalid model items in well under 1 second with exact errors', function () {
    this.timeout(30000);
    const v = new ValidationService(
      {
        M: {
          dataType: 'refObject',
          properties: {
            a: { dataType: 'string', required: true },
          },
        },
      },
      config,
    );
    const errors: FieldErrors = {};
    const value = Array.from({ length: 5000 }, () => ({ a: 123 }));

    const start = performance.now();
    const result = v.ValidateParam({ dataType: 'array', array: { ref: 'M' }, required: true }, value, 'body', errors, true, '');
    const elapsedMs = performance.now() - start;

    expect(result).to.equal(undefined);
    expect(Object.keys(errors)).to.have.lengthOf(5000);
    expect(errors['body.$0.a']).to.deep.eq({ message: 'invalid string value', value: 123 });
    expect(errors['body.$4999.a']).to.deep.eq({ message: 'invalid string value', value: 123 });
    expect(elapsedMs, `validating 5,000 invalid model items took ${elapsedMs.toFixed(1)}ms`).to.be.lessThan(1000);
  });

  it('should validate 5,000 invalid nested-array and nested-object-literal items in well under 1 second', function () {
    this.timeout(30000);
    const v = new ValidationService({}, config);

    const nestedArrayErrors: FieldErrors = {};
    const nestedArrayValue = Array.from({ length: 5000 }, () => ['x']);
    let start = performance.now();
    const nestedArrayResult = v.ValidateParam(
      { dataType: 'array', array: { dataType: 'array', array: { dataType: 'integer' } }, required: true },
      nestedArrayValue,
      'body',
      nestedArrayErrors,
      true,
      '',
    );
    const nestedArrayElapsedMs = performance.now() - start;

    expect(nestedArrayResult).to.equal(undefined);
    expect(Object.keys(nestedArrayErrors)).to.have.lengthOf(5000);
    expect(nestedArrayErrors['body.$0.$0']).to.deep.eq({ message: 'invalid integer number', value: 'x' });
    expect(nestedArrayErrors['body.$4999.$0']).to.deep.eq({ message: 'invalid integer number', value: 'x' });
    expect(nestedArrayElapsedMs, `validating 5,000 invalid nested-array items took ${nestedArrayElapsedMs.toFixed(1)}ms`).to.be.lessThan(1000);

    const nestedLiteralErrors: FieldErrors = {};
    const nestedLiteralValue = Array.from({ length: 5000 }, () => ({ a: 123 }));
    start = performance.now();
    const nestedLiteralResult = v.ValidateParam(
      { dataType: 'array', array: { dataType: 'nestedObjectLiteral', nestedProperties: { a: { dataType: 'string', required: true } } }, required: true },
      nestedLiteralValue,
      'body',
      nestedLiteralErrors,
      true,
      '',
    );
    const nestedLiteralElapsedMs = performance.now() - start;

    expect(nestedLiteralResult).to.equal(undefined);
    expect(Object.keys(nestedLiteralErrors)).to.have.lengthOf(5000);
    expect(nestedLiteralErrors['body.$0.a']).to.deep.eq({ message: 'invalid string value', value: 123 });
    expect(nestedLiteralErrors['body.$4999.a']).to.deep.eq({ message: 'invalid string value', value: 123 });
    expect(nestedLiteralElapsedMs, `validating 5,000 invalid nested-object-literal items took ${nestedLiteralElapsedMs.toFixed(1)}ms`).to.be.lessThan(1000);
  });
});
