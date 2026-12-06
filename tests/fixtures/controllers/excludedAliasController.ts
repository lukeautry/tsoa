import { Controller, Get, Route } from '@tsoa/runtime';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type SecuritySeverity = Exclude<Severity, 'low'>;

@Route('ExcludedAlias')
export class ExcludedAliasController extends Controller {
  @Get()
  public async getSeverity(): Promise<SecuritySeverity> {
    return 'high';
  }
}
