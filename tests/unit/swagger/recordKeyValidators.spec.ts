import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { SpecGenerator2 } from '@tsoa/cli/swagger/specGenerator2';
import { SpecGenerator3 } from '@tsoa/cli/swagger/specGenerator3';
import { SpecGenerator31 } from '@tsoa/cli/swagger/specGenerator31';
import { Swagger } from '@tsoa/runtime';
import { expect } from 'chai';
import 'mocha';
import { getDefaultExtendedOptions } from '../../fixtures/defaultOptions';

describe('Record key validators OpenAPI generation', () => {
  const metadata = new MetadataGenerator('./fixtures/recordPattern/controller.ts').Generate();
  const options = getDefaultExtendedOptions();
  const pattern = '^(?!-)[A-Za-z0-9-]+([\\-\\.]{1}[a-z0-9]+)*\\.[A-Za-z]{2,6}$';

  it('emits propertyNames with the key pattern for OpenAPI 3.1 nested object literals and refObjects', () => {
    const spec = new SpecGenerator31(metadata, options).GetSpec();
    const schemas = spec.components.schemas as Record<string, Swagger.Schema31>;
    expect(schemas['Record_Domain.string_'].propertyNames).to.deep.equal({ type: 'string', pattern });
    expect(schemas['DomainLiteral'].propertyNames).to.deep.equal({ type: 'string', pattern });
    expect(schemas['DomainIndex'].propertyNames).to.deep.equal({ type: 'string', pattern });
  });

  it('emits propertyNames with minLength and maxLength from key validators for OpenAPI 3.1', () => {
    const spec = new SpecGenerator31(metadata, options).GetSpec();
    const schemas = spec.components.schemas as Record<string, Swagger.Schema31>;
    expect(schemas['Record_EnvKey.string_'].propertyNames).to.deep.equal({ type: 'string', minLength: 2, maxLength: 10 });
  });

  it('does not emit propertyNames for OpenAPI 3.0', () => {
    const spec = new SpecGenerator3(metadata, options).GetSpec();
    const schemas = spec.components.schemas as Record<string, Swagger.Schema31>;
    expect(schemas['Record_Domain.string_']).to.not.have.property('propertyNames');
    expect(schemas['DomainLiteral']).to.not.have.property('propertyNames');
    expect(schemas['DomainIndex']).to.not.have.property('propertyNames');
  });

  it('does not emit propertyNames for Swagger 2.0', () => {
    const spec = new SpecGenerator2(metadata, options).GetSpec();
    expect(spec.definitions!['Record_Domain.string_']).to.not.have.property('propertyNames');
    expect(spec.definitions!['DomainLiteral']).to.not.have.property('propertyNames');
    expect(spec.definitions!['DomainIndex']).to.not.have.property('propertyNames');
  });
});
