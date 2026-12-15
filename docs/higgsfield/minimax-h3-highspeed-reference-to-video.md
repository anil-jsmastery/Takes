# MiniMax H3 Highspeed

> Create 4–15 second videos with MiniMax H3 Highspeed, guided by image, video and audio references. Combine up to 9 images, 3 video clips and 3 audio clips at 480P or 768P.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/minimax/h3-highspeed/reference-to-video`
- **Model ID**: `minimax/h3-highspeed/reference-to-video`
- **Category**: image2video
- **Kind**: inference

## Pricing

480P: $0.04 per second of output video and prepared input video. 768P: $0.06 per second of output video and prepared input video. The first 5 reference images are included; each additional image costs $0.03. Audio references have no separate charge. Total = (output seconds + prepared input-video seconds) × the selected per-second rate + additional-image charges. Input-video duration is measured after preprocessing, which may trim or extend the clips.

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

- **`prompt`** (`string`, _required_):

- **`duration`** (`integer`, _optional_):
  - Default: `5`

- **`audio_urls`** (`list<string>`, _optional_):
  - Default: `[]`

- **`image_urls`** (`list<string>`, _optional_):
  - Default: `[]`

- **`resolution`** (`string`, _optional_):
  - Default: `"768P"`
  - Options: `480P`, `768P`

- **`video_urls`** (`list<string>`, _optional_):
  - Default: `[]`

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"auto"`
  - Options: `auto`, `adaptive`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`

- **`aigc_watermark`** (`boolean`, _optional_):
  - Default: `false`

### Input JSON Schema

```json
{
  "type": "object",
  "anyOf": [
    {
      "required": [
        "image_urls"
      ],
      "properties": {
        "image_urls": {
          "minItems": 1
        }
      }
    },
    {
      "required": [
        "video_urls"
      ],
      "properties": {
        "video_urls": {
          "minItems": 1
        }
      }
    },
    {
      "required": [
        "audio_urls"
      ],
      "properties": {
        "audio_urls": {
          "minItems": 1
        }
      }
    }
  ],
  "title": "MiniMax H3 Highspeed Reference to Video",
  "$schema": "http://json-schema.org/draft-07/schema#",
  "required": [
    "prompt"
  ],
  "properties": {
    "prompt": {
      "type": "string",
      "title": "Prompt",
      "pattern": "\\S",
      "maxLength": 7000,
      "minLength": 1
    },
    "duration": {
      "type": "integer",
      "title": "Duration",
      "default": 5,
      "maximum": 15,
      "minimum": 4
    },
    "audio_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri",
        "minLength": 1
      },
      "title": "Reference audio",
      "default": [],
      "maxItems": 3
    },
    "image_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri",
        "minLength": 1
      },
      "title": "Reference images",
      "default": [],
      "examples": [
        [
          "https://example.com/reference.png"
        ]
      ],
      "maxItems": 9
    },
    "resolution": {
      "enum": [
        "480P",
        "768P"
      ],
      "type": "string",
      "title": "Resolution",
      "default": "768P"
    },
    "video_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri",
        "minLength": 1
      },
      "title": "Reference videos",
      "default": [],
      "maxItems": 3
    },
    "aspect_ratio": {
      "enum": [
        "auto",
        "adaptive",
        "21:9",
        "16:9",
        "4:3",
        "1:1",
        "3:4",
        "9:16"
      ],
      "type": "string",
      "title": "Aspect ratio",
      "default": "auto"
    },
    "aigc_watermark": {
      "type": "boolean",
      "const": false,
      "default": false
    }
  },
  "additionalProperties": false
}
```

### Required Parameters Example

```json
{
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "audio_urls": [],
  "image_urls": [
    "https://example.com/reference.png"
  ],
  "resolution": "768P",
  "video_urls": [],
  "aspect_ratio": "auto",
  "aigc_watermark": false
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
  "minimax/h3-highspeed/reference-to-video",
  {
    input: {
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "audio_urls": [],
      "image_urls": [
        "https://example.com/reference.png"
      ],
      "resolution": "768P",
      "video_urls": [],
      "aspect_ratio": "auto",
      "aigc_watermark": false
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
    'minimax/h3-highspeed/reference-to-video',
    arguments={'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'audio_urls': [],
         'image_urls': ['https://example.com/reference.png'],
         'resolution': '768P',
         'video_urls': [],
         'aspect_ratio': 'auto',
         'aigc_watermark': False},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/minimax/h3-highspeed/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "audio_urls": [],
  "image_urls": [
    "https://example.com/reference.png"
  ],
  "resolution": "768P",
  "video_urls": [],
  "aspect_ratio": "auto",
  "aigc_watermark": false
}
JSON
```

## Additional Documentation

# About

**MiniMax H3 Highspeed** uses the model ID `minimax/h3-highspeed/reference-to-video`. Create 4–15 second videos with MiniMax H3 Highspeed, guided by image, video and audio references. Combine up to 9 images, 3 video clips and 3 audio clips at 480P or 768P.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/minimax/h3-highspeed/reference-to-video` with a JSON body matching the parameters below.

### Install

Install an official server-side SDK. cURL needs no package.

```bash control=package group=install-typescript variant=npm label=npm when=javascript
npm install @higgsfield/client
```

```bash control=package group=install-python variant=pip label=pip when=python
pip install higgsfield-client
```

### Setup

Keep credentials in server-side environment variables. The SDKs accept the same `KEY_ID:KEY_SECRET` value under their documented variable names.

```bash
export HF_CREDENTIALS="YOUR_KEY_ID:YOUR_KEY_SECRET" # TypeScript
export HF_KEY="YOUR_KEY_ID:YOUR_KEY_SECRET"         # Python and cURL
```

### Request parameters

| Parameter | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `prompt` | `string` | Yes | `—` | Prompt. Minimum length: 1. Maximum length: 7000. |
| `duration` | `integer` | No | `5` | Duration. Minimum: 4. Maximum: 15. |
| `audio_urls` | `array[string]` | Conditional | `[]` | Reference audio. |
| `image_urls` | `array[string]` | Conditional | `[]` | Reference images. |
| `resolution` | `string` | No | `"768P"` | Resolution. Options: 480P, 768P. |
| `video_urls` | `array[string]` | Conditional | `[]` | Reference videos. |
| `aspect_ratio` | `string` | No | `"auto"` | Aspect ratio. Options: auto, adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. |
| `aigc_watermark` | `boolean` | No | `false` |  |

## 2. Authentication

The official SDKs read credentials from the server environment and send the required `Authorization: Key KEY_ID:KEY_SECRET` header.

### API Key

Never expose the secret in browser-side code or commit it to source control. The TypeScript SDK is server-side only. For direct HTTP calls, use:

```http
Authorization: Key $HF_KEY
```

## 3. Queue

`subscribe` submits the asynchronous request and waits for a terminal result. The TypeScript SDK polls automatically when `withPolling: true`; the Python SDK's synchronous `subscribe` call also waits. A completed request returns the generated file in the `video` field.

### Submit and wait

Replace placeholder media URLs with accessible URLs for your own files.

```ts control=language group=submit variant=javascript label=TypeScript
import { config, higgsfield } from "@higgsfield/client/v2";

config({
  credentials: process.env.HF_CREDENTIALS,
  baseURL: "https://api.higgsfield.ai",
});

const result = await higgsfield.subscribe(
  "minimax/h3-highspeed/reference-to-video",
  {
    input: {
      "prompt": "Create a gentle camera move that preserves the subject and visual style of the reference",
      "duration": 5,
      "resolution": "768P",
      "aspect_ratio": "16:9",
      "image_urls": [
        "https://example.com/reference.png"
      ]
    },
    withPolling: true,
  },
);

console.log(result);
```

```python control=language group=submit variant=python label=Python
from higgsfield_client import SyncClient

client = SyncClient(base_url="https://api.higgsfield.ai")
result = client.subscribe(
    'minimax/h3-highspeed/reference-to-video',
    arguments={'prompt': 'Create a gentle camera move that preserves the subject and '
                   'visual style of the reference',
         'duration': 5,
         'resolution': '768P',
         'aspect_ratio': '16:9',
         'image_urls': ['https://example.com/reference.png']},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/minimax/h3-highspeed/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "Create a gentle camera move that preserves the subject and visual style of the reference",
  "duration": 5,
  "resolution": "768P",
  "aspect_ratio": "16:9",
  "image_urls": [
    "https://example.com/reference.png"
  ]
}
JSON
```

### Custom polling

For direct HTTP integration, submit the request and poll the returned `status_url` using the same API credentials until it reaches a terminal status. Use the returned `cancel_url` to request cancellation while the request is still queued. See the [request lifecycle guide](https://docs.higgsfield.ai/docs/concepts/requests.md) for response states.

## 4. Using this model

Provide a non-empty `prompt` of at most 7,000 characters. `duration` is an integer from 4 to 15 seconds, including every whole-second value in that range; it defaults to 5. `resolution` accepts `480P` or `768P` and defaults to `768P`.

Provide at least one non-empty reference list: `image_urls` (up to 9), `video_urls` (up to 3), or `audio_urls` (up to 3). These references guide the generation; they are not first or last keyframes. Use the Image to Video variant for keyframe control.

Reference media is prepared before generation. Video clips may be resized, transcoded, trimmed or extended; the prepared video references have a combined duration of at most 14.8 seconds. Input-video charges use that prepared duration, which can differ from the original files.

Use the `aspect_ratio` values listed in the parameter table. Where offered, `auto` and `adaptive` derive framing from the input; text-only requests fall back to `16:9`. `aigc_watermark` is fixed to `false`.

Use URLs accessible to the service. The documentation examples use placeholder media URLs; replace them with your own image or media URL before sending a request.

## 5. Pricing

| Resolution | Output video per second | Input video per second |
| --- | --- | --- |
| `480P` | $0.04 | $0.04 |
| `768P` | $0.06 | $0.06 |

The total price is (output seconds + prepared input-video seconds) × the rate for the selected resolution, plus $0.03 for each reference image beyond the first 5. The first 5 reference images are included, and audio references have no separate charge. Input-video duration is measured during preprocessing, so the final amount depends on the prepared media. For example, a 5-second output with 3 seconds of prepared video references and 6 images at 768P costs $0.51.

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/minimax/h3-highspeed/reference-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/minimax/h3-highspeed/reference-to-video/llms.txt)
