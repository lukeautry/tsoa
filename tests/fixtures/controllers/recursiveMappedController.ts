import { Controller, Get, Route } from '@tsoa/runtime';

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

export interface Tree {
  name: string;
  children?: Tree;
}

export interface Tree2 {
  name: string;
  children: Array<Partial<Tree2>>;
}

@Route('RecursiveMapped')
export class RecursiveMappedController extends Controller {
  @Get('tree')
  public async getTree(): Promise<DeepPartial<Tree>> {
    return {};
  }

  @Get('tree2')
  public async getTree2(): Promise<Tree2> {
    return { name: 'a', children: [] };
  }
}
