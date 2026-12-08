import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class SaveCustomBuiltInProviderInput {
  @Field(() => String, { nullable: true })
  providerKey?: string | null;

  @Field(() => String)
  providerType: string;

  @Field(() => String)
  label: string;

  @Field(() => String, { nullable: true })
  apiKey?: string | null;

  @Field(() => String, { nullable: true })
  baseUrl?: string | null;

  @Field(() => String, { nullable: true })
  region?: string | null;

  @Field(() => String, { nullable: true })
  modelsDevProvider?: string | null;

  @Field(() => [String])
  models: string[];
}
