import { Extension, Get, Route } from '@tsoa/runtime';

@Extension('x-key-1', 'value-1')
@Extension('x-key-2', { nested: ['value-2'] })
class ExtensionClass {
  public id!: string;
}

/** @extension {"x-key-1": "value-1", "x-key-2": 2} */
interface ExtensionInterface {
  id: string;
}

/** @extension {"x-key-1": "value-1"} */
type ExtensionAlias = string | number;

/** @extension {"x-key-1": "value-1"} */
enum ExtensionEnum {
  A = 'a',
}

/** @extension {"x-key-1": "first"} */
interface ExtensionMerged {
  a: string;
}

/** @extension {"x-key-1": "second", "x-key-2": "second"} */
interface ExtensionMerged {
  b: string;
}

/** @extension {"x-key-1": "first"} */
enum ExtensionMergedEnum {
  A = 'a',
}

/** @extension {"x-key-1": "second", "x-key-2": "second"} */
enum ExtensionMergedEnum {
  B = 'b',
}

interface ExtensionModels {
  fromClass: ExtensionClass;
  fromInterface: ExtensionInterface;
  fromAlias: ExtensionAlias;
  fromEnum: ExtensionEnum;
  merged: ExtensionMerged;
  mergedEnum: ExtensionMergedEnum;
}

@Route('ExtensionModels')
export class ExtensionModelsController {
  @Get()
  public async getModels(): Promise<ExtensionModels> {
    return {} as ExtensionModels;
  }
}
