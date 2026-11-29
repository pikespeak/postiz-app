## Purpose

Helps a post fit each channel's character limit in the editor without changing its wording.

## ADDED Requirements

### Requirement: Show how far over the limit a channel is

The editor SHALL show, for a channel whose text exceeds its character limit, how many characters it is over: as a sentence while editing that channel alone, and as "(+N)" next to the channel in the all-channels view.

#### Scenario: Threads text too long

- **WHEN** the user edits the Threads text alone and it has 526 of 500 characters
- **THEN** the character popover says "26 characters over the limit"

### Requirement: Shorten without rewording

While editing a single channel that is over its limit, the editor SHALL offer a Shorten action that removes trailing hashtags one at a time until the text fits, then shrinks runs of blank lines to one, then removes blank lines, and SHALL NOT change any other text.

#### Scenario: Hashtags at the end

- **WHEN** the user shortens a text that is 12 characters over and ends with "#SongMeaning #MusicReels"
- **THEN** "#MusicReels" is removed and the rest of the text is unchanged

#### Scenario: Nothing left to remove

- **WHEN** the user shortens a text without trailing hashtags or blank lines
- **THEN** the text stays exactly as it was
