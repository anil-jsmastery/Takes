# Kling 4.0 Flash

> Animate one image as the first frame of a 720p video with Kling 4.0 Flash. Add an optional prompt and choose a duration from 3 to 20 seconds. Output dimensions follow the input image.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/kling-video/v4.0-flash/image-to-video`
- **Model ID**: `kling-video/v4.0-flash/image-to-video`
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

- **`prompt`** (`string`, _optional_):
  - Default: `""`

- **`duration`** (`integer`, _optional_):
  Requested output duration in seconds, from 3 to 20.
  - Default: `10`

- **`image_url`** (`string`, _required_):

- **`resolution`** (`string`, _optional_):
  - Default: `"720p"`
  - Options: `720p`

### Input JSON Schema

```json
{
  "type": "object",
  "required": [
    "image_url"
  ],
  "properties": {
    "prompt": {
      "type": "string",
      "default": ""
    },
    "duration": {
      "type": "integer",
      "default": 10,
      "maximum": 20,
      "minimum": 3,
      "description": "Requested output duration in seconds, from 3 to 20."
    },
    "image_url": {
      "type": "string",
      "format": "uri",
      "minLength": 1
    },
    "resolution": {
      "enum": [
        "720p"
      ],
      "type": "string",
      "default": "720p"
    }
  },
  "additionalProperties": false
}
```

### Required Parameters Example

```json
{
  "prompt": "",
  "duration": 10,
  "image_url": "https://example.com/input.jpg",
  "resolution": "720p"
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
  "kling-video/v4.0-flash/image-to-video",
  {
    input: {
      "prompt": "",
      "duration": 10,
      "image_url": "https://example.com/input.jpg",
      "resolution": "720p"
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
    'kling-video/v4.0-flash/image-to-video',
    arguments={'prompt': '',
         'duration': 10,
         'image_url': 'https://example.com/input.jpg',
         'resolution': '720p'},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/kling-video/v4.0-flash/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "",
  "duration": 10,
  "image_url": "https://example.com/input.jpg",
  "resolution": "720p"
}
JSON
```

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/kling-video/v4.0-flash/image-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/kling-video/v4.0-flash/image-to-video/llms.txt)
