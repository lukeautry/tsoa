import { Readable } from 'node:stream';
import { Body, Controller, Post, Route } from '@tsoa/runtime';

@Route('NodeStreamBody')
export class NodeStreamController extends Controller {
  @Post()
  public async upload(@Body() body: Readable): Promise<void> {
    body.resume();
  }
}
