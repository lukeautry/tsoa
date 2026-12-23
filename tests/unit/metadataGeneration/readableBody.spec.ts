import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { expect } from 'chai';
import 'mocha';
import { ModuleResolutionKind, type CompilerOptions } from 'typescript';

describe('Readable request body detection', () => {
  const nodeTypes: CompilerOptions = { moduleResolution: ModuleResolutionKind.Node10, types: ['node'] };

  const bodyTypeOf = (file: string, method: string, compilerOptions?: CompilerOptions) => {
    const metadata = new MetadataGenerator(file, compilerOptions).Generate();
    const found = metadata.controllers.flatMap(controller => controller.methods).find(m => m.name === method);
    const body = found?.parameters.find(p => p.in === 'body');
    if (!body) {
      throw new Error(`No body parameter for ${method}`);
    }
    return body.type;
  };

  const streamFile = './fixtures/readableBody/streamBodyController.ts';

  it('treats Readable from "stream" as a raw body', () => {
    expect(bodyTypeOf(streamFile, 'fromStream')).to.deep.equal({ dataType: 'binary' });
  });

  it('treats Readable from "node:stream" as a raw body', () => {
    expect(bodyTypeOf('./fixtures/readableBody/nodeStreamController.ts', 'upload')).to.deep.equal({ dataType: 'binary' });
  });

  it('follows an import alias of Readable from "stream"', () => {
    expect(bodyTypeOf('./fixtures/readableBody/aliasedReadableController.ts', 'upload')).to.deep.equal({ dataType: 'binary' });
  });

  it('validates a user-declared interface named Readable as a model', () => {
    const type = bodyTypeOf('./fixtures/readableBody/localReadableController.ts', 'create');
    expect(type.dataType).to.equal('refObject');
  });

  it('keeps a raw body for a re-exported Readable when the Node.js types are not loaded', () => {
    expect(bodyTypeOf('./fixtures/readableBody/reexportedReadableController.ts', 'upload')).to.deep.equal({ dataType: 'binary' });
  });

  describe('with the Node.js types loaded', () => {
    it('follows a Readable re-exported from another module', () => {
      expect(bodyTypeOf('./fixtures/readableBody/reexportedReadableController.ts', 'upload', nodeTypes)).to.deep.equal({ dataType: 'binary' });
    });

    it('follows a Readable re-exported under another name', () => {
      expect(bodyTypeOf('./fixtures/readableBody/reexportedAliasController.ts', 'upload', nodeTypes)).to.deep.equal({ dataType: 'binary' });
    });

    it('validates a user-declared Readable as a model', () => {
      expect(bodyTypeOf('./fixtures/readableBody/localReadableController.ts', 'create', nodeTypes).dataType).to.equal('refObject');
    });
  });

  describe('a user-declared interface named Readable', () => {
    const metadata = new MetadataGenerator('./fixtures/readableBody/localReadableController.ts').Generate();
    const methods = metadata.controllers.flatMap(controller => controller.methods);

    it('is a model in a response', () => {
      expect(methods.find(m => m.name === 'create')?.type.dataType).to.equal('refObject');
    });

    it('is a model in a nested property', () => {
      const holder = metadata.referenceTypeMap.Holder;
      if (holder.dataType !== 'refObject') {
        throw new Error('Holder is not an object');
      }
      expect(holder.properties.find(p => p.name === 'stream')?.type.dataType).to.equal('refObject');
    });
  });

  describe('a user-declared type alias named Readable', () => {
    const file = './fixtures/readableBody/localReadableAliasController.ts';
    const metadata = new MetadataGenerator(file).Generate();
    const methods = metadata.controllers.flatMap(controller => controller.methods);
    const onOff = {
      dataType: 'union',
      types: [
        { dataType: 'enum', enums: ['on'] },
        { dataType: 'enum', enums: ['off'] },
      ],
    };

    it('is the union alias in a body', () => {
      expect(bodyTypeOf(file, 'create')).to.deep.include({ dataType: 'refAlias', refName: 'Readable', type: onOff });
    });

    it('is the union alias in a response', () => {
      expect(methods.find(m => m.name === 'create')?.type).to.deep.include({ dataType: 'refAlias', refName: 'Readable', type: onOff });
    });

    it('is the union alias in a nested property', () => {
      const holder = metadata.referenceTypeMap.Holder;
      if (holder.dataType !== 'refObject') {
        throw new Error('Holder is not an object');
      }
      expect(holder.properties.find(p => p.name === 'stream')?.type).to.deep.include({ dataType: 'refAlias', refName: 'Readable', type: onOff });
    });
  });
});
