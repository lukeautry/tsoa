import { Body, Controller, Hidden, Post, Route } from '@tsoa/runtime';

export interface Page<T> {
  items: T[];
}

/** Returned by both the visible and the hidden method. */
export interface SharedResponse {
  nested: SharedNested;
}

export interface SharedNested {
  label: string;
}

export interface VisibleRequest {
  page: Page<VisibleItem>;
  choice: VisibleItem | VisibleOther;
  byKey: { [key: string]: VisibleValue };
  map: VisibleMap;
  status: VisibleStatus;
  alias: VisibleAlias;
}

export interface VisibleItem {
  name: string;
}

export interface VisibleOther {
  other: boolean;
}

export interface VisibleValue {
  count: number;
}

export interface VisibleMap {
  [key: string]: VisibleMapValue;
}

export interface VisibleMapValue {
  count: number;
}

export enum VisibleStatus {
  ON = 'on',
  OFF = 'off',
}

export type VisibleAlias = { flag: boolean };

export interface HiddenOnlyRequest {
  page: Page<HiddenOnlyItem>;
  choice: HiddenOnlyItem | HiddenOnlyOther;
  byKey: { [key: string]: HiddenOnlyValue };
  map: HiddenOnlyMap;
  status: HiddenOnlyStatus;
  alias: HiddenOnlyAlias;
  shared: SharedNested;
}

export interface HiddenOnlyItem {
  name: string;
}

export interface HiddenOnlyOther {
  other: boolean;
}

export interface HiddenOnlyValue {
  count: number;
}

export interface HiddenOnlyMap {
  [key: string]: HiddenOnlyMapValue;
}

export interface HiddenOnlyMapValue {
  count: number;
}

export enum HiddenOnlyStatus {
  ON = 'on',
  OFF = 'off',
}

export type HiddenOnlyAlias = { flag: boolean };

@Route('HiddenMethodModels')
export class HiddenMethodModelsController extends Controller {
  @Post('visible')
  public async visible(@Body() _body: VisibleRequest): Promise<SharedResponse> {
    return { nested: { label: 'visible' } };
  }

  @Post('hidden')
  @Hidden()
  public async hidden(@Body() _body: HiddenOnlyRequest): Promise<SharedResponse> {
    return { nested: { label: 'hidden' } };
  }
}
