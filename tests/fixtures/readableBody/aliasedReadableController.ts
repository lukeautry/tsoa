import { Readable as RawStream } from 'stream';
import { Body, Controller, Post, Route } from '@tsoa/runtime';

@Route('AliasedReadable')
export class AliasedReadableController extends Controller {
  @Post()
  public async upload(@Body() body: RawStream): Promise<void> {
    body.resume();
  }
}
