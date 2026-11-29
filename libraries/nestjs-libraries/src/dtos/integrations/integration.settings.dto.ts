import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDefined,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

export class IntegrationSettingValueDto {
  @IsDefined()
  @IsString()
  @JSONSchema({
    description:
      'Title of an existing channel setting, as returned by the settings endpoint',
  })
  title: string;

  @IsDefined()
  @ValidateIf((o) => typeof o.value === 'string')
  @MaxLength(1000)
  @JSONSchema({
    description:
      'New value: a boolean for checkbox settings, a string for text settings',
  })
  value: boolean | string;
}

export class UpdateIntegrationSettingsDto {
  @IsDefined()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => IntegrationSettingValueDto)
  settings: IntegrationSettingValueDto[];
}
