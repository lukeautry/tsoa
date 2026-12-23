import type { Tsoa } from '@tsoa/runtime';
import * as ts from 'typescript';
import { dateFormat } from './annotations';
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
      return { dataType: 'buffer' };
    case 'Readable':
      // A `Readable` declared outside the `stream` module, such as a user's own interface, is an ordinary model.
      return isForeignReadable(type) ? undefined : { dataType: 'buffer' };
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
    return ts.isTypeReferenceNode(site.node) && ts.isIdentifier(site.node.typeName) ? site.node.typeName.text : undefined;
  }
  return type.aliasSymbol ? undefined : type.getSymbol()?.getName();
}

function promiseArity(type: ts.Type, site: Site): number {
  if (site.node && ts.isTypeReferenceNode(site.node)) {
    return site.node.typeArguments?.length ?? 0;
  }
  return (type as ts.TypeReference).typeArguments?.length ?? 0;
}

export function isStreamModuleName(node: ts.Node): boolean {
  return ts.isStringLiteral(node) && (node.text === 'stream' || node.text === 'node:stream');
}

/** Whether the symbol is the `Readable` class declared in the Node.js `stream` module. */
export function isStreamReadable(symbol: ts.Symbol): boolean {
  return symbol.name === 'Readable' && !!symbol.declarations?.some(isDeclaredInStreamModule);
}

function isForeignReadable(type: ts.Type): boolean {
  // A union or other anonymous type has no symbol of its own; a `type Readable = ...` alias is found by its alias symbol.
  const symbol = type.aliasSymbol ?? type.getSymbol();
  return !!symbol?.declarations?.length && !isStreamReadable(symbol);
}

function isDeclaredInStreamModule(declaration: ts.Declaration): boolean {
  for (let node: ts.Node | undefined = declaration.parent; node; node = node.parent) {
    if (ts.isModuleDeclaration(node) && isStreamModuleName(node.name)) {
      return true;
    }
  }
  return false;
}
