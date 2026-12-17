import type { Tsoa } from '@tsoa/runtime';
import * as ts from 'typescript';
import { dateFormat } from './annotations';
import { entityText } from './naming';
import type { Site } from './site';

/**
 * Types tsoa maps specially. They are recognized by name: the written reference when there is
 * one (so an alias of Date is first resolved as an alias), else the type's symbol. `site` must
 * already be followed.
 */
export function resolveSpecialType(type: ts.Type, site: Site): Tsoa.Type | undefined {
  switch (specialName(type, site)) {
    case 'Date':
      return dateFormat(site.declaration);
    case 'Buffer':
    case 'Readable':
    case 'NodeJS.ReadableStream':
      return { dataType: 'buffer' };
    case 'String':
      return { dataType: 'string' };
    default:
      return undefined;
  }
}

/** A `Promise<T>`, whose value `T` is what an API returns. `site` must already be followed. */
export function isPromise(type: ts.Type, site: Site): boolean {
  return specialName(type, site) === 'Promise' && promiseArity(type, site) === 1;
}

function specialName(type: ts.Type, site: Site): string | undefined {
  if (site.node) {
    if (!ts.isTypeReferenceNode(site.node)) {
      return undefined;
    }
    if (ts.isIdentifier(site.node.typeName)) {
      return site.node.typeName.text;
    }
    const name = entityText(site.node.typeName);
    return name === 'NodeJS.ReadableStream' || name === 'globalThis.NodeJS.ReadableStream' ? 'NodeJS.ReadableStream' : undefined;
  }
  if (type.aliasSymbol) {
    return undefined;
  }
  const symbol = type.getSymbol();
  if (!symbol) {
    return undefined;
  }
  if (symbol.getName() === 'ReadableStream' && symbolParentName(symbol) === 'NodeJS') {
    return 'NodeJS.ReadableStream';
  }
  return symbol.getName();
}

function symbolParentName(symbol: ts.Symbol): string | undefined {
  return (symbol as ts.Symbol & { parent?: ts.Symbol }).parent?.getName();
}

function promiseArity(type: ts.Type, site: Site): number {
  if (site.node && ts.isTypeReferenceNode(site.node)) {
    return site.node.typeArguments?.length ?? 0;
  }
  return (type as ts.TypeReference).typeArguments?.length ?? 0;
}
