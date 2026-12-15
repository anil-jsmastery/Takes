# Kling 2.6 Pro

> Kling 2.6 Pro Image to Video generates short videos from a single image URL using a text prompt to guide the transformation. Users can customize video duration, aspect ratio, sound inclusion, and CFG scale to control creativity and output style.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/kling-video/v2.6/pro/image-to-video`
- **Model ID**: `kling-video/v2.6/pro/image-to-video`
- **Category**: image2video
- **Kind**: inference
- **Tags**: partners, commercial_use

## Pricing

Standard self-serve rates in USD per second of output video at 1080p: audio off (sound=off): $0.0666; audio on (sound=on): $0.1332. Total price = selected rate × output duration in seconds. Applicable customer discounts are reflected in the pricing API.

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

- **`sound`** (`string`, _optional_):
  - Default: `"on"`
  - Options: `on`, `off`

- **`prompt`** (`string`, _required_):
  Write your prompt here

- **`duration`** (`integer`, _optional_):
  - Default: `5`
  - Options: `5`, `10`

- **`cfg_scale`** (`number`, _optional_):
  - Default: `0.5`

- **`image_url`** (`string`, _required_):

- **`aspect_ratio`** (`string`, _optional_):
  - Options: `16:9`, `9:16`, `1:1`

### Input JSON Schema

```json
{
  "type": "object",
  "title": "Kling 2.6 Playground",
  "required": [
    "prompt",
    "image_url"
  ],
  "properties": {
    "sound": {
      "enum": [
        "on",
        "off"
      ],
      "type": "string",
      "title": "Generate sound",
      "default": "on"
    },
    "prompt": {
      "type": "string",
      "title": "Prompt",
      "description": "Write your prompt here"
    },
    "duration": {
      "enum": [
        5,
        10
      ],
      "type": "integer",
      "title": "Duration",
      "default": 5
    },
    "cfg_scale": {
      "type": "number",
      "title": "CFG Scale",
      "default": 0.5,
      "maximum": 1,
      "minimum": 0,
      "multipleOf": 0.01
    },
    "image_url": {
      "type": "string",
      "title": "Image URL",
      "format": "uri"
    },
    "aspect_ratio": {
      "enum": [
        "16:9",
        "9:16",
        "1:1"
      ],
      "type": "string",
      "title": "Aspect ratio"
    }
  }
}
```

### Required Parameters Example

```json
{
  "sound": "on",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "cfg_scale": 0.5,
  "image_url": "https://example.com/input.jpg"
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
  "kling-video/v2.6/pro/image-to-video",
  {
    input: {
      "sound": "on",
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "cfg_scale": 0.5,
      "image_url": "https://example.com/input.jpg"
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
    'kling-video/v2.6/pro/image-to-video',
    arguments={'sound': 'on',
         'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'cfg_scale': 0.5,
         'image_url': 'https://example.com/input.jpg'},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/v2.6/pro/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "sound": "on",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "cfg_scale": 0.5,
  "image_url": "https://example.com/input.jpg"
}
JSON
```

## Additional Documentation

# About

**Kling 2.6 Pro** uses the model ID `kling-video/v2.6/pro/image-to-video`. Kling 2.6 Pro Image to Video generates short videos from a single image URL using a text prompt to guide the transformation. Users can customize video duration, aspect ratio, sound inclusion, and CFG scale to control creativity and output style.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/kling-video/v2.6/pro/image-to-video` with a JSON body matching the parameters below.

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
| `sound` | `string` | No | `"on"` | Generate sound. Options: on, off. |
| `prompt` | `string` | Yes | `—` | Prompt. |
| `duration` | `integer` | No | `5` | Duration. Options: 5, 10. |
| `cfg_scale` | `number` | No | `0.5` | CFG Scale. Minimum: 0. Maximum: 1. |
| `image_url` | `string` | Yes | `—` | Image URL. |
| `aspect_ratio` | `string` | No | `—` | Aspect ratio. Options: 16:9, 9:16, 1:1. |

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
  "kling-video/v2.6/pro/image-to-video",
  {
    input: {
      "sound": "on",
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "cfg_scale": 0.5,
      "image_url": "https://example.com/input.jpg"
    },
    withPolling: true,
  },
);

console.log(result);
```

```python control=language group=submit variant=python label=Python
import higgsfield_client

result = higgsfield_client.subscribe(
    'kling-video/v2.6/pro/image-to-video',
    arguments={'sound': 'on',
         'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'cfg_scale': 0.5,
         'image_url': 'https://example.com/input.jpg'},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/v2.6/pro/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "sound": "on",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "cfg_scale": 0.5,
  "image_url": "https://example.com/input.jpg"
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

- [Model page](https://console.higgsfield.ai/models/kling-video/v2.6/pro/image-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/kling-video/v2.6/pro/image-to-video/llms.txt)
