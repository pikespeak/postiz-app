## Purpose

Lets the public API and MCP agents read a channel's settings and change their values, the same settings the web app shows under "Additional Settings".

## ADDED Requirements

### Requirement: Read channel settings

The public API and MCP SHALL return a channel's settings with the provider's default settings merged in, each with only title, description, type and value. An unknown channel SHALL return 404.

#### Scenario: Channel connected before a default existed

- **WHEN** an agent reads the settings of a YouTube channel whose stored settings are empty
- **THEN** the result lists "AI-generated content" with type checkbox and value false

### Requirement: Change channel setting values

The public API and MCP SHALL change the values of existing settings and store the full list. A request SHALL be rejected with 400, without saving anything, when a title is unknown, a checkbox value is not a boolean, or a text value is not a string of at most 1000 characters matching the provider's regex.

#### Scenario: Turn on the AI-label default

- **WHEN** an agent sets "AI-generated content" to true
- **THEN** the setting is stored as true and later posts use it as their AI-label default

#### Scenario: Unknown setting

- **WHEN** an agent sends a title the channel does not have
- **THEN** the request fails with 400 and no setting changes
