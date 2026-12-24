import { Field, InputType } from '@nestjs/graphql';

import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PageLayoutTabLayoutMode } from 'twenty-shared/types';

import { IsPageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/is-page-layout-tab-position.decorator';
import {
  PageLayoutTabPositionScalarType,
  type PageLayoutTabPosition,
} from 'src/engine/metadata-modules/page-layout-tab/page-layout-tab-position.scalar';

@InputType()
export class UpdatePageLayoutTabInput {
  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  title?: string;

  @Field(() => PageLayoutTabPositionScalarType, { nullable: true })
  @IsPageLayoutTabPosition()
  @IsOptional()
  position?: PageLayoutTabPosition;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsOptional()
  icon?: string | null;

  @Field(() => PageLayoutTabLayoutMode, { nullable: true })
  @IsEnum(PageLayoutTabLayoutMode)
  @IsOptional()
  layoutMode?: PageLayoutTabLayoutMode;
}
