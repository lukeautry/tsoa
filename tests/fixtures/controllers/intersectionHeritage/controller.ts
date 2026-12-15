import { Body, Post, Route } from '@tsoa/runtime';

interface Assessment {
  results?: string[];
}

type Entity = Assessment & { active: boolean };
type RenamedEntity = Entity;
type Flagged<T> = T & { flag: number };

interface ExtendsIntersection extends Entity {
  firstName: string;
}

interface ExtendsAliasOfIntersection extends RenamedEntity {
  firstName: string;
}

interface ExtendsGenericIntersection extends Flagged<Assessment> {
  firstName: string;
}

interface ExtendsOverlappingIntersection extends Flagged<{ flag?: number; note?: string }> {
  firstName: string;
}

@Route('intersection-heritage')
export class IntersectionHeritageController {
  @Post('direct')
  public direct(@Body() body: ExtendsIntersection): void {
    return;
  }

  @Post('alias')
  public alias(@Body() body: ExtendsAliasOfIntersection): void {
    return;
  }

  @Post('generic')
  public generic(@Body() body: ExtendsGenericIntersection): void {
    return;
  }

  @Post('overlapping')
  public overlapping(@Body() body: ExtendsOverlappingIntersection): void {
    return;
  }
}
