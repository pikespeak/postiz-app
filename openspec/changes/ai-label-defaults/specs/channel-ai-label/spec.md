## Purpose

Defines how Postiz sets the platform-native AI label on published videos: a per-channel default for providers that offer an AI-label API field, and a per-post value that overrides it.

## ADDED Requirements

### Requirement: YouTube altered or synthetic content setting

A YouTube post SHALL offer an "Altered or synthetic content" setting with the values yes and no. When the video is uploaded, Postiz SHALL send it to YouTube as `status.containsSyntheticMedia` (true for yes, false for no).

#### Scenario: Post marked as synthetic

- **WHEN** a YouTube post with the setting yes is published
- **THEN** the upload request sets `status.containsSyntheticMedia` to true

#### Scenario: Post marked as not synthetic

- **WHEN** a YouTube post with the setting no is published on a channel whose AI-label default is on
- **THEN** the upload request sets `status.containsSyntheticMedia` to false

### Requirement: Per-channel AI-label default

YouTube, TikTok and TikTok Business channels SHALL offer a channel setting "AI-generated content" (off by default) in the channel's Additional Settings, including channels connected before the setting existed. A saved value SHALL persist across reconnects of the channel.

#### Scenario: Channel connected before the change

- **WHEN** the owner opens the menu of a YouTube channel that was connected earlier
- **THEN** "Additional Settings" is available and shows "AI-generated content" turned off

#### Scenario: Saved default survives reconnect

- **WHEN** the owner turns the setting on, saves, and later reconnects the channel
- **THEN** the setting is still on

### Requirement: Editor pre-fills the AI label from the channel default

When the user creates a post for a YouTube or TikTok channel, the post's AI-label field SHALL start with the channel's AI-label default, and the user SHALL be able to change it for that post.

#### Scenario: New post on a channel with the default on

- **WHEN** the user opens the editor for a new post on a TikTok channel whose default is on
- **THEN** "Video made with AI" is checked and can be unchecked for this post

### Requirement: Publishing falls back to the channel default

When a YouTube or TikTok video post carries no AI-label value, Postiz SHALL publish it with the channel's AI-label default as read at publish time. A value stored on the post SHALL always win over the default.

#### Scenario: API post without AI-label value

- **WHEN** a TikTok video post created through the public API without `video_made_with_ai` is published directly on a channel whose default is on
- **THEN** TikTok receives the AI-generated flag set to true

#### Scenario: Default off and no value

- **WHEN** a YouTube post without the setting is published on a channel whose default is off
- **THEN** the upload request sets `status.containsSyntheticMedia` to false

#### Scenario: YouTube post scheduled before the setting existed

- **WHEN** a YouTube post scheduled before this change (without the setting) is published after the owner turned the channel default on
- **THEN** the upload request sets `status.containsSyntheticMedia` to true
