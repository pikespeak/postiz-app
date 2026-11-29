import {
  countLength,
  shortenToLimit,
  textSlicer,
  weightedLength,
} from './count.length';

describe('countLength', () => {
  it('uses the plain string length for generic providers', () => {
    expect(countLength('linkedin', 'hello')).toBe(5);
  });

  it('counts Unicode characters for threads', () => {
    expect(countLength('threads', 'ü')).toBe(1);
    expect(countLength('threads', '😀')).toBe(1);
  });

  it('uses the weighted twitter length for x', () => {
    expect(countLength('x', 'a'.repeat(10))).toBe(10);
    expect(countLength('x', 'https://example.com/a/very/long/path')).toBe(23);
  });
});

describe('weightedLength', () => {
  it('weights CJK characters double', () => {
    expect(weightedLength('日本')).toBe(4);
  });
});

describe('textSlicer', () => {
  it('returns the requested end for non-x providers', () => {
    expect(textSlicer('linkedin', 10, 'a'.repeat(50))).toEqual({
      start: 0,
      end: 10,
    });
  });

  it('keeps the requested end when the text fits on x', () => {
    expect(textSlicer('x', 280, 'short')).toEqual({ start: 0, end: 280 });
  });

  it('cuts after the last character that fits when the text is too long for x', () => {
    const text = 'a'.repeat(10);
    const { start, end } = textSlicer('x', 5, text);
    expect(text.slice(start, end)).toBe('aaaaa');
  });

  it('never splits an emoji when cutting for x', () => {
    const text = 'a😀😀😀';
    const { start, end } = textSlicer('x', 5, text);
    expect(text.slice(start, end)).toBe('a😀😀');
  });

  it('keeps an empty text empty on x', () => {
    const { start, end } = textSlicer('x', 5, '');
    expect(''.slice(start, end)).toBe('');
  });
});

describe('shortenToLimit', () => {
  // the editor writes <p dir="auto">
  const html = (...paragraphs: string[]) =>
    paragraphs.map((p) => `<p dir="auto">${p}</p>`).join('');

  it('leaves a post that fits unchanged', () => {
    const post = html('Hello', '', '#a #b');
    expect(shortenToLimit('threads', post, 500)).toBe(post);
  });

  it('removes trailing hashtags one by one until it fits', () => {
    const post = html('Hello world', '', '#one #two #three');
    // "Hello world\n\n#one #two" is 22 characters
    expect(shortenToLimit('threads', post, 22)).toBe(
      html('Hello world', '', '#one #two')
    );
  });

  it('drops the hashtag paragraph and the empty line before it once empty', () => {
    const post = html('Hello world', '', '#one');
    expect(shortenToLimit('threads', post, 11)).toBe(html('Hello world'));
  });

  it('then shrinks runs of empty lines, then removes them', () => {
    const post = html('A', '', '', 'B', '', 'C');
    expect(shortenToLimit('linkedin', post, 7)).toBe(html('A', '', 'B', '', 'C'));
    expect(shortenToLimit('linkedin', post, 5)).toBe(html('A', 'B', 'C'));
  });

  it('never changes the wording when nothing else can go', () => {
    const post = html('A sentence that is too long');
    expect(shortenToLimit('threads', post, 5)).toBe(post);
  });

  it('never removes a hashtag that belongs to a sentence or a link', () => {
    const post = html('I love #coffee', 'Read https://ex.com/doc#section');
    expect(shortenToLimit('threads', post, 5)).toBe(post);
  });

  it('keeps a hashtag line that also holds words', () => {
    const post = html('Hello', '', 'More at #site and #more');
    expect(shortenToLimit('threads', post, 5)).toBe(html('Hello', 'More at #site and #more'));
  });

  it('works on plain text too', () => {
    // "Hello\n\nworld\n#a" is 15 characters
    expect(shortenToLimit('threads', 'Hello\n\nworld\n#a #b', 15)).toBe(
      'Hello\n\nworld\n#a'
    );
    expect(shortenToLimit('threads', 'Hello\n\nworld\n#a', 12)).toBe(
      'Hello\n\nworld'
    );
    expect(shortenToLimit('threads', 'Hello\n\n\nworld', 12)).toBe(
      'Hello\n\nworld'
    );
  });
});
