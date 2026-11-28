import { expect } from 'chai';
import 'mocha';
import { mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { generateSpecAndRoutes, validateSpecConfig, ExtendedSpecConfig } from '@tsoa/cli/cli';
import { Config } from '@tsoa/runtime';
import { getDefaultOptions } from '../../fixtures/defaultOptions';

describe('Configuration', () => {
  describe('.validateSwaggerConfig', () => {
    it('should reject when spec is not set', done => {
      const config: Partial<Config> = getDefaultOptions();
      delete config.spec;
      validateSpecConfig(config as Config).catch(err => {
        expect(err.message).to.equal('Missing spec: configuration must contain spec. Spec used to be called swagger in previous versions of tsoa.');
        done();
      });
    });

    it('should reject when outputDirectory is not set', done => {
      const config: Config = getDefaultOptions();
      validateSpecConfig(config).then(
        _result => {
          throw new Error('Should not get here, expecting error regarding outputDirectory');
        },
        err => {
          expect(err.message).to.equal('Missing outputDirectory: configuration must contain output directory.');
          done();
        },
      );
    });

    it('should reject when entryFile is not set and controllerPathGlobs is unset or empty', done => {
      const config: Config = getDefaultOptions('some/output/directory');
      expect(config.entryFile).not.to.be.ok;
      expect(config.controllerPathGlobs).to.be.an('array').that.has.length(0);
      validateSpecConfig(config).then(
        _result => {
          throw new Error('Should not get here, expecting error regarding entryFile');
        },
        err => {
          expect(err.message).to.equal('Missing entryFile and controllerPathGlobs: Configuration must contain an entry point file or controller path globals.');
          done();
        },
      );
    });

    it('should pass when entryFile is not set but controllerPathGlobs is given', done => {
      const config: Config = getDefaultOptions('some/output/directory');
      config.controllerPathGlobs = ['/some/path'];
      expect(config.entryFile).not.to.be.ok;
      expect(config.controllerPathGlobs).to.be.an('array').that.does.not.have.length(0);
      validateSpecConfig(config).then(result => {
        expect(result).to.be.ok;
        done();
      });
    });

    it('should set the default API version', done => {
      const config: Config = getDefaultOptions('some/output/directory', 'tsoa.json');
      validateSpecConfig(config).then((configResult: ExtendedSpecConfig) => {
        expect(configResult.version).to.equal('1.0.0');
        done();
      });
    });

    it('should set the default Spec version 3.1 when not specified', done => {
      const config: Config = getDefaultOptions('some/output/directory', 'tsoa.json');
      validateSpecConfig(config).then((configResult: ExtendedSpecConfig) => {
        expect(configResult.specVersion).to.equal(3.1);
        done();
      });
    });

    it('should reject an unsupported Spec version', done => {
      const config: Config = getDefaultOptions('some/output/directory', 'tsoa.json');
      // Do any cast to ignore compile error due to Swagger.SupportedSpecVersion not supporting -2
      config.spec.specVersion = -2 as any;
      validateSpecConfig(config).then(
        (_configResult: ExtendedSpecConfig) => {
          throw new Error('Should not get here, expecting error regarding unsupported Spec version');
        },
        err => {
          expect(err.message).to.equal('Unsupported Spec version: -2.');
          done();
        },
      );
    });

    it('should accept Spec version 3 when specified', done => {
      const config: Config = getDefaultOptions('some/output/directory', 'tsoa.json');
      config.spec.specVersion = 3;
      validateSpecConfig(config).then((configResult: ExtendedSpecConfig) => {
        expect(configResult.specVersion).to.equal(3);
        done();
      });
    });

    it('should set the default spec operationIdTemplate when not specified', done => {
      const config: Config = getDefaultOptions('some/output/directory', 'tsoa.json');
      delete config.spec.operationIdTemplate;
      validateSpecConfig(config).then((configResult: ExtendedSpecConfig) => {
        expect(configResult.operationIdTemplate).to.equal('{{titleCase method.name}}');
        done();
      });
    });
  });

  describe('generateSpecAndRoutes', () => {
    it('should apply the basePath argument to the routes as well as the spec', async function () {
      this.timeout(30000);
      const outputDirectory = mkdtempSync(join(tmpdir(), 'tsoa-spec-and-routes-'));
      try {
        const config: Config = getDefaultOptions(outputDirectory);
        config.controllerPathGlobs = ['./fixtures/controllers/rootController.ts'];
        config.routes.routesDir = outputDirectory;

        await generateSpecAndRoutes({ configuration: config, basePath: '/api/test' });

        const spec = JSON.parse(readFileSync(join(outputDirectory, 'swagger.json'), 'utf8')) as { servers: Array<{ url: string }> };
        expect(spec.servers[0].url).to.match(/\/api\/test$/);
        const routes = readFileSync(join(outputDirectory, 'routes.ts'), 'utf8');
        expect(routes).to.contain("app.get('/api/test/rootControllerMethodWithPath',");
      } finally {
        rmSync(outputDirectory, { recursive: true, force: true });
      }
    });
  });
});
