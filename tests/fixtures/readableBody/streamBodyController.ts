import { Readable } from 'stream';
import { Body, Controller, Post, Route } from '@tsoa/runtime';

@Route('StreamBody')
export class StreamBodyController extends Controller {
  @Post('Stream')
  public async fromStream(@Body() body: Readable): Promise<void> {
    body.resume();
  }
}
