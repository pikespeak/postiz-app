# Proposal

## Why

Several Verse Afterglow captions were too long for Threads (500 characters) and had to be shortened by hand. The editor shows each channel's count, but neither how far over the limit a text is nor a quick way to fit it without rewording.

## What Changes

- While editing a single channel and over its limit, the character popover shows "N characters over the limit" (singular for 1) and a "Shorten" button.
- The button shortens deterministically and never changes wording: trailing hashtags go one by one until the text fits, then runs of blank lines shrink to one, then the remaining blank lines go. If that is not enough, the rest stays as it is.
- In the global (all channels) popover each over-limit channel shows "(+N)".
- No AI, no API key (owner decision 2026-11-29).

## Capabilities

### New Capabilities

- `caption-length`: helping a post fit each channel's character limit in the editor.

### Modified Capabilities

None.

## Impact

`libraries/helpers/src/utils/count.length.ts` (`shortenToLimit`, counted like the editor counter), `information.component.tsx`, `editor.tsx`, en/de translation keys.
