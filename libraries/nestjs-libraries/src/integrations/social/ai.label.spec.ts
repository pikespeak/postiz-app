import 'reflect-metadata';
import { Integration } from '@prisma/client';
import { AI_LABEL_SETTING_TITLE } from './social.integrations.interface';
import { YoutubeProvider } from './youtube.provider';
import { TiktokProvider } from './tiktok.provider';
import { TiktokBusinessProvider } from './tiktok.business.provider';
import { InstagramProvider } from './instagram.provider';
import { InstagramStandaloneProvider } from './instagram.standalone.provider';
import { FacebookProvider } from './facebook.provider';
import { ThreadsProvider } from './threads.provider';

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
  ['instagram', new InstagramProvider()],
  ['instagram-standalone', new InstagramStandaloneProvider()],
  ['facebook', new FacebookProvider()],
  ['threads', new ThreadsProvider()],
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

// value on the post, channel default, expected label
const metaCases: [boolean | undefined, boolean | undefined, boolean][] = [
  [true, false, true],
  [false, true, false],
  [undefined, true, true],
  [undefined, false, false],
  [undefined, undefined, false],
];

const mockFetch = (provider: any, json: any = { id: 'container' }) =>
  jest
    .spyOn(provider, 'fetch')
    .mockResolvedValue({ json: async () => json } as Response);

describe('Instagram is_ai_generated', () => {
  const media = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      path: `https://example.com/${i}.mp4`,
      type: 'video',
    }));

  it.each(metaCases)(
    'reel: post value %p on a channel with default %p labels %p',
    async (value, channelDefault, expected) => {
      const provider = new InstagramProvider();
      const fetch = mockFetch(provider);
      await provider.postPending(
        'ig',
        'token',
        [
          {
            ...videoPost({
              post_type: 'post',
              ...(value === undefined ? {} : { is_ai_generated: value }),
            }),
            media: media(1),
          },
        ] as any,
        channel(channelDefault)
      );
      expect(String(fetch.mock.calls[0][0]).includes('is_ai_generated=true')).toBe(
        expected
      );
    }
  );

  it('carousel: labels the carousel container, never the children', async () => {
    const provider = new InstagramProvider();
    const fetch = mockFetch(provider);
    const [response] = await provider.postPending(
      'ig',
      'token',
      [{ ...videoPost({ post_type: 'post' }), media: media(2) }] as any,
      channel(true)
    );
    expect(
      fetch.mock.calls.some(([url]) => String(url).includes('is_ai_generated'))
    ).toBe(false);
    expect(response.pendingData.isAiGenerated).toBe(true);

    fetch.mockClear();
    await provider.finalizePost(
      'token',
      { ...response.pendingData, carouselId: undefined },
      { ...channel(true), internalId: 'ig' } as Integration
    );
    expect(String(fetch.mock.calls[0][0])).toContain('media_type=CAROUSEL');
    expect(String(fetch.mock.calls[0][0])).toContain('is_ai_generated=true');
  });
});

describe('Facebook is_ai_generated', () => {
  it.each(metaCases)(
    'video: post value %p on a channel with default %p labels %p',
    async (value, channelDefault, expected) => {
      const provider = new FacebookProvider();
      const fetch = mockFetch(provider, { id: 'video', permalink_url: '' });
      await provider.postPending(
        'page',
        'token',
        [
          videoPost({
            post_type: 'post',
            ...(value === undefined ? {} : { is_ai_generated: value }),
          }),
        ] as any,
        channel(channelDefault)
      );
      const body = JSON.parse(fetch.mock.calls[0][1]!.body as string);
      expect(body.is_ai_generated === true).toBe(expected);
      // only sent when true, so unlabeled uploads keep their old request
      expect('is_ai_generated' in body).toBe(expected);
    }
  );

  it('photo post: never sends the flag', async () => {
    const provider = new FacebookProvider();
    const fetch = mockFetch(provider, { id: 'photo', post_id: 'post' });
    await provider
      .postPending(
        'page',
        'token',
        [
          {
            ...videoPost({ post_type: 'post', is_ai_generated: true }),
            media: [{ path: 'https://example.com/a.jpg' }],
          },
        ] as any,
        channel(true)
      )
      .catch(() => undefined);
    expect(
      fetch.mock.calls.some(([url, init]) =>
        `${url} ${init?.body ?? ''}`.includes('is_ai_generated')
      )
    ).toBe(false);
  });
});

describe('posts already pending at deploy time', () => {
  it('Instagram carousel without the stored flag stays unlabeled', async () => {
    const provider = new InstagramProvider();
    const fetch = mockFetch(provider);
    await provider.finalizePost(
      'token',
      {
        type: 'graph.facebook.com',
        postType: 'carousel',
        containers: ['a', 'b'],
        message: 'caption',
      },
      { ...channel(true), internalId: 'ig' } as Integration
    );
    expect(String(fetch.mock.calls[0][0])).not.toContain('is_ai_generated');
  });

  it('Threads carousel without the stored flag stays unlabeled', async () => {
    const provider = new ThreadsProvider();
    const fetch = mockFetch(provider);
    await provider.finalizePost(
      'token',
      { step: 'children', childIds: ['a', 'b'], message: 'caption' },
      { ...channel(true), internalId: 'user' } as Integration
    );
    expect(String(fetch.mock.calls[0][0])).not.toContain('is_made_with_ai');
  });
});

describe('Threads is_made_with_ai', () => {
  const settings = (value?: boolean) =>
    value === undefined ? {} : { is_made_with_ai: value };

  it.each(metaCases)(
    'video: post value %p on a channel with default %p labels %p',
    async (value, channelDefault, expected) => {
      const provider = new ThreadsProvider();
      const fetch = mockFetch(provider);
      await provider.postPending(
        'user',
        'token',
        [videoPost(settings(value))] as any,
        channel(channelDefault)
      );
      expect(String(fetch.mock.calls[0][0]).includes('is_made_with_ai=true')).toBe(
        expected
      );
    }
  );

  it.each(metaCases)(
    'text: post value %p on a channel with default %p labels %p',
    async (value, channelDefault, expected) => {
      const provider = new ThreadsProvider();
      const fetch = mockFetch(provider);
      await provider.postPending(
        'user',
        'token',
        [{ ...videoPost(settings(value)), media: [] }] as any,
        channel(channelDefault)
      );
      const form = fetch.mock.calls[0][1]!.body as FormData;
      expect(form.get('is_made_with_ai') === 'true').toBe(expected);
    }
  );

  it('carousel: labels the carousel container, never the children', async () => {
    const provider = new ThreadsProvider();
    const fetch = mockFetch(provider);
    const [response] = await provider.postPending(
      'user',
      'token',
      [
        {
          ...videoPost({}),
          media: [
            { path: 'https://example.com/a.jpg' },
            { path: 'https://example.com/b.jpg' },
          ],
        },
      ] as any,
      channel(true)
    );
    expect(
      fetch.mock.calls.some(([url]) => String(url).includes('is_made_with_ai'))
    ).toBe(false);

    fetch.mockClear();
    await provider.finalizePost('token', response.pendingData, {
      ...channel(true),
      internalId: 'user',
    } as Integration);
    expect(String(fetch.mock.calls[0][0])).toContain('media_type=CAROUSEL');
    expect(String(fetch.mock.calls[0][0])).toContain('is_made_with_ai=true');
  });
});
