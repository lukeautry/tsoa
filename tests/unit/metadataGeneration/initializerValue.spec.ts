import { expect } from 'chai';
import 'mocha';
import * as ts from 'typescript';
import { getInitializerValue } from '@tsoa/cli/metadataGeneration/initializer-value';

describe('getInitializerValue with new Date()', () => {
  const evaluate = (expression: string) => {
    const sourceFile = ts.createSourceFile('example.ts', `const value = ${expression};`, ts.ScriptTarget.Latest, true);
    const statement = sourceFile.statements[0] as ts.VariableStatement;
    return getInitializerValue(statement.declarationList.declarations[0].initializer, {} as ts.TypeChecker);
  };

  it('passes year, month and time parts to Date as separate arguments', () => {
    expect(evaluate('new Date(2021, 10, 1, 9, 0, 0, 0)')).to.equal(new Date(2021, 10, 1, 9, 0, 0, 0).toISOString());
    expect(evaluate('new Date(2018, 1, 15)')).to.equal(new Date(2018, 1, 15).toISOString());
  });

  it('keeps a single string argument', () => {
    expect(evaluate("new Date('2017-01-01')")).to.equal('2017-01-01T00:00:00.000Z');
  });

  it('treats a single number as a timestamp', () => {
    expect(evaluate('new Date(1000)')).to.equal('1970-01-01T00:00:01.000Z');
  });

  it('treats a single negative number as a timestamp before the epoch', () => {
    expect(evaluate('new Date(-1)')).to.equal('1969-12-31T23:59:59.999Z');
  });
});
