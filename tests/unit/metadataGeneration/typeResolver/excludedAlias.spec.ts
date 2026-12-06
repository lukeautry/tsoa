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

describe('Recursive references through mapped types and arrays', () => {
  it('should keep recursive references through mapped types and arrays as refs', () => {
    const metadata = new MetadataGenerator('./fixtures/controllers/recursiveMappedController.ts').Generate();

    const deepPartial = metadata.referenceTypeMap['DeepPartial_Tree_'] as Tsoa.RefAliasType;
    const nested = deepPartial.type as Tsoa.NestedObjectLiteralType;
    const children = nested.properties.find(property => property.name === 'children')!.type as Tsoa.RefAliasType;
    expect(children.dataType).to.equal('refAlias');
    expect(children.refName).to.equal('DeepPartial_Tree_');

    const tree2 = metadata.referenceTypeMap['Tree2'] as Tsoa.RefObjectType;
    const elements = (tree2.properties.find(property => property.name === 'children')!.type as Tsoa.ArrayType).elementType as Tsoa.RefAliasType;
    expect(elements.dataType).to.equal('refAlias');
    expect(elements.refName).to.equal('Partial_Tree2_');
  });

  it('should resolve Exclude of a recursive interface to that interface, not inline it', () => {
    const metadata = new MetadataGenerator('./fixtures/controllers/recursiveMappedController.ts').Generate();

    const exclude = metadata.referenceTypeMap['Exclude_Node1.undefined_'] as Tsoa.RefAliasType;
    expect(exclude.dataType).to.equal('refAlias');
    expect(exclude.type.dataType).to.equal('refObject');
    expect((exclude.type as Tsoa.RefObjectType).refName).to.equal('Node1');
  });

  it('should resolve Exclude of a recursive object-literal alias to that alias, not inline it', () => {
    const metadata = new MetadataGenerator('./fixtures/controllers/recursiveMappedController.ts').Generate();

    const exclude = metadata.referenceTypeMap['Exclude_Node2.undefined_'] as Tsoa.RefAliasType;
    expect(exclude.dataType).to.equal('refAlias');
    expect(exclude.type.dataType).to.equal('refAlias');
    expect((exclude.type as Tsoa.RefAliasType).refName).to.equal('Node2');
  });

  it('should resolve Exclude of a recursive intersection alias to that alias, not inline it', () => {
    const metadata = new MetadataGenerator('./fixtures/controllers/recursiveMappedController.ts').Generate();

    const exclude = metadata.referenceTypeMap['Exclude_Node3.undefined_'] as Tsoa.RefAliasType;
    expect(exclude.dataType).to.equal('refAlias');
    expect(exclude.type.dataType).to.equal('refAlias');
    expect((exclude.type as Tsoa.RefAliasType).refName).to.equal('Node3');
  });
});
