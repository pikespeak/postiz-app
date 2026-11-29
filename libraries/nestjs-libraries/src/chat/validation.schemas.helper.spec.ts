import 'reflect-metadata';
import { getValidationSchemas } from './validation.schemas.helper';
import '@gitroom/nestjs-libraries/dtos/posts/providers-settings/all.providers.settings';

describe('AI-label fields in the settings schemas', () => {
  const schemas = getValidationSchemas();

  it.each([
    ['YoutubeSettingsDto', 'containsSyntheticMedia'],
    ['InstagramDto', 'is_ai_generated'],
    ['FacebookDto', 'is_ai_generated'],
    ['TikTokDto', 'video_made_with_ai'],
    ['ThreadsDto', 'is_made_with_ai'],
  ])('%s documents %s', (dto, field) => {
    const property = (schemas[dto] as any)?.properties?.[field];
    expect(property).toBeDefined();
    expect(property.description).toMatch(/AI|synthetic/);
    expect((schemas[dto] as any).required || []).not.toContain(field);
  });
});
