import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { DefaultRouteGenerator } from '@tsoa/cli/routeGeneration/defaultRouteGenerator';
import { expect } from 'chai';
import 'mocha';

const patternValidator = {
  value: '^(?!-)[A-Za-z0-9-]+([\\-\\.]{1}[a-z0-9]+)*\\.[A-Za-z]{2,6}$',
  errorMsg: 'Should be a valid site domain.',
};
const expectedKeyValidators = { pattern: patternValidator };

describe('Record key validators metadata generation', () => {
  const metadata = new MetadataGenerator('./fixtures/recordPattern/controller.ts').Generate();

  it('carries key validators on Record<Domain, string>', () => {
    const record = metadata.referenceTypeMap['Record_Domain.string_'];
    if (!record || record.dataType !== 'refAlias' || record.type.dataType !== 'nestedObjectLiteral') {
      throw new Error('Expected Record_Domain.string_ to be a refAlias of a nested object literal');
    }
    expect(record.type.keyValidators).to.deep.equal(expectedKeyValidators);
  });

  it('carries key validators on written object literal index signatures', () => {
    const literal = metadata.referenceTypeMap['DomainLiteral'];
    if (!literal || literal.dataType !== 'refAlias' || literal.type.dataType !== 'nestedObjectLiteral') {
      throw new Error('Expected DomainLiteral to be a refAlias of a nested object literal');
    }
    expect(literal.type.keyValidators).to.deep.equal(expectedKeyValidators);
  });

  it('carries key validators on interface index signatures', () => {
    const model = metadata.referenceTypeMap['DomainIndex'];
    if (!model || model.dataType !== 'refObject') {
      throw new Error('Expected DomainIndex to be a refObject');
    }
    expect(model.keyValidators).to.deep.equal(expectedKeyValidators);
  });

  it('carries key validators into generated route schemas', () => {
    const models = new DefaultRouteGenerator(metadata, {
      bodyCoercion: true,
      entryFile: 'mockEntryFile',
      routesDir: 'mockRoutesDir',
      noImplicitAdditionalProperties: 'silently-remove-extras',
    }).buildModels();

    const record = models['Record_Domain.string_'];
    if (!record || record.dataType !== 'refAlias') {
      throw new Error('Expected Record_Domain.string_ to be a refAlias');
    }
    expect(record.type.keyValidators).to.deep.equal(expectedKeyValidators);
    expect(record.type.dataType).to.equal('nestedObjectLiteral');

    const index = models['DomainIndex'];
    if (!index || index.dataType !== 'refObject') {
      throw new Error('Expected DomainIndex to be a refObject');
    }
    expect(index.keyValidators).to.deep.equal(expectedKeyValidators);
  });
});
