import 'reflect-metadata';
// file-type is ESM-only and only needed by uploads, not by this service
jest.mock('file-type', () => ({}));
// the manager is passed in as a mock; skip loading every provider module
jest.mock('@gitroom/nestjs-libraries/integrations/integration.manager', () => ({
  IntegrationManager: class {},
}));
import { HttpException } from '@nestjs/common';
import { IntegrationService } from './integration.service';
import { YoutubeProvider } from '@gitroom/nestjs-libraries/integrations/social/youtube.provider';
import { AI_LABEL_SETTING_TITLE } from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';

const setup = (
  stored: { providerIdentifier: string; additionalSettings: string } | null
) => {
  const repository = {
    getProviderSettings: jest.fn().mockResolvedValue(stored),
    updateProviderSettings: jest.fn().mockResolvedValue({ id: 'channel' }),
  };
  const youtube = new YoutubeProvider();
  const manager = { getSocialIntegration: jest.fn().mockReturnValue(youtube) };
  const service = new IntegrationService(
    repository as any,
    {} as any,
    manager as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any
  );
  return { service, repository, youtube };
};

describe('IntegrationService channel settings', () => {
  it('lists the provider defaults for a channel connected earlier', async () => {
    const { service } = setup({
      providerIdentifier: 'youtube',
      additionalSettings: '[]',
    });
    expect(await service.getProviderSettings('org', 'channel')).toEqual([
      expect.objectContaining({
        title: AI_LABEL_SETTING_TITLE,
        type: 'checkbox',
        value: false,
      }),
    ]);
  });

  it('returns 404 for an unknown channel', async () => {
    const { service } = setup(null);
    await expect(
      service.getProviderSettings('org', 'missing')
    ).rejects.toMatchObject({ status: 404 });
  });

  it('changes the value and stores the full list', async () => {
    const { service, repository } = setup({
      providerIdentifier: 'youtube',
      additionalSettings: '[]',
    });
    const result = await service.updateProviderSettingValues('org', 'channel', [
      { title: AI_LABEL_SETTING_TITLE, value: true },
    ]);
    expect(result[0].value).toBe(true);
    const [org, id, stored] = repository.updateProviderSettings.mock.calls[0];
    expect([org, id]).toEqual(['org', 'channel']);
    expect(JSON.parse(stored)).toEqual([
      expect.objectContaining({ title: AI_LABEL_SETTING_TITLE, value: true }),
    ]);
  });

  it.each([
    [[{ title: 'Unknown', value: true }], 'Unknown setting "Unknown"'],
    [
      [{ title: AI_LABEL_SETTING_TITLE, value: 'yes' }],
      `Invalid value for "${AI_LABEL_SETTING_TITLE}"`,
    ],
  ])('rejects %j without saving', async (values, message) => {
    const { service, repository } = setup({
      providerIdentifier: 'youtube',
      additionalSettings: '[]',
    });
    const error = await service
      .updateProviderSettingValues('org', 'channel', values as any)
      .catch((err) => err);
    expect(error).toBeInstanceOf(HttpException);
    expect(error.getStatus()).toBe(400);
    expect(error.message).toBe(message);
    expect(repository.updateProviderSettings).not.toHaveBeenCalled();
  });

  it('ignores a stored regex and never fails on an invalid one', async () => {
    const { service } = setup({
      providerIdentifier: 'youtube',
      additionalSettings: JSON.stringify([
        { title: 'Code', description: '', type: 'text', value: '', regex: '(' },
      ]),
    });
    expect(
      (
        await service.updateProviderSettingValues('org', 'channel', [
          { title: 'Code', value: 'anything' },
        ])
      ).find((p) => p.title === 'Code')?.value
    ).toBe('anything');
  });

  it('checks text values against the provider regex', async () => {
    const { service, youtube } = setup({
      providerIdentifier: 'youtube',
      additionalSettings: '[]',
    });
    youtube.defaultAdditionalSettings = [
      { title: 'Code', description: '', type: 'text', value: '', regex: '^[a-z]+$' },
    ];
    await expect(
      service.updateProviderSettingValues('org', 'channel', [
        { title: 'Code', value: 'ABC' },
      ])
    ).rejects.toMatchObject({ status: 400 });
    expect(
      (
        await service.updateProviderSettingValues('org', 'channel', [
          { title: 'Code', value: 'abc' },
        ])
      ).find((p) => p.title === 'Code')?.value
    ).toBe('abc');
  });
});
