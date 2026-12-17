import { MetadataGenerator } from '@tsoa/cli/metadataGeneration/metadataGenerator';
import { SpecGenerator3 } from '@tsoa/cli/swagger/specGenerator3';
import { Swagger } from '@tsoa/runtime';
import { expect } from 'chai';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import 'mocha';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { createProgram, flattenDiagnosticMessageText } from 'typescript';
import { getDefaultExtendedOptions } from '../../fixtures/defaultOptions';

describe('NodeJS.ReadableStream resolution', () => {
  let directory: string;
  let entryFile: string;

  before(() => {
    directory = mkdtempSync(join(tmpdir(), 'tsoa-nodejs-readablestream-'));
    entryFile = join(directory, 'controller.ts');
  });

  after(() => rmSync(directory, { recursive: true, force: true }));

  const generateSpec = (source: string, compilerOptions: Record<string, unknown> = {}) => {
    const runtime = resolve('../packages/runtime').replace(/\\/g, '/');
    writeFileSync(entryFile, `import { Get, Route } from '${runtime}';\n${source}`);
    const options = {
      strict: true,
      experimentalDecorators: true,
      skipLibCheck: true,
      typeRoots: [resolve('node_modules/@types')],
      types: ['node'],
      ...compilerOptions,
    };
    if (!('types' in compilerOptions)) {
      const diagnostics = createProgram([entryFile], options).getSemanticDiagnostics();
      expect(diagnostics.map(diagnostic => flattenDiagnosticMessageText(diagnostic.messageText, '\n'))).to.deep.equal([]);
    }
    const metadata = new MetadataGenerator(entryFile, options).Generate();
    return new SpecGenerator3(metadata, getDefaultExtendedOptions('', entryFile)).GetSpec();
  };

  it('resolves explicit, globalThis, inferred, aliased, and property NodeJS.ReadableStream to byte string', () => {
    const spec = generateSpec(`
      type StreamAlias = NodeJS.ReadableStream;
      interface StreamContainer {
        stream: NodeJS.ReadableStream;
      }
      declare function fetchStream(): NodeJS.ReadableStream;

      @Route('streams')
      export class StreamController {
        @Get('explicit')
        public async getExplicit(): Promise<NodeJS.ReadableStream> {
          return fetchStream();
        }

        @Get('global')
        public async getGlobal(): Promise<globalThis.NodeJS.ReadableStream> {
          return fetchStream();
        }

        @Get('inferred')
        public async getInferred() {
          return fetchStream();
        }

        @Get('alias')
        public async getAlias(): Promise<StreamAlias> {
          return fetchStream();
        }

        @Get('container')
        public async getContainer(): Promise<StreamContainer> {
          return { stream: fetchStream() };
        }
      }
    `);

    const responseSchema = (path: string) => spec.paths[path]?.get?.responses?.[200]?.content?.['application/json']?.schema as Swagger.Schema3;
    expect(responseSchema('/streams/explicit')).to.deep.equal({ type: 'string', format: 'byte' });
    expect(responseSchema('/streams/global')).to.deep.equal({ type: 'string', format: 'byte' });
    expect(responseSchema('/streams/inferred')).to.deep.equal({ type: 'string', format: 'byte' });
    expect(responseSchema('/streams/alias')).to.deep.equal({ $ref: '#/components/schemas/StreamAlias' });
    expect(spec.components?.schemas?.StreamAlias).to.deep.equal({ type: 'string', format: 'byte' });
    expect(spec.components?.schemas?.StreamContainer?.properties?.stream).to.include({ type: 'string', format: 'byte' });
  });

  it('recognizes written NodeJS.ReadableStream even without @types/node', () => {
    const spec = generateSpec(
      `
      @Route('streams')
      export class NoNodeTypesController {
        @Get('raw')
        public async getRaw(): Promise<NodeJS.ReadableStream> {
          return null as never;
        }
      }
    `,
      { types: [], lib: ['lib.es2021.d.ts'] },
    );

    const schema = spec.paths['/streams/raw']?.get?.responses?.[200]?.content?.['application/json']?.schema;
    expect(schema).to.deep.equal({ type: 'string', format: 'byte' });
  });

  it('does not treat a local ReadableStream interface as NodeJS.ReadableStream', () => {
    const spec = generateSpec(
      `
      interface ReadableStream {
        id: string;
      }

      @Route('streams')
      export class LocalStreamController {
        @Get('local')
        public async getLocal() {
          return { id: 'abc' } as ReadableStream;
        }
      }
    `,
      { types: [], lib: ['lib.es2021.d.ts'] },
    );

    const schema = spec.paths['/streams/local']?.get?.responses?.[200]?.content?.['application/json']?.schema as Swagger.Schema3;
    expect(schema).to.deep.equal({ $ref: '#/components/schemas/ReadableStream' });
    expect(spec.components?.schemas?.ReadableStream?.properties?.id).to.include({ type: 'string' });
  });
});
