## ADDED Requirements

### Requirement: AI-label post fields are discoverable

The settings schema that agents and the public API read for a channel SHALL list the AI-label post field of YouTube (`containsSyntheticMedia`), TikTok (`video_made_with_ai`), Instagram and Facebook (`is_ai_generated`) and Threads (`is_made_with_ai`), each optional and with a description.

#### Scenario: Threads schema

- **WHEN** an agent asks for the Threads settings schema
- **THEN** the schema contains an optional `is_made_with_ai` with a description of the AI info label
