import { IsBoolean, IsOptional } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

export class ThreadsDto {
  @IsOptional()
  @IsBoolean()
  @JSONSchema({
    description:
      "Adds the Threads AI info label (is_made_with_ai). Without it the channel's AI-label default is used",
  })
  is_made_with_ai?: boolean;
}
