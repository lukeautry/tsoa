import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { Tsoa } from '@tsoa/runtime';
import { expect } from 'chai';
import 'mocha';

describe('An alias of a lib alias applied to another alias', () => {
  it('should resolve Exclude<Severity, "low"> through its alias, without cycling back to the alias', () => {
    const metadata = new MetadataGenerator('./fixtures/controllers/excludedAliasController.ts').Generate();

    const alias = metadata.referenceTypeMap['SecuritySeverity'] as Tsoa.RefAliasType;
    expect(alias.dataType).to.equal('refAlias');

    const exclude = alias.type as Tsoa.RefAliasType;
    expect(exclude.dataType).to.equal('refAlias');
    expect(exclude.refName).to.equal('Exclude_Severity.low_');
    expect(exclude.type).to.deep.equal({
      dataType: 'union',
      types: [
        { dataType: 'enum', enums: ['critical'] },
        { dataType: 'enum', enums: ['high'] },
        { dataType: 'enum', enums: ['medium'] },
      ],
    });
  });
});
