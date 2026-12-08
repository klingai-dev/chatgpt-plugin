# Kling Audio 1.0

For a bundled prompt-only request, deliver the requested script or prompt. Keep supplied dialogue verbatim. Describe audible events in time order, including delivery, pauses, ambience, sound effects and the level of the music beneath speech. For edits, identify what should change and what should stay. Check the live `maxWeightedLength` before submission and ask before shortening the user's lines.

## Prepare generation or editing

1. Ask for any missing required source before discovery or upload. Read the selected tool's complete schema and verify a compatible model such as `kling-audio-v1_0` using `who_am_i`. Use only live modes, counts, input types and limits.
2. For `text_to_audio`, fast mode accepts zero to three voices and returns a full mix. Professional mode (`mode=pro`) accepts zero to ten, supports later edits and offers four stems (mix, voice, sfx, music). Number voice slots consecutively from `audio_1` and bind each one in the prompt, e.g. `<<<audio_1>>>`.
3. For `audio_edit`, query the known completed task and check `canEdit=true`. Pass its latest opaque `workRef` as `source_work` in `arguments[]`. The source occupies `audio_1`. Additional voices use consecutive `voice_2` through `voice_11` slots and corresponding tags such as `<<<voice_2>>>`. Fast-mode works cannot be edited.
4. Review the tool, model, mode, count, prompt, edit source and voice bindings with the user. Obtain approval for the final settings unless already authorized. Immediately before a paid submission check `query_membership_and_credits`, then submit once. Preserve these settings when resuming.

## Voice library

Discover the available voice tools first. Use `voice_list` to resolve personal `userVoices` and official `ttsVoices`. Ask the user to choose when names are ambiguous. Official emotions describe the catalog entry; express delivery in the prompt. Bind each supported voice as `{name, inputType: "VOICE_ID", voiceId}` without a URL. For Omni-Ref video, URL and voice-ID inputs share the same model-declared audio slots and cap.

On explicit request, create a personal voice from one clear speaker: check the live name, file size and duration limits, use `file_upload` for a local audio/video sample, then `voice_create` with its URL. Rename a personal voice with `voice_update`; obtain confirmation of its exact ID before `voice_delete`. Official voices are read-only.

## Playback and downloads

Let the displayed work viewer handle progress, playback and interactive downloads. Without it, query the known `generationId` and report available full-mix links (`audio_mp3`, `audio_wav`), `durationMs`, `canEdit` and `audioDownload`. For an explicit download, use the latest `workRef`, check `audioDownload.formats`, and call `query_tasks` with the same `generationId` and `download: {workRef, format}`. Fast mode delivers a file; eligible professional or edited works deliver a four-track ZIP. Request MP3 and WAV sequentially and return each `download.url` and `download.fileName`. Downloading an existing result never requires a new generation.
