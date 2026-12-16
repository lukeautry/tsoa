import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { DefaultRouteGenerator } from '@tsoa/cli/routeGeneration/defaultRouteGenerator';
import { SpecGenerator2 } from '@tsoa/cli/swagger/specGenerator2';
import { SpecGenerator3 } from '@tsoa/cli/swagger/specGenerator3';
import { FieldErrors, ValidationService } from '@tsoa/runtime';
import { expect } from 'chai';
import 'mocha';
import { CompilerOptions } from 'typescript';
import { getDefaultExtendedOptions } from '../../fixtures/defaultOptions';

describe('Alias validators through optional mapped properties', () => {
  const entryFile = './fixtures/mappedAliasValidators/controller.ts';
  const configurations: Array<{ name: string; options: CompilerOptions }> = [
    { name: 'non-strict', options: { strict: false } },
    { name: 'strict', options: { strict: true } },
    { name: 'exact optional properties', options: { strict: true, exactOptionalPropertyTypes: true } },
  ];

  for (const { name, options } of configurations) {
    describe(name, () => {
      const metadata = new MetadataGenerator(entryFile, { ...options, experimentalDecorators: true }).Generate();
      const models = new DefaultRouteGenerator(metadata, { entryFile, routesDir: './fixtures', noImplicitAdditionalProperties: 'ignore', bodyCoercion: true }).buildModels();
      const specOptions = getDefaultExtendedOptions('', entryFile);

      it('preserves the alias pattern in Swagger and OpenAPI schemas', () => {
        const spec2 = new SpecGenerator2(metadata, specOptions).GetSpec();
        const spec3 = new SpecGenerator3(metadata, specOptions).GetSpec();
        expect(spec2.definitions!.Pseudonym.pattern).to.equal('^[a-z]+-[0-9]+$');
        expect(spec3.components.schemas!.Pseudonym.pattern).to.equal('^[a-z]+-[0-9]+$');
      });

      for (const bodyCoercion of [false, true]) {
        const validate = (methodName: string, input: unknown) => {
          const parameter = metadata.controllers[0].methods.find(method => method.name === methodName)!.parameters[0];
          if (parameter.type.dataType !== 'refObject' && parameter.type.dataType !== 'refAlias') {
            throw new Error('Expected a reference body type');
          }
          const errors: FieldErrors = {};
          const service = new ValidationService(models, { bodyCoercion, noImplicitAdditionalProperties: 'ignore' });
          service.ValidateParam({ ref: parameter.type.refName, required: true }, input, 'body', errors, true);
          return errors;
        };

        it(`rejects the invalid pseudonym through Partial<Pick<...>>, bodyCoercion=${bodyCoercion}`, () => {
          const errors = validate('postParticipant', { pseudonym: 'QTest-0001', studyCenter: 'test_sz', examinationWave: 1 });
          expect(Object.keys(errors)).to.deep.equal(['body.pseudonym']);
          expect(errors['body.pseudonym'].message).to.contain('lower case');
        });

        it(`accepts matching and omitted partial properties, bodyCoercion=${bodyCoercion}`, () => {
          expect(validate('postParticipant', { pseudonym: 'test-0001', studyCenter: 'test_sz', examinationWave: 1 })).to.deep.equal({});
          expect(validate('postParticipant', {})).to.deep.equal({});
        });

        it(`preserves property-level integer validation, bodyCoercion=${bodyCoercion}`, () => {
          expect(Object.keys(validate('postParticipant', { examinationWave: 1.5 }))).to.deep.equal(['body.examinationWave']);
        });

        const validControls = () => ({
          original: { pseudonym: 'test-0001' },
          optional: {},
          mappedNumber: { pseudonym: 42 },
          nullable: { value: 'text' },
          explicitUndefined: { value: undefined },
          required: { pseudonym: 'test-0001' },
        });

        it(`preserves changed mapped types and explicit undefined, bodyCoercion=${bodyCoercion}`, () => {
          expect(validate('postControls', validControls())).to.deep.equal({});
          expect(Object.keys(validate('postControls', { ...validControls(), mappedNumber: { pseudonym: 'invalid' } }))).to.deep.equal(['body.mappedNumber.pseudonym']);
        });

        it(`preserves nullable mapped property handling, bodyCoercion=${bodyCoercion}`, () => {
          const errors = validate('postControls', { ...validControls(), nullable: { value: null } });
          expect(Object.keys(errors)).to.deep.equal(options.strict ? [] : ['body.nullable.value']);
        });

        it(`keeps required mapped properties required, bodyCoercion=${bodyCoercion}`, () => {
          expect(Object.keys(validate('postControls', { ...validControls(), required: {} }))).to.deep.equal(['body.required.pseudonym']);
        });

        it(`preserves validators on required and directly optional properties, bodyCoercion=${bodyCoercion}`, () => {
          const input = { ...validControls(), original: { pseudonym: 'invalid' }, optional: { pseudonym: 'invalid' } };
          expect(Object.keys(validate('postControls', input))).to.deep.equal(['body.original.pseudonym', 'body.optional.pseudonym']);
        });
      }
    });
  }
});
