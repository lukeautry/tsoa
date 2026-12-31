import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { DefaultRouteGenerator } from '@tsoa/cli/routeGeneration/defaultRouteGenerator';
import { SpecGenerator2 } from '@tsoa/cli/swagger/specGenerator2';
import { SpecGenerator3 } from '@tsoa/cli/swagger/specGenerator3';
import { SpecGenerator31 } from '@tsoa/cli/swagger/specGenerator31';
import { FieldErrors, Swagger, Tsoa, ValidationService } from '@tsoa/runtime';
import { expect } from 'chai';
import 'mocha';
import { createProgram, flattenDiagnosticMessageText } from 'typescript';
import { getDefaultExtendedOptions } from '../../fixtures/defaultOptions';

describe('Duplicate union refs on Entity | Promise<Entity>', () => {
  const entryFile = './fixtures/duplicateUnionRefs/duplicateUnionRefsController.ts';

  for (const strict of [false, true]) {
    describe(`strict ${strict}`, () => {
      const options = { strict, experimentalDecorators: true, skipLibCheck: true, types: [], lib: ['lib.es2021.d.ts'] };
      const diagnostics = createProgram([entryFile], options).getSemanticDiagnostics();
      const metadata = new MetadataGenerator(entryFile, options).Generate();
      const baseSpecOptions = getDefaultExtendedOptions('', entryFile);
      const spec2 = new SpecGenerator2(metadata, { ...baseSpecOptions, specVersion: 2 }).GetSpec();
      const spec3 = new SpecGenerator3(metadata, baseSpecOptions).GetSpec();
      const spec31 = new SpecGenerator31(metadata, { ...baseSpecOptions, specVersion: 3.1 }).GetSpec();
      const models = new DefaultRouteGenerator(metadata, {
        entryFile,
        routesDir: './fixtures',
        noImplicitAdditionalProperties: 'ignore',
        bodyCoercion: false,
      }).buildModels();

      const modelMeta = metadata.referenceTypeMap.DuplicateUnionRefsModel as Tsoa.RefObjectType;
      const propMeta = (name: string) => modelMeta.properties.find(p => p.name === name)!;
      const schemas2 = JSON.parse(JSON.stringify(spec2.definitions!)) as Record<string, Swagger.Schema2>;
      const schemas3 = JSON.parse(JSON.stringify(spec3.components.schemas!)) as Record<string, Swagger.Schema3>;
      const schemas31 = JSON.parse(JSON.stringify(spec31.components.schemas!)) as Record<string, Swagger.Schema31>;
      const validate = (ref: string, value: unknown) => {
        const errors: FieldErrors = {};
        new ValidationService(models, { bodyCoercion: false, noImplicitAdditionalProperties: 'ignore' }).ValidateParam({ ref, required: true }, value, 'body', errors, true);
        return Object.keys(errors).length === 0;
      };

      it('type-checks the fixture', () => {
        expect(diagnostics.map(diagnostic => flattenDiagnosticMessageText(diagnostic.messageText, '\n'))).to.deep.equal([]);
      });

      for (const field of ['account', 'reversed', 'doublePromise', 'taggedAccount', 'aliasUnion', 'enumUnion', 'genericBox']) {
        it(`collapses ${field} to a single reference in metadata and route models`, () => {
          const meta = propMeta(field).type;
          expect(meta.dataType).to.not.equal('union');
          const routeProp = models.DuplicateUnionRefsModel.properties![field];
          expect(routeProp.dataType).to.be.undefined;
          expect(routeProp.ref).to.be.a('string');
        });
      }

      it('emits a single $ref in Swagger 2.0, OpenAPI 3.0, and OpenAPI 3.1', () => {
        expect(schemas2.DuplicateUnionRefsModel.properties!.account).to.deep.equal({ $ref: '#/definitions/Account' });
        expect(schemas3.DuplicateUnionRefsModel.properties!.account).to.deep.equal({ $ref: '#/components/schemas/Account' });
        expect(schemas31.DuplicateUnionRefsModel.properties!.account).to.deep.equal({ $ref: '#/components/schemas/Account' });
        expect(schemas3.DuplicateUnionRefsModel.properties!.taggedAccount).to.deep.equal({ $ref: '#/components/schemas/TaggedAccount' });
        expect(schemas3.DuplicateUnionRefsModel.properties!.aliasUnion).to.deep.equal({ $ref: '#/components/schemas/AliasValue' });
        expect(schemas3.DuplicateUnionRefsModel.properties!.enumUnion).to.deep.equal({ $ref: '#/components/schemas/Status' });
        expect(schemas3.DuplicateUnionRefsModel.properties!.genericBox).to.deep.equal({ $ref: '#/components/schemas/Box_string_' });
      });

      it('preserves nullable and optionality when deduplicating refs', () => {
        const nullableMeta = propMeta('nullableAccount').type;
        if (strict) {
          expect(nullableMeta.dataType).to.equal('union');
          if (nullableMeta.dataType === 'union') {
            expect(nullableMeta.types).to.have.lengthOf(2);
          }
          expect(schemas3.DuplicateUnionRefsModel.properties!.nullableAccount).to.deep.equal({
            allOf: [{ $ref: '#/components/schemas/Account' }],
            nullable: true,
          });
        }

        const optional = propMeta('optionalAccount');
        expect(optional.required).to.equal(false);
        const optionalRefs = optional.type.dataType === 'union' ? optional.type.types.filter(t => t.dataType === 'refObject') : [optional.type];
        expect(optionalRefs).to.have.lengthOf(1);
        expect(schemas3.DuplicateUnionRefsModel.properties!.optionalAccount).to.deep.equal({ $ref: '#/components/schemas/Account' });
      });

      it('deduplicates refs in multi-member unions while preserving member order', () => {
        expect(schemas3.DuplicateUnionRefsModel.properties!.withOther).to.deep.equal({
          anyOf: [{ $ref: '#/components/schemas/Account' }, { $ref: '#/components/schemas/Other' }],
        });
        expect(schemas3.DuplicateUnionRefsModel.properties!.otherFirst).to.deep.equal({
          anyOf: [{ $ref: '#/components/schemas/Other' }, { $ref: '#/components/schemas/Account' }],
        });
        expect(JSON.parse(JSON.stringify(models.DuplicateUnionRefsModel.properties!.withOther.subSchemas))).to.deep.equal([{ ref: 'Account' }, { ref: 'Other' }]);
        expect(JSON.parse(JSON.stringify(models.DuplicateUnionRefsModel.properties!.otherFirst.subSchemas))).to.deep.equal([{ ref: 'Other' }, { ref: 'Account' }]);
      });

      it('deduplicates refs inside nested arrays and recursive models', () => {
        expect(schemas3.DuplicateUnionRefsModel.properties!.nestedArray).to.deep.equal({
          type: 'array',
          items: { $ref: '#/components/schemas/Account' },
        });
        expect(JSON.parse(JSON.stringify(models.DuplicateUnionRefsModel.properties!.nestedArray.array))).to.deep.equal({ dataType: 'refObject', ref: 'Account' });

        const treeNext = (metadata.referenceTypeMap.TreeNode as Tsoa.RefObjectType).properties.find(p => p.name === 'next')!;
        expect(treeNext.required).to.equal(false);
        const nextRefs = treeNext.type.dataType === 'union' ? treeNext.type.types.filter(t => t.dataType === 'refObject') : [treeNext.type];
        expect(nextRefs).to.have.lengthOf(1);
        expect(schemas3.TreeNode.properties!.next).to.deep.equal({ $ref: '#/components/schemas/TreeNode' });
      });

      it('keeps distinct ref aliases with the same underlying primitive type', () => {
        expect(schemas3.DuplicateUnionRefsModel.properties!.distinctAliases).to.deep.equal({
          anyOf: [{ $ref: '#/components/schemas/FirstId' }, { $ref: '#/components/schemas/SecondId' }],
        });
      });

      it('validates deduplicated refs at runtime', () => {
        expect(validate('Account', { id: '1' })).to.equal(true);
        expect(validate('Account', { id: 1 })).to.equal(false);
        expect(validate('TreeNode', { label: 'root', next: { label: 'child' } })).to.equal(true);
        expect(validate('TreeNode', { label: 'root', next: { label: 123 } })).to.equal(false);
      });
    });
  }
});
