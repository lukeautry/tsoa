import { Middlewares as GenericMiddlewares, Get, Route } from '@tsoa/runtime';

import type { NextFunction as ExpressNextFunction, Request as ExpressRequest, Response as ExpressResponse, RequestHandler } from 'express';

function Middlewares(...mws: Array<RequestHandler | (() => Promise<RequestHandler>)>) {
  return GenericMiddlewares(...mws);
}

const middlewaresState: Record<string, boolean> = {};

export function stateOf(key: string): boolean | undefined {
  return middlewaresState[key];
}

function testMiddleware(key: string) {
  return async (req: ExpressRequest, res: ExpressResponse, next: ExpressNextFunction) => {
    middlewaresState[key] = true;
    next();
  };
}

function rejectingMiddleware(message: string, status: number) {
  return async (_req: ExpressRequest, _res: ExpressResponse, _next: ExpressNextFunction) => {
    throw Object.assign(new Error(message), { status });
  };
}

function rejectingWithoutReasonMiddleware() {
  // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- a rejection with no reason is the case under test
  return (_req: ExpressRequest, _res: ExpressResponse, _next: ExpressNextFunction) => Promise.reject(undefined);
}

@GenericMiddlewares<RequestHandler>(testMiddleware('route'))
@Route('MiddlewareTestExpress')
export class MiddlewareExpressController {
  @Middlewares(testMiddleware('test1'), testMiddleware('test2'))
  @Get('/test1')
  public async test1(): Promise<void> {
    return;
  }

  @Middlewares(rejectingMiddleware('rejected by async middleware', 401))
  @Get('/asyncError')
  public async asyncError(): Promise<void> {
    return;
  }

  @Middlewares(rejectingWithoutReasonMiddleware())
  @Get('/asyncRejectionWithoutReason')
  public async asyncRejectionWithoutReason(): Promise<void> {
    return;
  }
}
