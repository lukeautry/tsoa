import { Controller, Get, Route } from '@tsoa/runtime';

export interface Account {
  id: string;
}

export interface TaggedAccount {
  kind: 'account';
  id: string;
}

export interface Other {
  name: string;
}

export interface Box<T> {
  value: T;
}

export enum Status {
  Active = 'active',
  Inactive = 'inactive',
}

/** @pattern ^a */
export type FirstId = string;

/** @pattern ^b */
export type SecondId = string;

export type AliasValue = {
  code: string;
};

export interface TreeNode {
  label: string;
  next?: TreeNode | Promise<TreeNode>;
}

export interface DuplicateUnionRefsModel {
  account: Account | Promise<Account>;
  reversed: Promise<Account> | Account;
  doublePromise: Promise<Promise<Account>> | Account;
  nullableAccount: Account | Promise<Account> | null;
  optionalAccount?: Account | Promise<Account>;
  taggedAccount: TaggedAccount | Promise<TaggedAccount>;
  withOther: Account | Promise<Account> | Other;
  otherFirst: Other | Account | Promise<Account>;
  aliasUnion: AliasValue | Promise<AliasValue>;
  enumUnion: Status | Promise<Status>;
  genericBox: Box<string> | Promise<Box<string>>;
  nestedArray: Array<Account | Promise<Account>>;
  // eslint-disable-next-line @typescript-eslint/no-duplicate-type-constituents
  distinctAliases: FirstId | SecondId;
  tree: TreeNode;
}

@Route('duplicate-union-refs')
export class DuplicateUnionRefsController extends Controller {
  @Get()
  public getModel(): DuplicateUnionRefsModel {
    return {} as DuplicateUnionRefsModel;
  }
}
