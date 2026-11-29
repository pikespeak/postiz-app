import { AgentToolInterface } from '@gitroom/nestjs-libraries/chat/agent.tool.interface';
import { createTool } from '@mastra/core/tools';
import { Injectable } from '@nestjs/common';
import { IntegrationService } from '@gitroom/nestjs-libraries/database/prisma/integrations/integration.service';
import z from 'zod';
import { checkAuth } from '@gitroom/nestjs-libraries/chat/auth.context';

@Injectable()
export class IntegrationSettingsTool implements AgentToolInterface {
  constructor(private _integrationService: IntegrationService) {}
  name = 'integrationSettings';

  run() {
    return createTool({
      id: 'integrationSettings',
      description: `List the settings for a channel (integration), as shown under "Additional Settings" in the channel menu. For example, "AI-generated content" sets the channel's default value for the platform's AI label on new posts. Use the integrationSettingsUpdate tool to change a value.`,
      inputSchema: z.object({
        id: z
          .string()
          .describe('The channel id, taken from the integrationList tool'),
      }),
      mcp: {
        annotations: {
          title: 'List Channel Settings',
          readOnlyHint: true,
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
              description: z.string(),
              type: z.string(),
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
              await this._integrationService.getProviderSettings(
                organizationId,
                inputData.id
              )
            ).map((p) => ({
              title: p.title,
              description: p.description,
              type: p.type,
              value: p.value,
            })),
          };
        } catch (err: any) {
          return {
            output: {
              errors: err?.message || 'Failed to load the channel settings',
            },
          };
        }
      },
    });
  }
}
