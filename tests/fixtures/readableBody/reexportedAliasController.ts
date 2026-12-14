import { Body, Controller, Post, Route } from '@tsoa/runtime';
import { R2 } from './reexport';

@Route('ReexportedAlias')
export class ReexportedAliasController extends Controller {
  @Post()
  public async upload(@Body() body: R2): Promise<void> {
    body.resume();
  }
}
