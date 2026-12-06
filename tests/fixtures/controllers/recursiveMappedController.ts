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

export type Wrap<T> = Exclude<T, undefined>;

export interface Node1 {
  name: string;
  child?: Wrap<Node1>;
}

export type Node2 = { name: string; child?: Exclude<Node2, undefined> };

export interface Base {
  id: string;
}

export type Node3 = Base & { child?: Exclude<Node3, undefined> };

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

  @Get('node1')
  public async getNode1(): Promise<Node1> {
    return { name: 'a' };
  }

  @Get('node2')
  public async getNode2(): Promise<Node2> {
    return { name: 'a' };
  }

  @Get('node3')
  public async getNode3(): Promise<Node3> {
    return { id: 'a' };
  }
}
