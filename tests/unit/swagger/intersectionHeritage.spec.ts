import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { SpecGenerator3 } from '@tsoa/cli/swagger/specGenerator3';
import { expect } from 'chai';
import 'mocha';
import { getDefaultExtendedOptions } from '../../fixtures/defaultOptions';

describe('Interfaces extending an intersection alias', () => {
  const metadata = new MetadataGenerator('./fixtures/controllers/intersectionHeritage/controller.ts', { strictNullChecks: true }).Generate();
  const schemas = new SpecGenerator3(metadata, getDefaultExtendedOptions()).GetSpec().components.schemas!;

  const expectModel = (name: string, properties: string[], required: string[]) => {
    expect(Object.keys(schemas[name].properties!)).to.have.members(properties);
    expect(schemas[name].required).to.have.members(required);
  };

  it('includes the properties of every member of the intersection', () => {
    expectModel('ExtendsIntersection', ['results', 'active', 'firstName'], ['active', 'firstName']);
  });

  it('follows an alias of an intersection alias', () => {
    expectModel('ExtendsAliasOfIntersection', ['results', 'active', 'firstName'], ['active', 'firstName']);
  });

  it('applies type arguments to a generic intersection', () => {
    expectModel('ExtendsGenericIntersection', ['results', 'flag', 'firstName'], ['flag', 'firstName']);
  });

  it('lists a property shared by several members once, required if any member requires it', () => {
    expectModel('ExtendsOverlappingIntersection', ['flag', 'note', 'firstName'], ['flag', 'firstName']);
  });
});
