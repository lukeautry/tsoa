import { Body, Controller, Post, Route } from '@tsoa/runtime';

interface Readable {
  name: string;
}

interface Holder {
  stream: Readable;
}

@Route('LocalReadable')
export class LocalReadableController extends Controller {
  @Post()
  public async create(@Body() body: Readable): Promise<Readable> {
    return body;
  }

  @Post('Holder')
  public async holder(@Body() body: Holder): Promise<Holder> {
    return body;
  }
}
