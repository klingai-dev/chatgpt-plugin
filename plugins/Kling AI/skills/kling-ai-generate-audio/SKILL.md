---
name: kling-ai-generate-audio
description: Write Kling AI (可灵) Audio 1.0 prompts for dialogue, voiceovers, sound effects, ambience, and music, prepare fast or professional audio generation and edit settings, manage personal and official voices, and download full-mix or four-track MP3/WAV stems in ChatGPT and Codex.
---

# Kling AI audio generation and editing

If asked to skip workflows and only return the original text, preserve every character and space. Use no tools and add no labels, quotes or commentary. Use this entry first for routing on new creative audio objectives (including prompt-only requests): follow [creative workflow routing](../kling-ai/references/workflow-routing.md) before applying the creative rules below. If an official remote workflow is already active or is selected, stop using this skill and its references for that objective; follow the official package instead. If complete tool declarations confirm `skill_catalog` is absent or a successful catalog lookup has no match, continue with the bundled workflow unless the user explicitly required an official workflow. A catalog/read failure or incomplete tool discovery does not permit fallback.

If routing selects or retains `direct`, stop here and use the routing reference's [direct execution](../kling-ai/references/workflow-routing.md#direct-execution) path. None of the prompt guidance, workflow steps, or mode defaults below apply. Continue an existing `bundled` route without rediscovering the catalog.

A voice-library operation alone or downloading an existing completed audio result skips creative catalog routing.

Deliver the user's current step. For bundled prompt-only requests, read [Kling Audio 1.0](references/audio-workflows.md) and return the requested script or prompt verbatim-preserving any user-supplied dialogue. Skip account checks, uploads, model selection, unsolicited generation settings, and invitations to generate.

Follow the [core Kling AI skill](../kling-ai/SKILL.md) for OAuth connection, billing, single submission, MCP App display, and task status. Read [Kling Audio 1.0](references/audio-workflows.md) for detailed mode, slot, voice-library, and download rules.

## Gradual rollout and allowlist gate

Kling Audio 1.0 and the voice library are rolling out gradually. When `who_am_i` is available, check complete live `tools/list` declarations and `who_am_i` before calling `text_to_audio`, `audio_edit`, `voice_list`, `voice_create`, `voice_update`, `voice_delete`, or binding `VOICE_ID` in `omni_ref_video`—and especially before `voice_create` so local audio/video samples are not uploaded unnecessarily via `file_upload`—to confirm the tool, compatible models (such as `kling-audio-v1_0`), and `VOICE_ID` input type are enabled for the connected account.

**Host tool-namespace truncation fallback (when `who_am_i` itself is omitted from `tools/list` while authenticated Kling tools such as `text_to_audio` and `query_membership_and_credits` are exposed):**
- Do not block an exposed `text_to_audio`, `audio_edit`, or `voice_*` tool or misreport gradual-rollout unavailability solely because the host truncated trailing alphabetical tools (`voice_*`, `who_am_i`). Verify active authorization read-only with `query_membership_and_credits` before uploading local voice samples or submitting paid audio jobs.
- When `text_to_audio` is exposed without `who_am_i`, use `model: "kling-audio-v1_0"` with `arguments`: required `prompt`, optional `mode` (`"fast"` default or `"pro"`), and `count` (`"1"`). Omit `inputs` when no reference voices are used, or bind available `voiceId`s (from an exposed `voice_create`/`voice_list` call or supplied by the user) as consecutive `audio_1`..`audio_3` (`fast`) or `audio_1`..`audio_10` (`pro`) `{name, inputType: "VOICE_ID", voiceId}` entries. When `audio_edit` is exposed without `who_am_i`, use `model: "kling-audio-v1_0"` with `prompt`, `source_work` (`workRef` with `canEdit=true`), `count` (`"1"`), and optional `voice_2`..`voice_11` `VOICE_ID` inputs.
- If a required `voice_*` tool (such as `voice_create` or `voice_list`) is missing **together with `who_am_i`** while `text_to_audio` is exposed, treat it as host plugin tool-list truncation—not an account rollout refusal. Do not upload the local voice sample via `file_upload`; explain clearly that the current host session truncated trailing `voice_*` / `who_am_i` tools from the plugin tool list (no upload or paid generation was submitted), and offer to generate pure `text_to_audio` without reference voices or bind an existing `voiceId` if the user has one.

Treat the feature as gradual rollout only when `who_am_i` is available and confirms the tool, model, or `VOICE_ID` input is absent/empty, or when the server explicitly returns a gradual-rollout, allowlist, or account-permission refusal. In that case, explain clearly that the feature is rolling out gradually and is not yet enabled for this account, then stop. Do not ask the user to re-login, switch region or channel, retry, or call `feedback`.

## Workflow

For a request to continue after topping up credits, start with [resuming after a top-up](../kling-ai/references/tool-workflows.md#resuming-after-a-top-up) first.

1. **Ask for missing required sources first.** If a required source work (for `audio_edit`) or voice sample (for `voice_create`) is missing, ask for it and explain its role before discovery or uploads.
2. **Verify connection and rollout eligibility.** Create or reuse the objective's UUIDv7 `taskTraceId`, verify the connection (`who_am_i` when declared, otherwise `query_membership_and_credits`), and apply the gradual rollout and host-truncation rules above. Prefer live `who_am_i` modes, counts, input types, and weighted length limits (`maxWeightedLength`), using the `kling-audio-v1_0` fallback above only when `who_am_i` was omitted by host truncation. Ask before shortening user-supplied dialogue.
3. **Resolve voices or edit source.**
   - Use `voice_list` (when declared) to resolve personal `userVoices` and official `ttsVoices`. Ask the user to choose when names are ambiguous. Official voices are read-only; express desired delivery in the prompt.
   - To create a personal voice on explicit request, confirm `voice_create` is enabled first, verify live name, file size, and duration limits, upload a clear single-speaker local sample via `file_upload` (see [asset workflows](../kling-ai/references/asset-workflows.md#local-media-uploads)), then call `voice_create`. Rename with `voice_update`; confirm the exact ID before `voice_delete`.
   - For `audio_edit`, query the known completed task and confirm `canEdit=true`. Pass its latest opaque `workRef` as `source_work` in `arguments[]`. Fast-mode works cannot be edited.
4. **Bind slots and prepare settings.**
   - `text_to_audio`: fast mode accepts 0–3 reference voices and returns a full mix; professional mode (`mode=pro`) accepts 0–10 voices, supports later edits, and offers four stems (`mix`, `voice`, `sfx`, `music`). Number voice slots consecutively from `audio_1` using `{name, inputType: "VOICE_ID", voiceId}` and bind each in the prompt (e.g., `<<<audio_1>>>`).
   - `audio_edit`: the source work occupies `audio_1`; additional voices use consecutive `voice_2` through `voice_11` slots and matching tags (e.g., `<<<voice_2>>>`).
   - Verify the serialized request against the [MCP contract](../kling-ai/references/mcp-contract.md).
5. **Confirm and submit once.** Show the tool, model, mode, count, prompt, edit source, and voice bindings. Follow [billing and single submission](../kling-ai/SKILL.md#billing-and-single-submission): immediately before a paid submission check `query_membership_and_credits`, then submit once.
6. **Playback and downloads.** Let the displayed MCP App handle progress, playback, and interactive downloads. Without it, query the known `generationId` and report available full-mix links (`audio_mp3`, `audio_wav`), `durationMs`, `canEdit`, and `audioDownload`. For an explicit download, use the latest `workRef`, confirm the format in `audioDownload.formats`, and call `query_tasks` with `download: {workRef, format}` (requesting MP3 and WAV sequentially if both are wanted). Downloading an existing result never requires a new generation.
