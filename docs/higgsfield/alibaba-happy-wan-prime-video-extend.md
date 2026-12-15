# Happy Wan Prime

> Continue your video with new action, expressive performances, and dynamic camera work, guided by your prompt.

## Overview

- **Endpoint**: `https://api.higgsfield.ai/alibaba/happy-wan-prime/video-extend`
- **Model ID**: `alibaba/happy-wan-prime/video-extend`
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
  - Default: `"video_extend"`

- **`prompt`** (`string`, _required_):

- **`duration`** (`integer`, _optional_):
  Generated video duration in seconds.
  - Default: `5`

- **`video_url`** (`string`, _required_):
  The video to continue. Maximum duration: 45 seconds.

- **`resolution`** (`string`, _optional_):
  - Default: `"1080p"`
  - Options: `480p`, `720p`, `1080p`

- **`generate_audio`** (`boolean`, _optional_):
  - Default: `true`

### Input JSON Schema

```json
{
  "type": "object",
  "title": "Happy Wan Prime Video Extend",
  "required": [
    "prompt",
    "video_url"
  ],
  "properties": {
    "mode": {
      "type": "string",
      "const": "video_extend",
      "default": "video_extend"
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
    "video_url": {
      "type": "string",
      "title": "Input video",
      "format": "uri",
      "description": "The video to continue. Maximum duration: 45 seconds."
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
  "mode": "video_extend",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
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
  "alibaba/happy-wan-prime/video-extend",
  {
    input: {
      "mode": "video_extend",
      "prompt": "A cinematic scene at sunset",
      "duration": 5,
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
    'alibaba/happy-wan-prime/video-extend',
    arguments={'mode': 'video_extend',
         'prompt': 'A cinematic scene at sunset',
         'duration': 5,
         'video_url': 'https://example.com/input.mp4',
         'resolution': '1080p',
         'generate_audio': True},
)

print(result)
```

### cURL

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/video-extend' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "mode": "video_extend",
  "prompt": "A cinematic scene at sunset",
  "duration": 5,
  "video_url": "https://example.com/input.mp4",
  "resolution": "1080p",
  "generate_audio": true
}
JSON
```

## Additional Documentation

# Happy Wan Prime Video Extend

Continue an existing video using a prompt that describes what happens next.

Endpoint: `POST https://api.higgsfield.ai/alibaba/happy-wan-prime/video-extend`.

## 1. Submit a request

Set `HF_KEY` to your `KEY_ID:KEY_SECRET` value in your server-side environment. Send the parameters as the JSON request body, without a `params` wrapper. Replace the example media URLs below with URLs that the service can download; signed URLs must remain valid while the inputs are being fetched.

```bash
curl --request POST \
  --url 'https://api.higgsfield.ai/alibaba/happy-wan-prime/video-extend' \
  --header "Authorization: Key $HF_KEY" \
  --header "Content-Type: application/json" \
  --data @- <<'JSON'
{
  "prompt": "Continue the camera movement as the paper boat drifts toward the bridge.",
  "video_url": "https://example.com/source.mp4",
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
| `prompt` | string | Yes | — | Describe how the scene should continue after the source clip. 1–25,000 characters. |
| `video_url` | URL string | Yes | — | URL of the source video; at most 45 seconds. |
| `duration` | integer | No | `5` | Generated output duration, in whole seconds. 2–45. |
| `resolution` | string | No | `"1080p"` | Output resolution. Allowed: `480p`, `720p`, `1080p`. |
| `generate_audio` | boolean | No | `true` | Whether to generate audio. |
| `mode` | string | No | `"video_extend"` | Fixed by this endpoint; omit it to use the default. Only accepted value: `"video_extend"`. |

## 3. Input requirements

`video_url` is required and its measured duration must be at most 45 seconds. `duration` controls generated output seconds. This endpoint does not expose `aspect_ratio`; send only the parameters listed below.

Automatic duration (`-1`) is not accepted by this endpoint. Use the exact parameter names in the table. Media URLs must be downloadable without an interactive login.

## 4. Pricing

Prices are in USD per second. The selected resolution determines the rate.

| Resolution | Input video / second | Output video / second |
| --- | ---: | ---: |
| 480p | $0.0408 | $0.068 |
| 720p | $0.084 | $0.14 |
| 1080p | $0.168 | $0.28 |

`price = input_video_seconds × input_rate + output_video_seconds × output_rate`

Input video seconds are the sum of the measured durations of all supplied video clips. Output video seconds are the requested `duration`.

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

- [Model page](https://console.higgsfield.ai/models/alibaba/happy-wan-prime/video-extend)
- [This LLM-readable document](https://dash.higgsfield.ai/models/alibaba/happy-wan-prime/video-extend/llms.txt)
