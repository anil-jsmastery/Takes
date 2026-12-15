# Kling O3

> Kling O3 Image Reference generates videos from one or multiple images using customizable prompts and settings like duration, aspect ratio, and sound. It supports both single and multi-shot workflows with options for intelligent or customized shot types.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/kling-video/o3/image-reference`
- **Model ID**: `kling-video/o3/image-reference`
- **Category**: image2video
- **Kind**: inference
- **Tags**: partners, commercial_use

## Pricing

Standard self-serve rates in USD per second of output video:

| Tier | Audio off | Audio on |
| --- | --- | --- |
| Standard (720p, mode=std) | $0.0683 | $0.0911 |
| Pro (1080p, mode=pro) | $0.0860 | $0.1075 |

Select audio with sound=off or sound=on. Total price = selected rate × output duration in seconds. For explicit multi-shot requests, output duration is the sum of the shot durations. Applicable customer discounts are reflected in the pricing API.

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

- **`mode`** (`string`, _optional_):
  - Default: `"std"`
  - Options: `std`, `pro`, `4k`

- **`sound`** (`string`, _optional_):
  - Default: `"off"`
  - Options: `on`, `off`

- **`prompt`** (`string`, _optional_):
  Write your prompt here

- **`duration`** (`integer`, _optional_):
  - Default: `5`

- **`elements`** (`list<string>`, _optional_):

- **`shot_type`** (`string`, _optional_):
  - Default: `"customize"`
  - Options: `customize`, `intelligent`

- **`image_urls`** (`list<string>`, _optional_):

- **`multi_shots`** (`boolean`, _optional_):
  - Default: `false`

- **`aspect_ratio`** (`string`, _optional_):
  - Options: `16:9`, `9:16`, `1:1`

- **`multi_prompt`** (`list<object>`, _optional_):

- **`last_frame_url`** (`string`, _optional_):

- **`first_frame_url`** (`string`, _optional_):

### Input JSON Schema

```json
{
  "if": {
    "properties": {
      "multi_shots": {
        "const": true
      }
    }
  },
  "else": {
    "required": [
      "prompt"
    ]
  },
  "then": {
    "required": [
      "multi_prompt"
    ]
  },
  "type": "object",
  "title": "Kling Omni Playground",
  "properties": {
    "mode": {
      "enum": [
        "std",
        "pro",
        "4k"
      ],
      "type": "string",
      "default": "std"
    },
    "sound": {
      "enum": [
        "on",
        "off"
      ],
      "type": "string",
      "default": "off"
    },
    "prompt": {
      "type": "string",
      "title": "Prompt",
      "description": "Write your prompt here"
    },
    "duration": {
      "type": "integer",
      "title": "Duration",
      "default": 5,
      "maximum": 15,
      "minimum": 3
    },
    "elements": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "shot_type": {
      "enum": [
        "customize",
        "intelligent"
      ],
      "type": "string",
      "default": "customize"
    },
    "image_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "title": "Image URL",
        "format": "uri"
      }
    },
    "multi_shots": {
      "type": "boolean",
      "default": false
    },
    "aspect_ratio": {
      "enum": [
        "16:9",
        "9:16",
        "1:1"
      ],
      "type": "string"
    },
    "multi_prompt": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "prompt": {
            "type": "string",
            "maxLength": 512
          },
          "duration": {
            "type": "integer",
            "maximum": 15,
            "minimum": 0
          }
        }
      },
      "maxItems": 6,
      "minItems": 1
    },
    "last_frame_url": {
      "type": "string",
      "title": "Last frame URL",
      "format": "uri"
    },
    "first_frame_url": {
      "type": "string",
      "title": "First frame URL",
      "format": "uri"
    }
  }
}
```

### Required Parameters Example

```json
{
  "mode": "std",
  "sound": "off",
  "duration": 5,
  "shot_type": "customize",
  "multi_shots": false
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
  "kling-video/o3/image-reference",
  {
    input: {
      "mode": "std",
      "sound": "off",
      "duration": 5,
      "shot_type": "customize",
      "multi_shots": false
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
    'kling-video/o3/image-reference',
    arguments={'mode': 'std',
         'sound': 'off',
         'duration': 5,
         'shot_type': 'customize',
         'multi_shots': False},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/o3/image-reference' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "mode": "std",
  "sound": "off",
  "duration": 5,
  "shot_type": "customize",
  "multi_shots": false
}
JSON
```

## Additional Documentation

# About

**Kling O3** uses the model ID `kling-video/o3/image-reference`. Kling O3 Image Reference generates videos from one or multiple images using customizable prompts and settings like duration, aspect ratio, and sound. It supports both single and multi-shot workflows with options for intelligent or customized shot types.

## 1. Calling the API

Send requests to `https://api.higgsfield.ai/kling-video/o3/image-reference` with a JSON body matching the parameters below.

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
| `mode` | `string` | No | `"std"` | Options: std, pro, 4k. |
| `sound` | `string` | No | `"off"` | Options: on, off. |
| `prompt` | `string` | No | `—` | Prompt. |
| `duration` | `integer` | No | `5` | Duration. Minimum: 3. Maximum: 15. |
| `elements` | `array[string]` | No | `—` |  |
| `shot_type` | `string` | No | `"customize"` | Options: customize, intelligent. |
| `image_urls` | `array[string]` | No | `—` |  |
| `multi_shots` | `boolean` | No | `false` |  |
| `aspect_ratio` | `string` | No | `—` | Options: 16:9, 9:16, 1:1. |
| `multi_prompt` | `array[object]` | No | `—` |  |
| `last_frame_url` | `string` | No | `—` | Last frame URL. |
| `first_frame_url` | `string` | No | `—` | First frame URL. |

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
  "kling-video/o3/image-reference",
  {
    input: {
      "mode": "std",
      "sound": "off",
      "duration": 5,
      "shot_type": "customize",
      "multi_shots": false
    },
    withPolling: true,
  },
);

console.log(result);
```

```python control=language group=submit variant=python label=Python
import higgsfield_client

result = higgsfield_client.subscribe(
    'kling-video/o3/image-reference',
    arguments={'mode': 'std',
         'sound': 'off',
         'duration': 5,
         'shot_type': 'customize',
         'multi_shots': False},
)

print(result)
```

```bash control=language group=submit variant=curl label=cURL
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/o3/image-reference' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "mode": "std",
  "sound": "off",
  "duration": 5,
  "shot_type": "customize",
  "multi_shots": false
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

- [Model page](https://console.higgsfield.ai/models/kling-video/o3/image-reference)
- [This LLM-readable document](https://dash.higgsfield.ai/models/kling-video/o3/image-reference/llms.txt)
