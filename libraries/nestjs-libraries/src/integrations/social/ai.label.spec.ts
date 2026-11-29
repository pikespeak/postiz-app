import 'reflect-metadata';
import { Integration } from '@prisma/client';
import { AI_LABEL_SETTING_TITLE } from './social.integrations.interface';
import { YoutubeProvider } from './youtube.provider';
import { TiktokProvider } from './tiktok.provider';
import { TiktokBusinessProvider } from './tiktok.business.provider';

const channel = (aiLabel?: boolean) =>
  ({
    additionalSettings: JSON.stringify(
      aiLabel === undefined
        ? []
        : [{ title: AI_LABEL_SETTING_TITLE, type: 'checkbox', value: aiLabel }]
    ),
  } as Integration);

const videoPost = (settings: any) => ({
  id: 'post',
  message: 'caption',
  settings,
  media: [{ path: 'https://example.com/video.mp4', type: 'video' }],
});

describe.each([
  ['youtube', new YoutubeProvider()],
  ['tiktok', new TiktokProvider()],
  ['tiktok-business', new TiktokBusinessProvider()],
])('%s channel setting', (_, provider) => {
  it('offers the AI-label default, off, to channels connected earlier', () => {
    expect(JSON.parse(provider.withDefaultAdditionalSettings('[]'))).toEqual([
      expect.objectContaining({
        title: AI_LABEL_SETTING_TITLE,
        type: 'checkbox',
        value: false,
      }),
    ]);
  });
});

describe('YouTube containsSyntheticMedia', () => {
  const upload = async (settings: any, integration: Integration) => {
    const provider = new YoutubeProvider();
    jest
      .spyOn(provider as any, 'youtubeMediaSize')
      .mockResolvedValue(1000);
    const fetch = jest.spyOn(provider, 'fetch').mockResolvedValue({
      headers: new Headers({ location: 'https://upload.example.com' }),
    } as Response);
    await provider.postPending(
      'channel',
      'token',
      [videoPost({ title: 'Title', type: 'public', ...settings })] as any,
      integration
    );
    return JSON.parse(fetch.mock.calls[0][1]!.body as string).status
      .containsSyntheticMedia;
  };

  it.each([
    ['yes', false, true],
    ['no', true, false],
    [undefined, true, true],
    [undefined, false, false],
    [undefined, undefined, false],
  ])(
    'post value %p on a channel with default %p sends %p',
    async (value, channelDefault, expected) => {
      expect(
        await upload(
          value ? { containsSyntheticMedia: value } : {},
          channel(channelDefault)
        )
      ).toBe(expected);
    }
  );
});

describe('TikTok AI-generated flag', () => {
  const settings = (video_made_with_ai?: boolean) => ({
    content_posting_method: 'DIRECT_POST',
    privacy_level: 'PUBLIC_TO_EVERYONE',
    ...(video_made_with_ai === undefined ? {} : { video_made_with_ai }),
  });

  const cases: [boolean | undefined, boolean | undefined, boolean][] = [
    [true, false, true],
    [false, true, false],
    [undefined, true, true],
    [undefined, false, false],
    [undefined, undefined, false],
  ];

  it.each(cases)(
    'tiktok: post value %p on a channel with default %p sends is_aigc %p',
    (value, channelDefault, expected) => {
      const body = (new TiktokProvider() as any).buildTikokPostInfoBody(
        videoPost(settings(value)),
        channel(channelDefault)
      );
      expect(body.post_info.is_aigc).toBe(expected);
    }
  );

  it.each(cases)(
    'tiktok-business: post value %p on a channel with default %p sends is_ai_generated %p',
    (value, channelDefault, expected) => {
      const body = (new TiktokBusinessProvider() as any).buildVideoBody(
        'business',
        videoPost(settings(value)),
        channel(channelDefault)
      );
      expect(body.post_info.is_ai_generated).toBe(expected);
    }
  );
});
