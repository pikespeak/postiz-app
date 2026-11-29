import { SocialAbstract } from './social.abstract';

class WithDefaults extends SocialAbstract {
  identifier = 'with-defaults';
  defaultAdditionalSettings = [
    {
      title: 'Default A',
      description: 'A',
      type: 'checkbox' as const,
      value: false,
    },
  ];

  value(additionalSettings: string | null | undefined, title: string) {
    return this.additionalSettingValue({ additionalSettings }, title);
  }
}

class WithoutDefaults extends SocialAbstract {
  identifier = 'without-defaults';
}

describe('withDefaultAdditionalSettings', () => {
  const provider = new WithDefaults();

  it('appends defaults a channel does not have stored', () => {
    expect(JSON.parse(provider.withDefaultAdditionalSettings('[]'))).toEqual([
      { title: 'Default A', description: 'A', type: 'checkbox', value: false },
    ]);
  });

  it('keeps the stored value over the default', () => {
    const stored = JSON.stringify([
      { title: 'Default A', description: 'A', type: 'checkbox', value: true },
      { title: 'Other', description: 'O', type: 'text', value: 'x' },
    ]);
    expect(JSON.parse(provider.withDefaultAdditionalSettings(stored))).toEqual(
      JSON.parse(stored)
    );
  });

  it.each([null, undefined, '', 'not json', '{}'])(
    'falls back to the defaults for stored value %p',
    (stored) => {
      expect(
        JSON.parse(provider.withDefaultAdditionalSettings(stored))
      ).toHaveLength(1);
    }
  );

  it('returns the stored value unchanged when the provider has no defaults', () => {
    const provider = new WithoutDefaults();
    expect(provider.withDefaultAdditionalSettings('not json')).toBe('not json');
    expect(provider.withDefaultAdditionalSettings(null)).toBe('[]');
  });
});

describe('additionalSettingValue', () => {
  const provider = new WithDefaults();

  it('reads the stored value by title', () => {
    expect(
      provider.value(
        JSON.stringify([{ title: 'Default A', value: true }]),
        'Default A'
      )
    ).toBe(true);
  });

  it('falls back to the default value', () => {
    expect(provider.value('[]', 'Default A')).toBe(false);
  });

  it('returns undefined for an unknown title', () => {
    expect(provider.value('[]', 'Missing')).toBeUndefined();
  });
});
