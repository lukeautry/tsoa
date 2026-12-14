import { Body, Controller, Post, Route } from '@tsoa/runtime';
import { Readable } from './reexport';

@Route('ReexportedReadable')
export class ReexportedReadableController extends Controller {
  @Post()
  public async upload(@Body() body: Readable): Promise<void> {
    body.resume();
  }
}
