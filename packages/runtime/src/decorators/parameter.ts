/**
 * Inject http Body
 *  @param {string} [name] properties name in body object
 *
 * A parameter typed as `Readable` (from `stream`) receives the raw request stream without parsing or validation.
 * Its media type defaults to `application/octet-stream`; use `@Consumes` to override it.
 * The type must be a direct reference to the `Readable` class of `stream` or `node:stream`, imported under any name; `stream.Readable` and unions are not recognised.
 * Only the `Readable` of `stream` / `node:stream` counts as a raw body. A `Readable` from another library (e.g. `readable-stream`) or your own interface is validated like any other model.
 * On express and koa, a body that a body parser already read is rejected with a field error named after the parameter (e.g. `fieldErrors[name]`); this includes
 * an empty request whose content type matches an installed parser.
 * express and koa apply no size limit. hapi applies `payload.maxBytes` only to a request that declares
 * `Content-Length`; a chunked upload is not counted.
 * An optional `Readable` body still receives a stream, empty when no bytes were sent.
 * A client that aborts the upload makes the read fail with an `aborted` error.
 */
export function Body(): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject value from body
 *
 * @param {string} [name] The name of the body parameter
 */
export function BodyProp(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject http request
 */
export function Request(): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject value from request
 *
 * @param {name} [name] The name of the request parameter
 */
export function RequestProp(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject value from Path
 *
 * @param {string} [name] The name of the path parameter
 */
export function Path(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject value from query string
 *
 * @param {string} [name] The name of the query parameter
 */
export function QueryParam(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject all query values in a single object
 */
export function QueryParams(): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject value from Http header
 *
 * @param {string} [name] The name of the header parameter
 */
export function Header(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Mark parameter as manually injected, which will not be generated
 */
export function Inject(): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject uploaded file
 *
 * @param {string} [name] The name of the uploaded file parameter
 */
export function UploadedFile(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject uploaded files
 *
 * @param {string} [name] The name of the uploaded files parameter
 */
export function UploadedFiles(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Inject uploaded files
 *
 * @param {string} [name] The name of the uploaded files parameter
 */
export function FormField(name?: string): ParameterDecorator {
  return () => {
    return;
  };
}

/**
 * Overrides the default media type of request body.
 * Can be used on specific method.
 * Can't be used on controller level.
 * For a `Readable` body the default is `application/octet-stream` instead of `application/json`.
 *
 * @link https://swagger.io/docs/specification/describing-request-body/
 */
export function Consumes(value: string): MethodDecorator {
  return () => {
    return;
  };
}
