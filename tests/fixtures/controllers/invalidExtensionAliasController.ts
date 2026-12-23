import { Get, Route } from '@tsoa/runtime';

/** @extension {"key-1": "value-1"} */
type InvalidExtensionAlias = string | number;

@Route('BadExtensionTest')
export class InvalidExtensionAliasController {
  // Vendor extensions must start with 'x-'
  @Get('badExtension')
  public async badExtensionMethod(): Promise<InvalidExtensionAlias> {
    return 1;
  }
}
