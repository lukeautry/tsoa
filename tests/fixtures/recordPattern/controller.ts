import { Body, Controller, Post, Route } from '@tsoa/runtime';

/**
 * @pattern ^(?!-)[A-Za-z0-9-]+([\-\.]{1}[a-z0-9]+)*\.[A-Za-z]{2,6}$ Should be a valid site domain.
 */
export type Domain = string;

export type DomainRecord = Record<Domain, string>;

export type DomainLiteral = { [key: Domain]: string };

export interface DomainIndex {
  [key: Domain]: string;
}

/**
 * @minLength 2
 * @maxLength 10
 */
export type EnvKey = string;

export type EnvRecord = Record<EnvKey, string>;

export interface RecordPatternBody {
  record: DomainRecord;
  inlineRecord: DomainLiteral;
  interfaceRecord: DomainIndex;
  envRecord: EnvRecord;
  siteDomain: Domain;
}

@Route('/record-pattern')
export class RecordPatternController extends Controller {
  @Post('/')
  public async readPage(@Body() requestBody: RecordPatternBody): Promise<RecordPatternBody> {
    return requestBody;
  }
}
