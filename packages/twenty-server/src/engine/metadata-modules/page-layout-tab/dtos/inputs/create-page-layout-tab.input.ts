import { Field, InputType } from '@nestjs/graphql';

import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { PageLayoutTabLayoutMode } from 'twenty-shared/types';

import { UUIDScalarType } from 'src/engine/api/graphql/workspace-schema-builder/graphql-types/scalars';
import { IsPageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/is-page-layout-tab-position.decorator';
import {
  PageLayoutTabPositionScalarType,
  type PageLayoutTabPosition,
} from 'src/engine/metadata-modules/page-layout-tab/page-layout-tab-position.scalar';

@InputType()
export class CreatePageLayoutTabInput {
  @Field({ nullable: false })
  @IsString()
  @IsNotEmpty()
  title: string;

  @Field(() => PageLayoutTabPositionScalarType, { nullable: true })
  @IsPageLayoutTabPosition()
  @IsOptional()
  position?: PageLayoutTabPosition;

  @Field(() => UUIDScalarType, { nullable: false })
  @IsUUID()
  @IsNotEmpty()
  pageLayoutId: string;

  @Field(() => PageLayoutTabLayoutMode, {
    nullable: true,
    defaultValue: PageLayoutTabLayoutMode.GRID,
  })
  @IsEnum(PageLayoutTabLayoutMode)
  @IsOptional()
  layoutMode?: PageLayoutTabLayoutMode;
}
