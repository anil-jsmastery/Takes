# Wan 3.0 Prime

> Generate videos guided by reference images with Wan 3.0 Prime.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/alibaba/wan-3.0-prime/reference-to-video`
- **Model ID**: `alibaba/wan-3.0-prime/reference-to-video`
- **Category**: image2video
- **Kind**: inference
- **Tags**: featured, trending

## Pricing

Standard self-serve rates in USD per second of generated video.

- Without video input: 480p: $0.0510; 720p: $0.1050; 1080p: $0.2100.
- With video input: 480p: $0.1013; 720p: $0.2084; 1080p: $0.4341.

Total price = selected rate × output duration in seconds. Input video duration is not added to the billed duration.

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

- **`prompt`** (`string`, _required_):
  Write your prompt here

- **`duration`** (`integer`, _optional_):
  2-30 seconds.
  - Default: `5`

- **`file_url`** (`string`, _optional_):
  One document (docx/xlsx/pptx/pdf/md). Forces deep thinking.

- **`link_url`** (`string`, _optional_):
  One public page. Forces deep thinking. Not combinable with file_url.

- **`audio_urls`** (`list<string>`, _optional_):
  Up to 5 files, 30s total. WAV or MP3.

- **`image_urls`** (`list<string>`, _optional_):

- **`resolution`** (`string`, _optional_):
  - Default: `"1080p"`
  - Options: `480p`, `720p`, `1080p`

- **`video_urls`** (`list<string>`, _optional_):
  Up to 5 clips, 30s total, each 1-30s.

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"adaptive"`
  - Options: `16:9`, `4:3`, `1:1`, `3:4`, `9:16`, `adaptive`

- **`prompt_extend`** (`boolean`, _optional_):
  Enable Alibaba automatic prompt rewriting. Set false to disable it. Always enabled when file_url or link_url is provided.
  - Default: `false`

- **`generate_audio`** (`boolean`, _optional_):
  - Default: `true`

- **`enable_thinking`** (`boolean`, _optional_):
  - Default: `false`

### Input JSON Schema

```json
{
  "type": "object",
  "title": "Wan 3.0 Prime Reference to Video",
  "required": [
    "prompt"
  ],
  "properties": {
    "seed": {
      "type": "integer",
      "title": "Seed",
      "maximum": 2147483647,
      "minimum": 0
    },
    "prompt": {
      "type": "string",
      "title": "Prompt",
      "description": "Write your prompt here"
    },
    "duration": {
      "type": "integer",
      "title": "Duration (sec)",
      "default": 5,
      "maximum": 30,
      "minimum": 2,
      "description": "2-30 seconds."
    },
    "file_url": {
      "type": "string",
      "title": "Reference Document",
      "format": "uri",
      "description": "One document (docx/xlsx/pptx/pdf/md). Forces deep thinking."
    },
    "link_url": {
      "type": "string",
      "title": "Reference Web Page",
      "format": "uri",
      "description": "One public page. Forces deep thinking. Not combinable with file_url."
    },
    "audio_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "title": "Reference Audio",
      "maxItems": 5,
      "description": "Up to 5 files, 30s total. WAV or MP3."
    },
    "image_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "title": "Reference Images",
      "maxItems": 10
    },
    "resolution": {
      "enum": [
        "480p",
        "720p",
        "1080p"
      ],
      "type": "string",
      "title": "Resolution",
      "default": "1080p"
    },
    "video_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "title": "Reference Videos",
      "maxItems": 5,
      "description": "Up to 5 clips, 30s total, each 1-30s."
    },
    "aspect_ratio": {
      "enum": [
        "16:9",
        "4:3",
        "1:1",
        "3:4",
        "9:16",
        "adaptive"
      ],
      "type": "string",
      "title": "Aspect Ratio",
      "default": "adaptive"
    },
    "prompt_extend": {
      "type": "boolean",
      "title": "Prompt Expansion",
      "default": false,
      "description": "Enable Alibaba automatic prompt rewriting. Set false to disable it. Always enabled when file_url or link_url is provided."
    },
    "generate_audio": {
      "type": "boolean",
      "title": "Sound",
      "default": true
    },
    "enable_thinking": {
      "type": "boolean",
      "title": "Deep Thinking",
      "default": false
    }
  }
}
```

### Required Parameters Example

```json
{
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "adaptive",
  "prompt_extend": false,
  "generate_audio": true,
  "enable_thinking": false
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
  "alibaba/wan-3.0-prime/reference-to-video",
  {
    input: {
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "resolution": "1080p",
      "aspect_ratio": "adaptive",
      "prompt_extend": false,
      "generate_audio": true,
      "enable_thinking": false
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
    'alibaba/wan-3.0-prime/reference-to-video',
    arguments={'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'resolution': '1080p',
         'aspect_ratio': 'adaptive',
         'prompt_extend': False,
         'generate_audio': True,
         'enable_thinking': False},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/wan-3.0-prime/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "adaptive",
  "prompt_extend": false,
  "generate_audio": true,
  "enable_thinking": false
}
JSON
```

## Additional Documentation

# About

**Wan 3.0 Prime Reference to Video** uses the model ID `alibaba/wan-3.0-prime/reference-to-video`. Generate videos guided by reference images with Wan 3.0 Prime.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/alibaba/wan-3.0-prime/reference-to-video` with a JSON body matching the parameters below.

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
| `seed` | `integer` | No | `—` | Seed. Minimum: 0. Maximum: 2147483647. |
| `prompt` | `string` | Yes | `—` | Prompt. |
| `duration` | `integer` | No | `5` | 2-30 seconds. Minimum: 2. Maximum: 30. |
| `file_url` | `string` | No | `—` | One document (docx/xlsx/pptx/pdf/md). Forces deep thinking. |
| `link_url` | `string` | No | `—` | One public page. Forces deep thinking. Not combinable with file_url. |
| `audio_urls` | `array[string]` | No | `—` | Up to 5 files, 30s total. WAV or MP3. |
| `image_urls` | `array[string]` | No | `—` | Reference Images. |
| `resolution` | `string` | No | `"1080p"` | Resolution. Options: 480p, 720p, 1080p. |
| `video_urls` | `array[string]` | No | `—` | Up to 5 clips, 30s total, each 1-30s. |
| `aspect_ratio` | `string` | No | `"adaptive"` | Aspect Ratio. Options: 16:9, 4:3, 1:1, 3:4, 9:16, adaptive. |
| `generate_audio` | `boolean` | No | `true` | Sound. |
| `enable_thinking` | `boolean` | No | `false` | Deep Thinking. |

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
  "alibaba/wan-3.0-prime/reference-to-video",
  {
    input: {
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "resolution": "1080p",
      "aspect_ratio": "adaptive",
      "generate_audio": true,
      "enable_thinking": false
    },
    withPolling: true,
  },
);

console.log(result);
```

```python control=language group=submit variant=python label=Python
import higgsfield_client

result = higgsfield_client.subscribe(
    'alibaba/wan-3.0-prime/reference-to-video',
    arguments={'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'resolution': '1080p',
         'aspect_ratio': 'adaptive',
         'generate_audio': True,
         'enable_thinking': False},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/wan-3.0-prime/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "adaptive",
  "generate_audio": true,
  "enable_thinking": false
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

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/alibaba/wan-3.0-prime/reference-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/alibaba/wan-3.0-prime/reference-to-video/llms.txt)
