# Happy Wan Prime

> Combine up to 70 image, video, and audio references to control characters, scenes, and style in videos up to 45 seconds.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/alibaba/happy-wan-prime/reference-to-video`
- **Model ID**: `alibaba/happy-wan-prime/reference-to-video`
- **Category**: video2video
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
  - Default: `"omni_reference"`

- **`prompt`** (`string`, _required_):

- **`duration`** (`integer`, _optional_):
  Generated video duration in seconds.
  - Default: `5`

- **`audio_urls`** (`list<string>`, _optional_):

- **`image_urls`** (`list<string>`, _optional_):

- **`resolution`** (`string`, _optional_):
  - Default: `"1080p"`
  - Options: `480p`, `720p`, `1080p`

- **`video_urls`** (`list<string>`, _optional_):
  Reference videos, at most 45 seconds in total.

- **`aspect_ratio`** (`string`, _optional_):
  - Default: `"auto"`
  - Options: `auto`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`

- **`generate_audio`** (`boolean`, _optional_):
  - Default: `true`

### Input JSON Schema

```json
{
  "if": {
    "not": {
      "anyOf": [
        {
          "required": [
            "image_urls"
          ]
        },
        {
          "required": [
            "video_urls"
          ]
        }
      ]
    }
  },
  "then": {
    "required": [
      "audio_urls"
    ]
  },
  "type": "object",
  "title": "Happy Wan Prime Reference to Video",
  "required": [
    "prompt"
  ],
  "properties": {
    "mode": {
      "type": "string",
      "const": "omni_reference",
      "default": "omni_reference"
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
    "audio_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "maxItems": 10,
      "minItems": 1
    },
    "image_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "maxItems": 50,
      "minItems": 1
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
    "video_urls": {
      "type": "array",
      "items": {
        "type": "string",
        "format": "uri"
      },
      "maxItems": 10,
      "minItems": 1,
      "description": "Reference videos, at most 45 seconds in total."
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
  "mode": "omni_reference",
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
  "alibaba/happy-wan-prime/reference-to-video",
  {
    input: {
      "mode": "omni_reference",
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
    'alibaba/happy-wan-prime/reference-to-video',
    arguments={'mode': 'omni_reference',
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
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "mode": "omni_reference",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "resolution": "1080p",
  "aspect_ratio": "auto",
  "generate_audio": true
}
JSON
```

## Additional Documentation

# Happy Wan Prime Reference to Video

Generate a video guided by a prompt and reference images, video clips, or audio.

Endpoint: `POST https://api.higgsfield.ai/alibaba/happy-wan-prime/reference-to-video`.

## 1. Submit a request

Set `HF_KEY` to your `KEY_ID:KEY_SECRET` value in your server-side environment. Send the parameters as the JSON request body, without a `params` wrapper. Replace the example media URLs below with URLs that the service can download; signed URLs must remain valid while the inputs are being fetched.

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/reference-to-video' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "Use the reference clip to guide a slow camera move around the scene.",
  "video_urls": [
    "https://example.com/reference.mp4"
  ],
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
| `prompt` | string | Yes | — | Describe the scene and how the reference media should guide it. 1–25,000 characters. |
| `image_urls` | array of URL strings | Conditional | — | Reference image URLs; 1–50 items when supplied. |
| `video_urls` | array of URL strings | Conditional | — | Reference video URLs; 1–10 items, at most 45 seconds in total. |
| `audio_urls` | array of URL strings | Conditional | — | Reference audio URLs; 1–10 items when supplied. |
| `duration` | integer | No | `5` | Generated output duration, in whole seconds. 2–45. |
| `resolution` | string | No | `"1080p"` | Output resolution. Allowed: `480p`, `720p`, `1080p`. |
| `aspect_ratio` | string | No | `"auto"` | Output aspect ratio. Allowed: `auto`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`. |
| `generate_audio` | boolean | No | `true` | Whether to generate audio. |
| `mode` | string | No | `"omni_reference"` | Fixed by this endpoint; omit it to use the default. Only accepted value: `"omni_reference"`. |

## 3. Input requirements

Provide at least one non-empty array: `image_urls`, `video_urls`, or `audio_urls`. You may combine them. Omit unused arrays instead of sending empty arrays. Across all supplied video clips, measured input duration must be at most 45 seconds.

Automatic duration (`-1`) is not accepted by this endpoint. Use the exact parameter names in the table. Media URLs must be downloadable without an interactive login.

## 4. Pricing

Prices are in USD per second. The selected resolution determines the rate.

| Resolution | Input video / second | Output video / second |
| --- | ---: | ---: |
| 480p | $0.0408 | $0.068 |
| 720p | $0.084 | $0.14 |
| 1080p | $0.168 | $0.28 |

`price = input_video_seconds × input_rate + output_video_seconds × output_rate`

Input video seconds are the sum of the measured durations of all supplied video clips. Output video seconds are the requested `duration`. Image and audio references do not add input video seconds.

At 480p, 10 input seconds and 5 output seconds cost **$0.748**.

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

- [Model page](https://console.higgsfield.ai/models/alibaba/happy-wan-prime/reference-to-video)
- [This LLM-readable document](https://dash.higgsfield.ai/models/alibaba/happy-wan-prime/reference-to-video/llms.txt)
