# Video model fit and Omni-Ref

Compare compatible dedicated video and Omni-Ref tools using the [live discovery workflow](../../kling-ai/SKILL.md#model-discovery). A text-only request can use an Omni-Ref model that accepts zero media inputs. A model's arguments and inputs apply only to its own tool/model pair.

## Kling 4.0 and Kling 4.0 Flash

- Match a named model to the complete name or alias in the account's live discovery results. Confirm that the selected tool and model support the requested settings.
- Kling 4.0 supports first, last, and intermediate keyframes for image-to-video, and Omni-Ref with images, videos, audio, and Elements. It supports 3–30 seconds at 720p, with 1080p and 4K for eligible accounts.
- Kling 4.0 Flash uses a single first frame for image-to-video and supports Omni-Ref with images, videos, and Elements. Its documented duration is 3–20 seconds at 720p. For a separate audio reference, use Kling 4.0 Omni-Ref when its live schema exposes an audio input slot.

## HDR output

- 调用 `who_am_i` 检查对应的 `text_to_video`、`image_to_video` 或 `omni_ref_video` 模型。不要假定视频支持 `4k`，HDR 可用分辨率完全以 `who_am_i` 实时声明为准（例如 `1080p` 或模型实时声明的其他 HDR 分辨率）。仅当实时模型声明支持对应分辨率的 HDR 且当前账号满足条件时，使用标准版可灵 4.0（`kling-video-v4_0`）。
- 在 `arguments` 中同时传入 `{"name":"hdr","value":"hdr"}` 以及实时声明兼容的 `resolution`（如 `1080p`，仅在 `who_am_i` 明确声明支持时才使用 `4k`）。默认 HDR 模式为 `none`，只传分辨率不会开启 HDR。若用户要求 HDR 但未指定分辨率，在实时声明支持的 HDR 分辨率中按视频质量默认值选择（支持时优先 `1080p`）。
- 可灵 4.0 Flash 仅支持 720p SDR。若用户要求当前不支持的分辨率（如 `4K`），或请求的 HDR 与分辨率组合冲突、当前账号未开放，提交前先向用户说明实时限制并询问是否调整，绝不静默降级。
- If a video supplied for Omni-Ref or editing is known to be HDR, ask for an SDR copy before using it as an input.

## Sound and shot requirements

- Required silence needs a declared setting that disables sound or an explicit guarantee of silent output. Check both generated sound and retained source sound before ranking candidates. A text-to-video name, an absent audio field, or a prompt requesting silence does not establish this capability.
- Check the selected model's own `arguments` and `inputs` for audio references, generated sound, and original-sound retention. Apply declared dependencies and mutual exclusions such as `enable_audio` versus `keepOriginalSound`. Disable unrequested sound or other content-expanding defaults when a legal off value exists. Omitting `music_prompt` does not guarantee no music.
- For a continuous-shot request, describe the shot in the prompt. If a smart-shot control such as `prefer_multi_shots` only allows `true`, follow the live schema and explain the limit. A fixed true value does not establish that every result has cuts. A hard single-shot requirement needs a declared guarantee before submission.

## References and binding

- Identify each reference's intended role: start frame, end frame, identity, product, style, video, or audio. Use only the selected model's declared input names and types. Do not reuse a model name or argument from another tool unless the current tool also declares it.
- For a named Element, list and resolve its real ID, then call `element_get`. Follow [asset workflows](../../kling-ai/references/asset-workflows.md#using-elements-in-generation) for both the structured `elements` binding and prompt reference. Verify resource-type support; an Element does not replace a required image.
- Put audio in the model-declared audio input slot. Distinguish music, rhythm, or another supported reference purpose. An audio reference and generated-sound controls are separate settings; enabling sound does not supply audio or guarantee voice cloning or exact dialogue. 在 `omni_ref_video` 中绑定 `VOICE_ID` 之前，先核对实时 `tools/list` 和 `who_am_i` 确认模型支持 `VOICE_ID` 输入；若不可用或服务端返回灰度/白名单/权限拒绝，说明该功能正在逐步放量、当前账号暂未开通并停止（不重新登录、不切换地区/渠道、不重试、不调用 `feedback`）。
- Check required inputs, per-type limits, combined limits, durations, and mutually exclusive settings. Preserve every user-required reference; if the combination is unsupported, explain the restriction before submission.
- Reuse accepted attachment references or complete the live upload workflow. Never submit a local path or invent a media URL.

## Submission

Follow the core submission rules, including any requirement in the current tool description to explain reference-video charges. Do not invent prices. Retain `generationId` and follow the shared progress and result rules. When the host displays the MCP App, use it to show the result. Missing tools, failed discovery, or unsupported references do not authorize a different workflow or another submission.
