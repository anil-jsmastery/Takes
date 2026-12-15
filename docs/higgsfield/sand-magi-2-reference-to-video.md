# MAGI-2

> Use images, video clips, and audio as references for a new 1080p video. Add an optional text prompt and choose a duration from 4 to 30 seconds, with optional generated audio.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/sand/magi-2/reference-to-video`
- **Model ID**: `sand/magi-2/reference-to-video`
- **Category**: image2video, video2video
- **Kind**: inference
- **Tags**: new

## Pricing

USD 0.08/sec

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

- **`seed`** (`integer`, _optional_):

- **`prompt`** (`string`, _optional_):

- **`duration`** (`integer`, _optional_):
  - Default: `5`

- **`audio_urls`** (`list<string>`, _optional_):

- **`image_urls`** (`list<string>`, _optional_):

- **`resolution`** (`string`, _optional_):
  - Default: `"1080p"`
  - Options: `1080p`

- **`video_urls`** (`list<string>`, _optional_):

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"16:9"`
  - Options: `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`

- **`generate_audio`** (`boolean`, _optional_):
  - Default: `true`

### Input JSON Schema

```json
{
  "if": {
    "properties": {
      "image_urls": {
        "maxItems": 0
      },
      "video_urls": {
        "maxItems": 0
      }
    }
  },
  "then": {
    "required": [
      "audio_urls"
    ],
    "properties": {
      "audio_urls": {
        "minItems": 1
      }
    }
  },
  "type": "object",
  "properties": {
    "seed": {
      "type": "integer",
      "maximum": 4294967295,
      "minimum": 0
    },
    "prompt": {
      "type": "string",
      "pattern": "\\S",
      "maxLength": 20000,
      "minLength": 1
    },
    "duration": {
      "type": "integer",
      "default": 5,
      "maximum": 30,
      "minimum": 4
    },
    "audio_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri",
        "pattern": "^https://[^/\\s?#]+(?:[/?#]\\S*)?$",
        "maxLength": 8192
      },
      "maxItems": 5
    },
    "image_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri",
        "pattern": "^https://[^/\\s?#]+(?:[/?#]\\S*)?$",
        "maxLength": 8192
      },
      "maxItems": 10
    },
    "resolution": {
      "enum": [
        "1080p"
      ],
      "type": "string",
      "default": "1080p"
    },
    "video_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri",
        "pattern": "^https://[^/\\s?#]+(?:[/?#]\\S*)?$",
        "maxLength": 8192
      },
      "maxItems": 5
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
    },
    "generate_audio": {
      "type": "boolean",
      "default": true
    }
  },
  "additionalProperties": false
}
```

### Required Parameters Example

```json
{
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "16:9",
  "generate_audio": true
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
  "sand/magi-2/reference-to-video",
  {
    input: {
      "duration": 5,
      "resolution": "1080p",
      "aspect_ratio": "16:9",
      "generate_audio": true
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
    'sand/magi-2/reference-to-video',
    arguments={'duration': 5,
         'resolution': '1080p',
         'aspect_ratio': '16:9',
         'generate_audio': True},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/sand/magi-2/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "16:9",
  "generate_audio": true
}
JSON
```

## Additional Documentation

# About

**MAGI-2** uses the model ID `sand/magi-2/reference-to-video`. Create 4–30 second 1080p videos with sound using MAGI-2, guided by image, video and audio references. Combine up to 10 images, 5 video clips and 5 audio clips.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/sand/magi-2/reference-to-video` with a JSON body matching the parameters below.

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
| `seed` | `integer` | No | `—` | Minimum: 0. Maximum: 4294967295. |
| `prompt` | `string` | No | `—` | Minimum length: 1. Maximum length: 15000. |
| `duration` | `integer` | No | `5` | Minimum: 4. Maximum: 30. |
| `audio_urls` | `array[string]` | Conditional | `—` |  |
| `image_urls` | `array[string]` | Conditional | `—` |  |
| `resolution` | `string` | No | `"1080p"` | Options: 1080p. |
| `video_urls` | `array[string]` | Conditional | `—` |  |
| `aspect_ratio` | `string` | No | `"16:9"` | Options: 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. |
| `generate_audio` | `boolean` | No | `true` |  |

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

```ts control=language group=submit variant=javascript label=TypeScript
import { config, higgsfield } from "@higgsfield/client/v2";

config({
  credentials: process.env.HF_CREDENTIALS,
});

const result = await higgsfield.subscribe(
  "sand/magi-2/reference-to-video",
  {
    input: {
      "duration": 5,
      "image_urls": [
        "https://example.com/input.jpg"
      ],
      "resolution": "1080p",
      "aspect_ratio": "16:9",
      "generate_audio": true
    },
    withPolling: true,
  },
);

console.log(result);
```

```python control=language group=submit variant=python label=Python
import higgsfield_client

result = higgsfield_client.subscribe(
    'sand/magi-2/reference-to-video',
    arguments={'duration': 5,
         'image_urls': ['https://example.com/input.jpg'],
         'resolution': '1080p',
         'aspect_ratio': '16:9',
         'generate_audio': True},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/sand/magi-2/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "duration": 5,
  "image_urls": [
    "https://example.com/input.jpg"
  ],
  "resolution": "1080p",
  "aspect_ratio": "16:9",
  "generate_audio": true
}
JSON
```

### Explicit lifecycle control

Use the Python SDK when a worker needs explicit status, result, or cancellation control for an existing request. The TypeScript v2 client currently exposes automatic polling through `subscribe`.

```python
import higgsfield_client

request_id = "{request_id}"
status = higgsfield_client.status(request_id=request_id)
result = higgsfield_client.result(request_id=request_id)
higgsfield_client.cancel(request_id=request_id)
```

## 4. Pricing and limits

USD 0.08 per second of requested video; the default 5-second video costs USD 0.40. Generated audio is included.

One generation can run at a time per account across all three MAGI-2 modes. Additional requests wait in the queue.

Media references must be public HTTPS URLs. Images: under 30 MB; videos: MP4/MOV, up to 200 MB and 2–30 seconds each; audio: WAV/MP3, up to 15 MB and 2–30 seconds each. Total reference video duration and total reference audio duration must each be at most 30 seconds.

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/sand/magi-2/reference-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/sand/magi-2/reference-to-video/llms.txt)
