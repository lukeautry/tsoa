import { Body, Controller, Post, Route } from '@tsoa/runtime';

type Readable = 'on' | 'off';

interface Holder {
  stream: Readable;
}

@Route('LocalReadableAlias')
export class LocalReadableAliasController extends Controller {
  @Post()
  public async create(@Body() body: Readable): Promise<Readable> {
    return body;
  }

  @Post('Holder')
  public async holder(@Body() body: Holder): Promise<Holder> {
    return body;
  }
}
