import { Body, Controller, Post, Route } from '@tsoa/runtime';

/**
 * @pattern ^[a-z]+-[0-9]+$ The pseudonym is only allowed to consist of lower case characters
 * @example "abcd-1234"
 */
export type Pseudonym = string;

export interface ParticipantDto {
  pseudonym: Pseudonym;
  study: string;
  studyCenter: string | null;
  /** @isInt */
  examinationWave: number | null;
}

export type CreateParticipantRequestDto = Partial<Pick<ParticipantDto, 'pseudonym' | 'studyCenter' | 'examinationWave'>>;

interface CompatibilityBody {
  original: Pick<ParticipantDto, 'pseudonym'>;
  optional: { pseudonym?: Pseudonym };
  mappedNumber: { [K in keyof ParticipantDto]?: number };
  nullable: Partial<{ value: string | null }>;
  explicitUndefined: Partial<{ value: string | undefined }>;
  required: Required<Partial<Pick<ParticipantDto, 'pseudonym'>>>;
}

@Route('MappedAliasValidators')
export class MappedAliasValidatorsController extends Controller {
  @Post()
  public async postParticipant(@Body() participant: CreateParticipantRequestDto): Promise<CreateParticipantRequestDto> {
    return participant;
  }

  @Post('controls')
  public async postControls(@Body() body: CompatibilityBody): Promise<CompatibilityBody> {
    return body;
  }
}
