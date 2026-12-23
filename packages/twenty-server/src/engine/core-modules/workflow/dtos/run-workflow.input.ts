import { Field, InputType } from '@nestjs/graphql';

import { IsUUID } from 'class-validator';
import graphqlTypeJson from 'graphql-type-json';

import { UUIDScalarType } from 'src/engine/api/graphql/workspace-schema-builder/graphql-types/scalars';

@InputType()
export class RunWorkflowInput {
  @Field(() => UUIDScalarType)
  @IsUUID()
  workflowUniversalIdentifier: string;

  @Field(() => graphqlTypeJson, { nullable: true })
  payload?: object | null;
}
