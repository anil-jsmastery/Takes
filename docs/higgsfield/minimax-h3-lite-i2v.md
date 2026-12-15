# MiniMax H3 Lite

> Animate a first frame, a last frame or both with MiniMax H3 Lite. Use a prompt to guide motion and create 4–15 second videos at 480P or 768P for affordable creative exploration.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/minimax/h3-lite/image-to-video`
- **Model ID**: `minimax/h3-lite/image-to-video`
- **Category**: image2video
- **Kind**: inference

## Pricing

Public pricing information is not available for this model.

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

- **`image_url`** (`string`, _optional_):

- **`resolution`** (`string`, _optional_):
  - Default: `"768P"`
  - Options: `480P`, `768P`

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"16:9"`
  - Options: `auto`, `adaptive`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`

- **`end_image_url`** (`string`, _optional_):

- **`aigc_watermark`** (`boolean`, _optional_):
  - Default: `false`

### Input JSON Schema

```json
{
  "type": "object",
  "anyOf": [
    {
      "required": [
        "image_url"
      ]
    },
    {
      "required": [
        "end_image_url"
      ]
    }
  ],
  "title": "MiniMax H3 Lite Image to Video",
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
    "image_url": {
      "type": "string",
      "title": "First frame URL",
      "format": "uri",
      "minLength": 1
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
      "default": "16:9"
    },
    "end_image_url": {
      "type": "string",
      "title": "Last frame URL",
      "format": "uri",
      "minLength": 1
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
  "image_url": "https://example.com/input.jpg",
  "resolution": "768P",
  "aspect_ratio": "16:9",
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
  "minimax/h3-lite/image-to-video",
  {
    input: {
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "image_url": "https://example.com/input.jpg",
      "resolution": "768P",
      "aspect_ratio": "16:9",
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
    'minimax/h3-lite/image-to-video',
    arguments={'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'image_url': 'https://example.com/input.jpg',
         'resolution': '768P',
         'aspect_ratio': '16:9',
         'aigc_watermark': False},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/minimax/h3-lite/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "image_url": "https://example.com/input.jpg",
  "resolution": "768P",
  "aspect_ratio": "16:9",
  "aigc_watermark": false
}
JSON
```

## Additional Documentation

# About

**MiniMax H3 Lite** uses the model ID `minimax/h3-lite/image-to-video`. Animate a first frame, a last frame or both with MiniMax H3 Lite. Use a prompt to guide motion and create 4–15 second videos at 480P or 768P for affordable creative exploration.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/minimax/h3-lite/image-to-video` with a JSON body matching the parameters below.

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
| `image_url` | `string` | Conditional | `—` | First frame URL. Minimum length: 1. |
| `resolution` | `string` | No | `"768P"` | Resolution. Options: 480P, 768P. |
| `aspect_ratio` | `string` | No | `"16:9"` | Aspect ratio. Options: auto, adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. |
| `end_image_url` | `string` | Conditional | `—` | Last frame URL. Minimum length: 1. |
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
  "minimax/h3-lite/image-to-video",
  {
    input: {
      "prompt": "Slowly move the camera toward the subject while leaves sway in the breeze",
      "duration": 5,
      "resolution": "768P",
      "aspect_ratio": "16:9",
      "image_url": "https://example.com/reference.png"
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
    'minimax/h3-lite/image-to-video',
    arguments={'prompt': 'Slowly move the camera toward the subject while leaves sway in '
                   'the breeze',
         'duration': 5,
         'resolution': '768P',
         'aspect_ratio': '16:9',
         'image_url': 'https://example.com/reference.png'},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/minimax/h3-lite/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "Slowly move the camera toward the subject while leaves sway in the breeze",
  "duration": 5,
  "resolution": "768P",
  "aspect_ratio": "16:9",
  "image_url": "https://example.com/reference.png"
}
JSON
```

### Custom polling

For direct HTTP integration, submit the request and poll the returned `status_url` using the same API credentials until it reaches a terminal status. Use the returned `cancel_url` to request cancellation while the request is still queued. See the [request lifecycle guide](https://docs.higgsfield.ai/docs/concepts/requests.md) for response states.

## 4. Using this model

Provide a non-empty `prompt` of at most 7,000 characters. `duration` is an integer from 4 to 15 seconds, including every whole-second value in that range; it defaults to 5. `resolution` accepts `480P` or `768P` and defaults to `768P`.

Provide `image_url` for the first frame, `end_image_url` for the last frame, or both. At least one frame is required. Output framing adapts to the supplied keyframe.

Use the `aspect_ratio` values listed in the parameter table. Where offered, `auto` and `adaptive` derive framing from the input; text-only requests fall back to `16:9`. `aigc_watermark` is fixed to `false`.

Use URLs accessible to the service. The documentation examples use placeholder media URLs; replace them with your own image or media URL before sending a request.

## 5. Pricing

| Resolution | Output video per second |
| --- | --- |
| `480P` | $0.025 |
| `768P` | $0.04 |

The total price is output duration × the rate for the selected resolution. A 5-second video costs $0.125 at 480P or $0.20 at 768P. First and last frame images are included in that price.

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/minimax/h3-lite/image-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/minimax/h3-lite/image-to-video/llms.txt)

## Documentation Index

- [Complete Higgsfield documentation](https://docs.higgsfield.ai/docs/llms.txt)
