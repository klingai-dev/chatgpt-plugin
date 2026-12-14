# Kling AI MCP input and output contract

This reference records only stable tool-level constraints. Always take models, defaults, enums, required fields, item limits, and media inputs from the current `tools/list` and `who_am_i` response.

## Tool groups

- Discovery and account: `who_am_i`, `query_membership_and_credits`, `logout`
- Generation and status: `text_to_image`, `image_to_image`, `text_to_video`, `image_to_video`, `draft_to_final_video`, `omni_ref_video`, `motion_control`, `text_to_audio`, `audio_edit`, `query_tasks`
- Media and reuse: `file_upload`, `voice_list`, `voice_create`, `voice_update`, `voice_delete`, `motion_library_list`, `element_create`, `element_list`, `element_get`, `element_update`, `element_delete`

Call only tools that exist in the current tool list.

## Generation request

- Generation tools use `model`, `arguments[]`, `inputs[]`, `rationale`, and `taskTraceId`.
- Always pass a nonblank top-level `model` using the canonical ID returned by `who_am_i` for the selected tool (or `"kling-audio-v1_0"` when `who_am_i` is omitted by host tool-namespace truncation for an exposed `text_to_audio` or `audio_edit` call; see the [audio workflow](../../kling-ai-generate-audio/references/audio-workflows.md)), even if the tool's `required` list omits it.
- Each `arguments[]` item is `{name, value}`. Supply each required argument once. When the model requires `prompt`, use a nonblank prompt unless it permits an empty value and that matches the user's intent (for example, `kling-video-v4_5_preview` on `image_to_video` allows an explicit empty prompt `""` when `first_image` is supplied, and `draft_to_final_video` takes `arguments: [{"name": "source_work", "value": "<latest workRef>"}]` while omitting `prompt` and `inputs` because they are restored server-side). Encode values as strings when required by the live tool and use the selected model's declared resolution enum and conditions.
- URL inputs use `{name, inputType, url}`; voice-ID inputs use `{name, inputType: "VOICE_ID", voiceId}` as described in the [audio workflow](../../kling-ai-generate-audio/references/audio-workflows.md). Supply every required slot for the selected model and use exact schema literals such as `URL` when declared. Use the [complete uploaded media reference](asset-workflows.md#local-media-uploads) for uploaded inputs.
- Before submission, verify a 1:1 match between required assets, slots and prompt roles. Preserve fixed frames, approved order and prompt numbering. For interchangeable image slots in multi-reference video, use a clear face or the whole featured product as `image_1` when available. Keep a compatible source video in its declared video slot.
- `rationale` explains the user's objective and parameter choices. It does not replace the generation prompt.
- `taskTraceId` is a UUIDv7. Reuse it for one objective and create a fresh value for an unrelated objective.

Use current `who_am_i` definitions for the selected pair. Refresh stale definitions before submission. When a tool description conflicts with a model declaration, apply the stricter constraint and stop an unsafe submission.

Bind each requested setting to its own argument when the selected model supports it. For example, if the live schema declares these names and values, a seven-second vertical clip uses:

```json
{
  "model": "<canonical ID from who_am_i>",
  "arguments": [
    {"name": "prompt", "value": "The creative description..."},
    {"name": "duration", "value": "7"},
    {"name": "aspect_ratio", "value": "9:16"}
  ]
}
```

Apply the same binding to requested resolution, count, and sound controls. Use the live input slots for reference media. A duration mentioned in the prompt alone leaves the actual duration setting unchanged. An equivalent fixed model setting needs no additional argument. Before submission, verify the serialized arguments and inputs against the brief, then use those effective settings in the result summary.

## Stable gates

- `text_to_image` and `text_to_video` do not use Elements. `kling-video-v4_5_preview` also does not use Elements, intermediate `keyframe_*` inputs, or reference audio/video. Never pass `elements` or an `<<<id>>>` binding to them.
- On `kling-video-v4_5_preview` `image_to_video`, `first_image` is required: pass `first_image` alone or `first_image` + `tail_image`; never submit `tail_image` without `first_image`.
- `draft_to_final_video` upgrades a completed, non-expired 480p draft (`canUpscaleFinal=true` in `query_tasks`) to 1080p final with `model: "kling-video-v4_5_preview"` and `arguments: [{"name": "source_work", "value": "<latest workRef>"}]`; omit `prompt` and `inputs`.
- Video modification / editing has no separate `video_edit` tool: use `omni_ref_video` (`kling-video-v4_0`) with `video_1` (`URL`) bound to `works[].url` (never `workRef`), subject to `inputs.video_*:shortEdgePx >= 700` and `3`–`30`s duration (`480p` drafts must be upgraded to `1080p` via `draft_to_final_video` first; `1080p` videos `> 30s` cannot be modified).
- Call `element_get` before using an Element. Use an image Element only with a model whose live schema explicitly supports its resource type, including compatible `omni_ref_video` models. Use a video Element only with a video model whose live schema explicitly supports it.
- `motion_control` requires a subject image. Follow the tool description when choosing exactly one motion source: a library `motionId` or a source video.
- When a model requires media from `file_upload`, do not pass a local path or arbitrary external URL directly.
- Never pass an undeclared argument, input name, or enum value.

## Elements

- An image Element uses a cover and the provider-allowed number of secondary images. Do not combine it with a video resource.
- A video Element uses a video resource and may include voice only when the tool allows it. Do not combine it with cover or secondary images.
- Use only tags declared by the tool description.
- Call `element_get` before `element_update`, then update the complete object so omitted fields are not cleared accidentally.
- Obtain explicit user confirmation before deletion or a delete-and-recreate workflow.

## Known results

- A generation submission normally returns `generationId` and `status`, and may return `creditsConsumed`.
- `query_tasks` requires a known `generationId`. It normally returns status, timestamps, and `works[]`. Keep using the known ID when the query response omits it. A work may include primary media, unwatermarked media, cover URLs, and—for 480p draft videos—`sampleInfo` (`isSample`, `ttlDays`, `expireTime`, `isExpired`, `expireTip`), `canUpscaleFinal`, and `workRef`. Determine terminal state and media semantics from the live response.
- Signed URLs may expire. Never log them or treat them as permanent asset identifiers.
- For a tool without a public output schema, use the real response as returned. Do not invent fields or success states.
