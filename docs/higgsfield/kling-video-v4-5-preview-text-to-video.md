# Kling 4.5 Preview

> Generate 1080p videos from text prompts with Kling 4.5 Preview. Choose a duration from 3 to 45 seconds and an aspect ratio. Set draft to get a 480p draft first and finalize it at 1080p later.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/kling-video/v4.5-preview/text-to-video`
- **Model ID**: `kling-video/v4.5-preview/text-to-video`
- **Category**: text2video
- **Kind**: inference
- **Tags**: featured, new, trending, banner

## Pricing

Rates in USD per video second: 480p draft: $0.049; 1080p: $0.197. Total price = selected rate × output duration in seconds.

A draft and its finalization are billed separately: the 480p draft at $0.049 per second, then Finalize Draft at $0.197 per second of the draft. Generating at 1080p directly costs $0.197 per second with no draft charge.

## Authentication

Keep credentials in server-side environment variables. The SDKs accept the same `KEY_ID:KEY_SECRET` value under their documented variable names.

```bash
export HF_CREDENTIALS="YOUR_KEY_ID:YOUR_KEY_SECRET" # TypeScript
export HF_KEY="YOUR_KEY_ID:YOUR_KEY_SECRET"         # Python and cURL
```

The official SDKs configure the authorization header. Keep credentials server-side; the TypeScript SDK blocks browser use.

## API Information

Use `subscribe` to submit the model request and wait for a terminal result. TypeScript performs automatic polling with `withPolling: true`; Python's synchronous `subscribe` call also waits.

### Input Parameters

- **`draft`** (`boolean`, _optional_):
  Make a 480p draft. Pass its request_id to kling-video/v4.5-preview/finalize-draft to get the 1080p video.
  - Default: `false`

- **`prompt`** (`string`, _required_):

- **`duration`** (`integer`, _optional_):
  Requested output duration in seconds, from 3 to 45.
  - Default: `10`

- **`resolution`** (`string`, _optional_):
  480p makes a draft, the same as draft: true.
  - Default: `"1080p"`
  - Options: `480p`, `1080p`

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"16:9"`
  - Options: `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`

### Input JSON Schema

```json
{
  "type": "object",
  "required": [
    "prompt"
  ],
  "properties": {
    "draft": {
      "type": "boolean",
      "default": false,
      "description": "Make a 480p draft. Pass its request_id to kling-video/v4.5-preview/finalize-draft to get the 1080p video."
    },
    "prompt": {
      "type": "string",
      "maxLength": 52000,
      "minLength": 1
    },
    "duration": {
      "type": "integer",
      "default": 10,
      "maximum": 45,
      "minimum": 3,
      "description": "Requested output duration in seconds, from 3 to 45."
    },
    "resolution": {
      "enum": [
        "480p",
        "1080p"
      ],
      "type": "string",
      "default": "1080p",
      "description": "480p makes a draft, the same as draft: true."
    },
    "aspect_ratio": {
      "enum": [
        "21:9",
        "16:9",
        "4:3",
        "1:1",
        "3:4",
        "9:16"
      ],
      "type": "string",
      "default": "16:9"
    }
  },
  "additionalProperties": false
}
```

### Required Parameters Example

```json
{
  "draft": false,
  "prompt": "A cinematic scene at sunset",
  "duration": 10,
  "resolution": "1080p",
  "aspect_ratio": "16:9"
}
```

### Output Schema

The shared polling endpoint returns one of the following status shapes:

```json
{
  "title": "RequestStatus",
  "oneOf": [
    {
      "title": "PendingRequestStatus",
      "type": "object",
      "properties": {
        "request_id": {
          "type": "string",
          "format": "uuid"
        },
        "status_url": {
          "type": "string",
          "format": "uri"
        },
        "cancel_url": {
          "type": "string",
          "format": "uri"
        },
        "status": {
          "type": "string",
          "enum": [
            "queued",
            "in_progress",
            "nsfw",
            "canceled"
          ]
        }
      },
      "required": [
        "status",
        "request_id"
      ]
    },
    {
      "title": "FailedRequestStatus",
      "type": "object",
      "properties": {
        "request_id": {
          "type": "string",
          "format": "uuid"
        },
        "status_url": {
          "type": "string",
          "format": "uri"
        },
        "cancel_url": {
          "type": "string",
          "format": "uri"
        },
        "status": {
          "type": "string",
          "const": "failed"
        },
        "error": {
          "type": "string"
        }
      },
      "required": [
        "status",
        "request_id",
        "error"
      ]
    },
    {
      "title": "CompletedRequestStatus",
      "type": "object",
      "properties": {
        "request_id": {
          "type": "string",
          "format": "uuid"
        },
        "status_url": {
          "type": "string",
          "format": "uri"
        },
        "cancel_url": {
          "type": "string",
          "format": "uri"
        },
        "status": {
          "type": "string",
          "const": "completed"
        },
        "video": {
          "type": "object",
          "properties": {
            "url": {
              "type": "string",
              "format": "uri"
            }
          },
          "required": [
            "url"
          ]
        },
        "zip": {
          "type": "object",
          "properties": {
            "url": {
              "type": "string",
              "format": "uri"
            }
          },
          "required": [
            "url"
          ]
        },
        "mov": {
          "type": "object",
          "properties": {
            "url": {
              "type": "string",
              "format": "uri"
            }
          },
          "required": [
            "url"
          ]
        },
        "jsx": {
          "type": "object",
          "properties": {
            "url": {
              "type": "string",
              "format": "uri"
            }
          },
          "required": [
            "url"
          ]
        },
        "fbx": {
          "type": "object",
          "properties": {
            "url": {
              "type": "string",
              "format": "uri"
            }
          },
          "required": [
            "url"
          ]
        },
        "ply": {
          "type": "object",
          "properties": {
            "url": {
              "type": "string",
              "format": "uri"
            }
          },
          "required": [
            "url"
          ]
        }
      },
      "required": [
        "status",
        "request_id",
        "video"
      ]
    }
  ]
}
```

## SDK Installation

Install one of the official server-side SDKs:

```bash
npm install @higgsfield/client
# or
pip install higgsfield-client
```

## Usage Examples

### TypeScript

```typescript
import { config, higgsfield } from "@higgsfield/client/v2";

config({
  credentials: process.env.HF_CREDENTIALS,
});

const result = await higgsfield.subscribe(
  "kling-video/v4.5-preview/text-to-video",
  {
    input: {
      "draft": false,
      "prompt": "A cinematic scene at sunset",
      "duration": 10,
      "resolution": "1080p",
      "aspect_ratio": "16:9"
    },
    withPolling: true,
  },
);

console.log(result);
```

### Python

```python
import higgsfield_client

result = higgsfield_client.subscribe(
    'kling-video/v4.5-preview/text-to-video',
    arguments={'draft': False,
         'prompt': 'A cinematic scene at sunset',
         'duration': 10,
         'resolution': '1080p',
         'aspect_ratio': '16:9'},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/v4.5-preview/text-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "draft": false,
  "prompt": "A cinematic scene at sunset",
  "duration": 10,
  "resolution": "1080p",
  "aspect_ratio": "16:9"
}
JSON
```

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/kling-video/v4.5-preview/text-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/kling-video/v4.5-preview/text-to-video/llms.txt)
