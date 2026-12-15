# Happy Wan Prime

> Animate images into cinematic scenes with expressive characters, dynamic camera moves, and multilingual dialogue.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/alibaba/happy-wan-prime/image-to-video`
- **Model ID**: `alibaba/happy-wan-prime/image-to-video`
- **Category**: image2video
- **Kind**: inference

## Pricing

USD per second by resolution (480p / 720p / 1080p): input video $0.0408 / $0.084 / $0.168; output video $0.068 / $0.14 / $0.28. Price = total measured input video seconds × input rate + output seconds × output rate. Output seconds equal the requested duration.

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
  - Default: `"i2v"`

- **`prompt`** (`string`, _required_):

- **`duration`** (`integer`, _optional_):
  Generated video duration in seconds.
  - Default: `5`

- **`image_url`** (`string`, _optional_):

- **`resolution`** (`string`, _optional_):
  - Default: `"1080p"`
  - Options: `480p`, `720p`, `1080p`

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"auto"`
  - Options: `auto`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`

- **`end_image_url`** (`string`, _optional_):

- **`generate_audio`** (`boolean`, _optional_):
  - Default: `true`

### Input JSON Schema

```json
{
  "if": {
    "not": {
      "required": [
        "image_url"
      ]
    }
  },
  "then": {
    "required": [
      "end_image_url"
    ]
  },
  "type": "object",
  "title": "Happy Wan Prime Image to Video",
  "required": [
    "prompt"
  ],
  "properties": {
    "mode": {
      "type": "string",
      "const": "i2v",
      "default": "i2v"
    },
    "prompt": {
      "type": "string",
      "maxLength": 25000,
      "minLength": 1
    },
    "duration": {
      "type": "integer",
      "default": 5,
      "maximum": 45,
      "minimum": 2,
      "description": "Generated video duration in seconds."
    },
    "image_url": {
      "type": "string",
      "format": "uri"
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
    "aspect_ratio": {
      "enum": [
        "auto",
        "21:9",
        "16:9",
        "4:3",
        "1:1",
        "3:4",
        "9:16"
      ],
      "type": "string",
      "default": "auto"
    },
    "end_image_url": {
      "type": "string",
      "format": "uri"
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
  "mode": "i2v",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "auto",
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
  "alibaba/happy-wan-prime/image-to-video",
  {
    input: {
      "mode": "i2v",
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
      "resolution": "1080p",
      "aspect_ratio": "auto",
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
    'alibaba/happy-wan-prime/image-to-video',
    arguments={'mode': 'i2v',
         'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'resolution': '1080p',
         'aspect_ratio': 'auto',
         'generate_audio': True},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "mode": "i2v",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "auto",
  "generate_audio": true
}
JSON
```

## Additional Documentation

# Happy Wan Prime Image to Video

Animate an image using a prompt. Supply a start frame, an end frame, or both.

Endpoint: `POST https://api.higgsfield.ai/alibaba/happy-wan-prime/image-to-video`.

## 1. Submit a request

Set `HF_KEY` to your `KEY_ID:KEY_SECRET` value in your server-side environment. Send the parameters as the JSON request body, without a `params` wrapper. Replace the example media URLs below with URLs that the service can download; signed URLs must remain valid while the inputs are being fetched.

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/image-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "The camera slowly moves closer as the leaves sway in a light breeze.",
  "image_url": "https://example.com/start-frame.png",
  "duration": 5,
  "resolution": "480p",
  "generate_audio": true
}
JSON
```

The response contains `request_id`, `status`, `status_url`, and `cancel_url`. Submission is asynchronous; a queued response is not the generated video.

## 2. Parameters

| Parameter | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `prompt` | string | Yes | — | Describe the motion and camera movement for the supplied frame or frames. 1–25,000 characters. |
| `image_url` | URL string | Conditional | — | URL of the start-frame image. |
| `end_image_url` | URL string | Conditional | — | URL of the end-frame image. |
| `duration` | integer | No | `5` | Generated output duration, in whole seconds. 2–45. |
| `resolution` | string | No | `"1080p"` | Output resolution. Allowed: `480p`, `720p`, `1080p`. |
| `aspect_ratio` | string | No | `"auto"` | Output aspect ratio. Allowed: `auto`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`. |
| `generate_audio` | boolean | No | `true` | Whether to generate audio. |
| `mode` | string | No | `"i2v"` | Fixed by this endpoint; omit it to use the default. Only accepted value: `"i2v"`. |

## 3. Input requirements

Provide at least one of `image_url` or `end_image_url`. Start-only, end-only, and start-plus-end requests are accepted. These images do not add input video seconds to the price.

Automatic duration (`-1`) is not accepted by this endpoint. Use the exact parameter names in the table. Media URLs must be downloadable without an interactive login.

## 4. Pricing

Prices are in USD per second. The selected resolution determines the rate.

| Resolution | Input video / second | Output video / second |
| --- | ---: | ---: |
| 480p | $0.0408 | $0.068 |
| 720p | $0.084 | $0.14 |
| 1080p | $0.168 | $0.28 |

`price = input_video_seconds × input_rate + output_video_seconds × output_rate`

There is no input video in this mode, so input video seconds are zero. Only the requested output duration is charged.

At 480p, 0 input seconds and 5 output seconds cost **$0.34**.

## 5. Get the result

Poll the returned `status_url` using the same authorization header. Set `REQUEST_ID` to the value returned by submission:

```bash
curl --request GET \
  --url "https://api.higgsfield.ai/requests/$REQUEST_ID/status" \
  --header "Authorization: Key $HF_KEY"
```

While processing, `status` is `queued` or `in_progress`. When it is `completed`, the generated video URL is in `video.url`. Terminal failures use `failed` or `nsfw` and include an `error` message; canceled requests use `canceled`.

## 6. Validation and failures

Invalid parameter values or missing required inputs return HTTP 400. Check a failed status response for its `error` message before retrying.

## Additional Resources

- [Model page](https://console.higgsfield.ai/models/alibaba/happy-wan-prime/image-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/alibaba/happy-wan-prime/image-to-video/llms.txt)
