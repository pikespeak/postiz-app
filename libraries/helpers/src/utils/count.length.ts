// @ts-ignore
import twitter from 'twitter-text';
import { stripHtmlValidation } from '@gitroom/helpers/utils/strip.html.validation';

export const textSlicer = (
  integrationType: string,
  end: number,
  text: string
): { start: number; end: number } => {
  if (integrationType !== 'x') {
    return {
      start: 0,
      end,
    };
  }

  const { validRangeEnd, valid } = twitter.parseTweet(text, {
    version: 3,
    maxWeightedTweetLength: end,
    scale: 100,
    defaultWeight: 200,
    emojiParsingEnabled: true,
    transformedURLLength: 23,
    ranges: [
      { start: 0, end: 4351, weight: 100 },
      { start: 8192, end: 8205, weight: 100 },
      { start: 8208, end: 8223, weight: 100 },
      { start: 8242, end: 8247, weight: 100 },
    ],
  });

  return {
    start: 0,
    // validRangeEnd is inclusive, callers use end as an exclusive slice end
    end: valid ? end : validRangeEnd + 1,
  };
};

export const weightedLength = (text: string): number => {
  return twitter.parseTweet(text).weightedLength;
};

export const countLength = (integrationType: string, text: string): number => {
  if (integrationType === 'x') {
    return weightedLength(text);
  }

  if (integrationType === 'threads') {
    return [...text].length;
  }

  return text.length;
};

// counted the same way as the editor's character counter
const contentLength = (integrationType: string, content: string) =>
  countLength(integrationType, stripHtmlValidation('normal', content, true));

const EMPTY_PARAGRAPH = '<p(?:\\s[^>]*)?>(?:\\s|<br\\s*/?>)*</p>';
const HASHTAG = '#[\\p{L}\\p{N}\\p{M}_]+';

// Shortens a post to fit the channel limit without touching its wording:
// first the hashtags of a last line made only of hashtags go one by one,
// then runs of blank lines shrink to one, then the remaining blank lines go.
// The result can still be too long when there is nothing left to remove.
export const shortenToLimit = (
  integrationType: string,
  content: string,
  limit: number
): string => {
  const isHtml = /<\/?[a-z][\s\S]*>/i.test(content);
  const fits = (value: string) =>
    contentLength(integrationType, value) <= limit;
  // the last paragraph / line, when it holds nothing but hashtags
  const hashtagLine = isHtml
    ? new RegExp(
        `(<p(?:\\s[^>]*)?>)((?:\\s*${HASHTAG})+)(\\s*</p>\\s*)$`,
        'u'
      )
    : new RegExp(`(^|\\n)((?:[ \\t]*${HASHTAG})+)([ \\t]*)$`, 'u');
  const trailingEmpty = isHtml
    ? new RegExp(`(?:${EMPTY_PARAGRAPH}\\s*)+$`)
    : /\s+$/;

  let value = content;
  while (!fits(value) && hashtagLine.test(value)) {
    value = value.replace(hashtagLine, (_, open, tags, close) => {
      const rest = tags.replace(new RegExp(`\\s*${HASHTAG}$`, 'u'), '');
      return rest.trim() ? `${open}${rest}${close}` : isHtml ? '' : open;
    });
    value = value.replace(trailingEmpty, '');
  }

  const steps = isHtml
    ? [
        (v: string) =>
          v.replace(
            new RegExp(`(${EMPTY_PARAGRAPH})(?:${EMPTY_PARAGRAPH})+`, 'g'),
            '$1'
          ),
        (v: string) => v.replace(new RegExp(EMPTY_PARAGRAPH, 'g'), ''),
      ]
    : [
        (v: string) => v.replace(/\n{3,}/g, '\n\n'),
        (v: string) => v.replace(/\n{2,}/g, '\n'),
      ];
  for (const step of steps) {
    if (fits(value)) {
      break;
    }
    value = step(value);
  }

  return value;
};
