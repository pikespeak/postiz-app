import { AgentToolInterface } from '@gitroom/nestjs-libraries/chat/agent.tool.interface';
import { createTool } from '@mastra/core/tools';
import { Injectable } from '@nestjs/common';
import { IntegrationService } from '@gitroom/nestjs-libraries/database/prisma/integrations/integration.service';
import z from 'zod';
import { checkAuth } from '@gitroom/nestjs-libraries/chat/auth.context';

@Injectable()
export class IntegrationSettingsUpdateTool implements AgentToolInterface {
  constructor(private _integrationService: IntegrationService) {}
  name = 'integrationSettingsUpdate';

  run() {
    return createTool({
      id: 'integrationSettingsUpdate',
      description: `Update the values of existing settings for a channel (integration). Only settings listed by the integrationSettings tool can be updated; new settings cannot be created. Checkbox settings accept boolean values; text settings accept strings.
If validation fails, the result contains output.errors describing what to fix.`,
      inputSchema: z.object({
        id: z
          .string()
          .describe('The channel id, taken from the integrationList tool'),
        settings: z
          .array(
            z.object({
              title: z
                .string()
                .describe(
                  'Title of the setting, exactly as the integrationSettings tool returns it'
                ),
              value: z
                .union([z.boolean(), z.string()])
                .describe(
                  'New value: boolean for checkbox settings, string for text settings'
                ),
            })
          )
          .min(1),
      }),
      mcp: {
        annotations: {
          title: 'Update Channel Settings',
          readOnlyHint: false,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
      },
      outputSchema: z.object({
        output: z
          .array(
            z.object({
              title: z.string(),
              value: z.any(),
            })
          )
          .or(z.object({ errors: z.string() })),
      }),
      execute: async (inputData, context) => {
        checkAuth(inputData, context);
        const organizationId = JSON.parse(
          (context?.requestContext as any)?.get('organization') as string
        ).id;

        try {
          return {
            output: (
              await this._integrationService.updateProviderSettingValues(
                organizationId,
                inputData.id,
                inputData.settings
              )
            ).map((p) => ({ title: p.title, value: p.value })),
          };
        } catch (err: any) {
          return {
            output: {
              errors: err?.message || 'Failed to update the channel settings',
            },
          };
        }
      },
    });
  }
}
