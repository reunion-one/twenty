import { Field, InputType } from '@nestjs/graphql';

import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { PageLayoutTabLayoutMode } from 'twenty-shared/types';

import { UUIDScalarType } from 'src/engine/api/graphql/workspace-schema-builder/graphql-types/scalars';
import { UpdatePageLayoutWidgetWithIdInput } from 'src/engine/metadata-modules/page-layout-widget/dtos/inputs/update-page-layout-widget-with-id.input';
import { IsPageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/is-page-layout-tab-position.decorator';
import {
  PageLayoutTabPositionScalarType,
  type PageLayoutTabPosition,
} from 'src/engine/metadata-modules/page-layout-tab/page-layout-tab-position.scalar';

@InputType()
export class UpdatePageLayoutTabWithWidgetsInput {
  @Field(() => UUIDScalarType)
  @IsUUID()
  id: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  title: string;

  @Field(() => PageLayoutTabPositionScalarType)
  @IsPageLayoutTabPosition()
  @IsNotEmpty()
  position: PageLayoutTabPosition;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsOptional()
  icon?: string | null;

  @Field(() => PageLayoutTabLayoutMode, {
    nullable: true,
    defaultValue: PageLayoutTabLayoutMode.GRID,
  })
  @IsEnum(PageLayoutTabLayoutMode)
  @IsOptional()
  layoutMode?: PageLayoutTabLayoutMode;

  @Field(() => [UpdatePageLayoutWidgetWithIdInput])
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdatePageLayoutWidgetWithIdInput)
  @IsNotEmpty()
  widgets: UpdatePageLayoutWidgetWithIdInput[];
}
