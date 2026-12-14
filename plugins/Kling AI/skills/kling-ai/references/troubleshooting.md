# Connection and task troubleshooting

## First connection or expired authorization

Installing Kling AI and selecting a skill are separate from connecting a Kling AI account. Do not send the user back to repeat their creative request without explaining the connection step.

1. In the current host, open the installed Kling AI plugin's details and check that it is enabled. Follow its account-connection or reauthorization prompt. Use the native connection action directly when the host exposes one; otherwise guide the user through it. Button labels vary by host and language: name a specific control only when observed or documented for that interface.
2. Sign in to the intended Kling AI account on the provider page, approve the requested access, and return to the chat. The assistant must not collect credentials or complete consent on the user's behalf.
3. Discover tools again and call only `who_am_i` (or `query_membership_and_credits` when `who_am_i` is omitted by host tool-namespace truncation) to verify authorization. If the user asked for the credit balance, then call `query_membership_and_credits`. Do not use a generation task as a connection test.
4. Resume the original request after verification. If the host needs a new chat to refresh its tool catalog, explain why and provide the original brief for continuation. Do not claim authorization succeeded based only on installation, an enabled toggle, or the user returning to chat.

In ChatGPT, use the plugin's native connection controls. Do not give terminal commands as ChatGPT sign-in instructions.

In Codex, prefer the plugin's native connection controls. For a CLI user, `codex mcp list` can identify a loaded server. Only when the existing plugin server is listed, use its exact listed name:

```bash
codex mcp login <server-name> \
  --scopes generation.create,generation.read,account.credit.read
```

`<server-name>` is a placeholder for the exact name discovered on that host. If the CLI does not expose the plugin server or says it is unknown, return to the plugin's connection controls. Do not register a second standalone MCP server to make the command work.

Do not substitute an API key, manually pasted token, custom callback, or an unrelated Kling AI connection. Account switching uses the same global endpoint: after successful logout, connect the intended account through the current host's native OAuth flow. If the user asked only to sign out, remain signed out. The host manages OAuth client metadata; do not ask the user to inject `client_name`. If registration or consent fails, report the error without credentials or signed URLs and explain the next supported connection step.

## MCP tools are missing

- Use the host's tool-discovery mechanism before concluding that a tool is absent. Skills can be loaded before their connection's tools are available.
- Check whether Kling AI is installed, enabled, and connected. If it is disconnected or authorization is pending, follow the connection steps above. Do not infer authorization state from an empty tool list.
- If the plugin is enabled and connected, refresh or reopen the current host and start a new chat only if needed to reload its tools. Reopen Codex for a Codex issue; reopen ChatGPT for a ChatGPT issue.
- If tools remain missing, report a plugin loading or connection problem and the observed non-sensitive error. Keep the same global endpoint, `https://kling.ai/mcp/plugin`; do not switch regions, attach an unrelated app, edit credentials, or register another server.
- A CLI server list is a diagnostic aid, not proof that a plugin connection works. A successful authenticated `who_am_i` response (or `query_membership_and_credits` when the host truncates trailing alphabetical tools such as `who_am_i`) is the connection check.
- If earlier alphabetical tools (`file_upload`, `query_membership_and_credits`, `text_to_audio`) are exposed while trailing alphabetical tools (`text_to_video`, `voice_*`, `who_am_i`) are missing, the host truncated the plugin's tool namespace rather than dropping OAuth authorization. Do not misdiagnose this as gradual-rollout unavailability or ask the user to re-login or register a second server.

## Gradual rollout or account eligibility

- Distinguish host tool-namespace truncation from gradual rollout: when `who_am_i` itself is missing while `text_to_audio` is exposed, follow the [audio generation skill](../../kling-ai-generate-audio/SKILL.md) `kling-audio-v1_0` fallback for exposed audio tools, and if `voice_*` tools were also truncated, report host plugin tool-list truncation (no upload or paid job submitted) and offer pure `text_to_audio` or a user-supplied `voiceId`.
- **Membership tier eligibility (`AUTH.MembershipNeed` / `"This feature is not available for the current account tier."`):** visibility and availability of `kling-video-v4_5_preview` and `draft_to_final_video` strictly follow live `who_am_i` and account membership—for some accounts they may not appear in `who_am_i` at all (invisible), while for other non-member accounts they may appear in `who_am_i` (visible) yet require an active Kling membership to execute (never assume presence without checking live `who_am_i`, and never submit a model ID omitted from `who_am_i`). When `kling-video-v4_5_preview` is absent from `who_am_i` or `query_membership_and_credits` confirms a non-member account and the user left the video model unspecified, automatically fall back to a compatible model in that account's live `who_am_i` (`kling-video-v4_0` or `kling-video-v4_0_flash`) and state the chosen model in the proposed settings. When an unsupported or non-member account explicitly requests Kling 4.5 / 4.5 Preview, `31`–`45`s single-video duration, or `draft_to_final_video` (or when a call returns `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`), do not silently substitute models, ask to re-login, switch regions, retry, or call `feedback`, and do not stop with no alternative: explain the active Kling membership requirement and present **Option 1** (upgrade/subscribe via any dynamic official URL from MCP `tools/list` / `query_membership_and_credits`, or [Kling Membership Plans](https://kling.ai/app/membership/membership-plan?r=26), then continue in this session) and **Option 2** (downgrade to an available `who_am_i` model such as `kling-video-v4_0` up to `30s`/`1080p` or `kling-video-v4_0_flash` up to `20s`/`720p`, noting the duration cap for `31`–`45s` or regenerating for `draft_to_final_video`, and submit once the user confirms).
- When `who_am_i` is present and an audio or voice tool (`text_to_audio`, `audio_edit`, `voice_*`) or `VOICE_ID` input in `omni_ref_video` is absent from `tools/list` / `who_am_i`, `who_am_i` returns no models for it, or the server explicitly returns a rollout, allowlist, or account-permission refusal, treat it as gradual rollout rather than an authentication error.
- Explain clearly that the feature is rolling out gradually and is not yet enabled for the connected account, then stop. Do not ask the user to re-login, switch region or channel, retry the call, or submit `feedback`.

## Parameter or specification validation

- Refresh `tools/list` and `who_am_i` on the same connection. Check the actual request for a nonblank top-level `model`, required `arguments[]` entries such as `prompt`, and required `inputs[]` slots. `image_1` and `first_image` are distinct slots. On `kling-video-v4_5_preview` `image_to_video`, `first_image` is always required (`tail_image` alone without `first_image` is invalid). On `draft_to_final_video`, pass `source_work` with the latest `workRef` from a completed, non-expired 480p draft (`canUpscaleFinal=true` and `sampleInfo.isExpired !== true`) and omit `prompt` and `inputs`. On `omni_ref_video` video modification, bind `works[].url` (never `workRef`) to `video_1` (`URL`) and confirm short edge `>= 700px` and duration `3`–`30`s (`480p` drafts must be upgraded to `1080p` via `draft_to_final_video` first; `1080p` videos `> 30s` cannot be modified). Use the exact field names and enum values for the selected tool and model.
- If a resolution such as `1080p` is rejected, compare the actual value with the selected model's live enum and applicability conditions. If the requested specification is unavailable, ask the user to choose a supported setting. If the service rejects a value that meets the live constraints, report the mismatch with the trace ID and redacted field details. For host-side diagnosis, compare the model tool call with the actual MCP request and the live schema's `required` fields when available.

## Upload or reference failure

- Refresh the live schema and verify the upload tool and response fields.
- Reuse the upload result exactly in generation inputs and keep the same `taskTraceId`.
- Do not pass local paths, expired signed URLs, or undeclared input names to a remote generation tool.
- If a resource error points to the input, verify the exact slot and compare the outbound `inputs[].url` with the full successful upload response. Recover a valid reference from the original media when available. A fix before any generation call can continue the authorized first submission.
- If the service says to retry using the same generation ID, query only the ID confirmed for this submission. A source task or upload ID cannot identify the new task. If the generation call was sent and its outcome remains unclear, report the unknown creation and billing state and preserve the trace ID. For diagnosis, compare redacted URL summaries across upload, host tool binding, and the outbound MCP request where available. Keep signed URLs and credentials out of logs.

## Task is still running

Follow [task status and results](tool-workflows.md#task-status-and-results). If a refresh fails, report the task ID and latest confirmed state.

## Submission timeout or lost response

When a `generationId` is known, follow the progress rules above. If the submission leaves no known ID, report the actual error and any unknown creation or billing state, then stop. `query_tasks` requires that ID and cannot list account history or recover a task by `taskTraceId`. An unchanged balance or missing history entry does not resolve the state. A new submission requires fresh authorization.

Treat a generic service-unavailable message as a service error even when the outer code is `InvalidParameter`. Use the parameter checks when the response identifies an actual field.

## Queue full or rate limited

Distinguish a full generation queue from a rate-limited status query. Preserve the original settings and any task ID. Report queue or task state only as confirmed by the provider. Stop a rate-limited status check and return the latest confirmed state. If the user later asks to continue, check any existing task first and apply the single-submission rules.

## Insufficient credits

Use the current balance from `query_membership_and_credits` and any explicit service rejection. Plan entitlements cannot stand in for the available balance. Follow [resuming after a top-up](tool-workflows.md#resuming-after-a-top-up) and wait for the user to request continuation.

## Result URL expired

Query the original task ID for a fresh URL. An expired URL does not mean the generated image or video was deleted.
