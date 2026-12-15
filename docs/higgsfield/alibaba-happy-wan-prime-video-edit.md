# Happy Wan Prime

> Apply multiple targeted edits to characters, objects, and specific moments, even across long clips and rapid scene changes.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/alibaba/happy-wan-prime/video-edit`
- **Model ID**: `alibaba/happy-wan-prime/video-edit`
- **Category**: video2video
- **Kind**: inference

## Pricing

USD per second by resolution (480p / 720p / 1080p): input video $0.0408 / $0.084 / $0.168; output video $0.068 / $0.14 / $0.28. Price = total measured input video seconds × input rate + output seconds × output rate. Output seconds equal the measured source video duration.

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
  - Default: `"video_edit"`

- **`prompt`** (`string`, _required_):

- **`duration`** (`integer`, _optional_):
  Output duration follows the measured source video duration.
  - Default: `-1`

- **`video_url`** (`string`, _required_):
  The video to edit. Maximum duration: 45 seconds.

- **`audio_urls`** (`list<string>`, _optional_):
  Optional audio references to guide the edit.

- **`image_urls`** (`list<string>`, _optional_):
  Optional images to guide the edit.

- **`resolution`** (`string`, _optional_):
  - Default: `"1080p"`
  - Options: `480p`, `720p`, `1080p`

- **`generate_audio`** (`boolean`, _optional_):
  - Default: `true`

### Input JSON Schema

```json
{
  "type": "object",
  "title": "Happy Wan Prime Video Edit",
  "required": [
    "prompt",
    "video_url"
  ],
  "properties": {
    "mode": {
      "type": "string",
      "const": "video_edit",
      "default": "video_edit"
    },
    "prompt": {
      "type": "string",
      "maxLength": 25000,
      "minLength": 1
    },
    "duration": {
      "type": "integer",
      "const": -1,
      "default": -1,
      "description": "Output duration follows the measured source video duration."
    },
    "video_url": {
      "type": "string",
      "title": "Input video",
      "format": "uri",
      "description": "The video to edit. Maximum duration: 45 seconds."
    },
    "audio_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "title": "Reference audio",
      "maxItems": 10,
      "minItems": 1,
      "description": "Optional audio references to guide the edit."
    },
    "image_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "title": "Reference images",
      "maxItems": 50,
      "minItems": 1,
      "description": "Optional images to guide the edit."
    },
    "resolution": {
      "enum": [
        "480p",
        "720p",
        "1080p"
      ],
      "type": "string",
      "default": "1080p"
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
  "mode": "video_edit",
  "prompt": "A cinematic scene at sunset",
  "duration": -1,
  "video_url": "https://example.com/input.mp4",
  "resolution": "1080p",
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
  "alibaba/happy-wan-prime/video-edit",
  {
    input: {
      "mode": "video_edit",
      "prompt": "A cinematic scene at sunset",
      "duration": -1,
      "video_url": "https://example.com/input.mp4",
      "resolution": "1080p",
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
    'alibaba/happy-wan-prime/video-edit',
    arguments={'mode': 'video_edit',
         'prompt': 'A cinematic scene at sunset',
         'duration': -1,
         'video_url': 'https://example.com/input.mp4',
         'resolution': '1080p',
         'generate_audio': True},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/video-edit' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "mode": "video_edit",
  "prompt": "A cinematic scene at sunset",
  "duration": -1,
  "video_url": "https://example.com/input.mp4",
  "resolution": "1080p",
  "generate_audio": true
}
JSON
```

## Additional Documentation

# Happy Wan Prime Video Edit

Edit an existing video using a prompt and optional reference media. Output duration follows the source clip.

Endpoint: `POST https://api.higgsfield.ai/alibaba/happy-wan-prime/video-edit`.

## 1. Submit a request

Set `HF_KEY` to your `KEY_ID:KEY_SECRET` value in your server-side environment. Send the parameters as the JSON request body, without a `params` wrapper. Replace the example media URLs below with URLs that the service can download; signed URLs must remain valid while the inputs are being fetched.

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/video-edit' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "Change the scene to early morning light while keeping the camera movement.",
  "video_url": "https://example.com/source.mp4",
  "duration": -1,
  "resolution": "480p",
  "generate_audio": true
}
JSON
```

The response contains `request_id`, `status`, `status_url`, and `cancel_url`. Submission is asynchronous; a queued response is not the generated video.

## 2. Parameters

| Parameter | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `prompt` | string | Yes | — | Describe the changes to make to the source video. 1–25,000 characters. |
| `video_url` | URL string | Yes | — | URL of the source video; at most 45 seconds. |
| `image_urls` | array of URL strings | No | — | Reference image URLs; 1–50 items when supplied. |
| `audio_urls` | array of URL strings | No | — | Reference audio URLs; 1–10 items when supplied. |
| `duration` | integer | No | `-1` | Fixed at `-1`: output follows the measured source duration. Only accepted value: `-1`. |
| `resolution` | string | No | `"1080p"` | Output resolution. Allowed: `480p`, `720p`, `1080p`. |
| `generate_audio` | boolean | No | `true` | Whether to generate audio. |
| `mode` | string | No | `"video_edit"` | Fixed by this endpoint; omit it to use the default. Only accepted value: `"video_edit"`. |

## 3. Input requirements

`video_url` is required and its measured duration must be at most 45 seconds. Optional reference arrays must be non-empty when supplied. Keep `duration` at `-1`, or omit it to use that default. The edit follows the measured source duration.

A positive `duration` is not accepted by this endpoint. Use the exact parameter names in the table. Media URLs must be downloadable without an interactive login.

## 4. Pricing

Prices are in USD per second. The selected resolution determines the rate.

| Resolution | Input video / second | Output video / second |
| --- | ---: | ---: |
| 480p | $0.0408 | $0.068 |
| 720p | $0.084 | $0.14 |
| 1080p | $0.168 | $0.28 |

`price = input_video_seconds × input_rate + output_video_seconds × output_rate`

Both input and output video seconds use the measured source clip duration. For a 10-second source clip, the bill includes 10 input seconds and 10 output seconds.

At 480p, 10 input seconds and 10 output seconds cost **$1.088**.

Input video duration is measured before charging. You do not supply duration measurements in the request.

## 5. Get the result

Poll the returned `status_url` using the same authorization header. Set `REQUEST_ID` to the value returned by submission:

```bash
curl --request GET \
  --url "https://api.higgsfield.ai/requests/$REQUEST_ID/status" \
  --header "Authorization: Key $HF_KEY"
```

While processing, `status` is `queued` or `in_progress`. When it is `completed`, the generated video URL is in `video.url`. Terminal failures use `failed` or `nsfw` and include an `error` message; canceled requests use `canceled`.

## 6. Validation and failures

Invalid parameter values or missing required inputs return HTTP 400. Unreachable media or video inputs over the duration limit can fail during preprocessing after the request has been accepted. Check the status response for the failure message before retrying.

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/alibaba/happy-wan-prime/video-edit)
- [This LLM-readable document](https://dash.higgsfield.ai/models/alibaba/happy-wan-prime/video-edit/llms.txt)
