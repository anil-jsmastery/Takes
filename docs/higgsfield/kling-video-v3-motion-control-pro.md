# Kling 3.0

> Kling 3.0 Motion Control (Pro) generates videos by animating a source image according to the motion in a provided video. Users can control character orientation and choose to retain the original video's sound for customized motion-driven video creation.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/kling-video/v3/motion-control/pro`
- **Model ID**: `kling-video/v3/motion-control/pro`
- **Category**: image2video
- **Kind**: inference
- **Tags**: partners, commercial_use

## Pricing

Standard self-serve rates in USD per video second: 1080p: $0.1189. Billed duration is the motion-reference video duration rounded to the nearest whole second. Total price = selected rate × billed duration in seconds.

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

- **`prompt`** (`string`, _optional_):
  Write your prompt here
  - Default: `""`

- **`image_url`** (`string`, _required_):

- **`video_url`** (`string`, _required_):

- **`keep_original_sound`** (`string`, _optional_):
  - Default: `"yes"`
  - Options: `yes`, `no`

- **`character_orientation`** (`string`, _optional_):
  Generate the orientation of the characters in the video, which can be selected to match the image or the video
  - Default: `"video"`
  - Options: `image`, `video`

### Input JSON Schema

```json
{
  "type": "object",
  "title": "Kling V3 Motion Control Playground",
  "required": [
    "image_url",
    "video_url"
  ],
  "properties": {
    "prompt": {
      "type": "string",
      "title": "Prompt",
      "default": "",
      "description": "Write your prompt here"
    },
    "image_url": {
      "type": "string",
      "title": "Image URL",
      "format": "uri"
    },
    "video_url": {
      "type": "string",
      "title": "Video URL",
      "format": "uri"
    },
    "keep_original_sound": {
      "enum": [
        "yes",
        "no"
      ],
      "type": "string",
      "title": "Keep original sound",
      "default": "yes"
    },
    "character_orientation": {
      "enum": [
        "image",
        "video"
      ],
      "type": "string",
      "title": "Character orientation",
      "default": "video",
      "description": "Generate the orientation of the characters in the video, which can be selected to match the image or the video"
    }
  }
}
```

### Required Parameters Example

```json
{
  "prompt": "",
  "image_url": "https://example.com/input.jpg",
  "video_url": "https://example.com/input.mp4",
  "keep_original_sound": "yes",
  "character_orientation": "video"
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
  "kling-video/v3/motion-control/pro",
  {
    input: {
      "prompt": "",
      "image_url": "https://example.com/input.jpg",
      "video_url": "https://example.com/input.mp4",
      "keep_original_sound": "yes",
      "character_orientation": "video"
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
    'kling-video/v3/motion-control/pro',
    arguments={'prompt': '',
         'image_url': 'https://example.com/input.jpg',
         'video_url': 'https://example.com/input.mp4',
         'keep_original_sound': 'yes',
         'character_orientation': 'video'},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/v3/motion-control/pro' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "",
  "image_url": "https://example.com/input.jpg",
  "video_url": "https://example.com/input.mp4",
  "keep_original_sound": "yes",
  "character_orientation": "video"
}
JSON
```

## Additional Documentation

# About

**Kling 3.0** uses the model ID `kling-video/v3/motion-control/pro`. Kling 3.0 Motion Control (Pro) generates videos by animating a source image according to the motion in a provided video. Users can control character orientation and choose to retain the original video's sound for customized motion-driven video creation.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/kling-video/v3/motion-control/pro` with a JSON body matching the parameters below.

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
| `prompt` | `string` | No | `""` | Prompt. |
| `image_url` | `string` | Yes | `—` | Image URL. |
| `video_url` | `string` | Yes | `—` | Video URL. |
| `keep_original_sound` | `string` | No | `"yes"` | Keep original sound. Options: yes, no. |
| `character_orientation` | `string` | No | `"video"` | Generate the orientation of the characters in the video, which can be selected to match the image or the video. Options: image, video. |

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
  "kling-video/v3/motion-control/pro",
  {
    input: {
      "prompt": "",
      "image_url": "https://example.com/input.jpg",
      "video_url": "https://example.com/input.mp4",
      "keep_original_sound": "yes",
      "character_orientation": "video"
    },
    withPolling: true,
  },
);

console.log(result);
```

```python control=language group=submit variant=python label=Python
import higgsfield_client

result = higgsfield_client.subscribe(
    'kling-video/v3/motion-control/pro',
    arguments={'prompt': '',
         'image_url': 'https://example.com/input.jpg',
         'video_url': 'https://example.com/input.mp4',
         'keep_original_sound': 'yes',
         'character_orientation': 'video'},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/v3/motion-control/pro' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "",
  "image_url": "https://example.com/input.jpg",
  "video_url": "https://example.com/input.mp4",
  "keep_original_sound": "yes",
  "character_orientation": "video"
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

- [Model page](https://console.higgsfield.ai/models/kling-video/v3/motion-control/pro)
- [This LLM-readable document](https://dash.higgsfield.ai/models/kling-video/v3/motion-control/pro/llms.txt)
