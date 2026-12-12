---
name: kling-ai-generate-image
description: Write or refine Kling AI (可灵) image prompts, including prompt-only requests, or generate and edit images and connected image series in ChatGPT and Codex. Use for product photography, posters, portraits, covers, advertising stills, visual concepts, and controlled variants.
---

# Kling AI image generation

If asked to skip workflows and return text verbatim, return only that text, whitespace intact, without tool calls. Use this entry first for routing, including prompt-only requests: follow [creative workflow routing](../kling-ai/references/workflow-routing.md) before applying the creative rules below. If an official remote workflow is already active or is selected, stop using this skill and its references for that objective; follow the official package instead. If complete tool declarations confirm `skill_catalog` is absent or a successful catalog lookup has no match, continue with the bundled workflow unless the user explicitly required an official workflow. A catalog/read failure or incomplete tool discovery does not permit fallback.

If routing selects or retains `direct`, stop here and use the routing reference's [direct execution](../kling-ai/references/workflow-routing.md#direct-execution) path. None of the prompt guidance, workflow steps, model preferences, or quality defaults below apply. Continue an existing `bundled` route without rediscovering the catalog.

Deliver the user's current step. For prompt-only work, read [prompt construction](references/prompt-construction.md) to review or write the prompt, preserve requirements such as copy space and reference roles, and return the requested prompt. Skip account checks, uploads, model selection, unsolicited generation settings, and invitations to generate.

If a required reference image is missing, ask only for that image and explain its intended role before starting discovery or uploads. Follow the [core Kling AI skill](../kling-ai/SKILL.md) for OAuth connection, billing, single submission, MCP App result display, and task status.

Read [scene patterns](references/scene-patterns.md) when product, advertising, portrait, poster, or cover work needs scene-specific decisions. For Element reuse or local media uploads, also read [asset workflows](../kling-ai/references/asset-workflows.md).

## Workflow

For a request to continue after topping up credits, start with [resuming after a top-up](../kling-ai/references/tool-workflows.md#resuming-after-a-top-up) first.

1. Use `text_to_image` for a new image or connected image series without source references. Use `image_to_image` when source media controls identity, product structure, composition, editable content, or style. An attachment alone does not determine the mode.
2. Resolve missing requirements that materially affect the result: subject, destination and aspect ratio, required copy, reference roles, protected facts, or output count.
3. Create or reuse the objective's UUIDv7 `taskTraceId`, verify the connection, and select a compatible tool/model pair through [model discovery](../kling-ai/SKILL.md#model-discovery).
4. Upload required local images when needed and bind them to the selected model's declared slots, including `image_1` when required. Use the schema's exact `inputType` value, including uppercase `URL` when declared. On resume, reuse an original upload URL while it remains valid, and refresh historical Kling results by their source `generationId` before reuse. If an upload fails, explain the problem and stop—do not switch to `text_to_image` without the user's agreement.
5. Read [prompt construction](references/prompt-construction.md) to review or write the prompt for each new image generation, edit, or variation, including when the user supplies a complete prompt. Reuse a suitable user prompt verbatim and make only the edits needed for the request.
6. Prepare and show the final mode, model, prompt summary, resolution, ratio, output count, and reference roles. Follow the core [billing and single submission](../kling-ai/SKILL.md#billing-and-single-submission) rules and verify the serialized request against the [MCP contract](../kling-ai/references/mcp-contract.md).
7. Immediately before calling `text_to_image` or `image_to_image`, check `query_membership_and_credits` on the same connection. Submit once only when that check permits it, preserve the returned `generationId`, and follow [task status and results](../kling-ai/references/tool-workflows.md#task-status-and-results).

## Mode rules

- **Model preference:** prefer the selected tool's live `defaultModel` when it supports the request (including Kling Image 4.0, `kling-image-v4_0`, when declared on the chosen image tool). If the user explicitly requests a model or the default, validate the request against that model's live capabilities and explain any unsupported settings before proposing alternatives.
- **Connected image series:** require explicit series support and the requested count in one task. A batch of variants of one composition is a different mode. Use the live limits and explain any unsupported requirement before submission.
- **Kling Image 4.0 series mode:** look for `kling-image-v4_0` in `who_am_i` on the appropriate image tool. For a three-image series, bind `story_mode=true` and `imageCount=3` (and a requested `img_resolution` only when the same live model in `who_am_i` declares that resolution) as structured arguments. Do not assume `8k` or any higher resolution is supported; if the user requests an unsupported resolution such as `8K`, explain the live limit and ask before changing resolution rather than silently downgrading. Use the model's own count rules; some older series modes infer the count from the prompt.
- **Elements:** `text_to_image` does not use Elements. Before using an Element with `image_to_image`, follow [using Elements in generation](../kling-ai/references/asset-workflows.md#using-elements-in-generation), call `element_get`, and choose a model whose live schema supports `elements`. Bind the exact ID in both the prompt (`<<<ELEMENT_ID>>>`) and structured `elements` argument.
- **Reference roles and variants:** state every reference image's role. For edits and variations, apply the requested changes and preserve other details; for a comparison that varies one feature, keep the rest consistent.

## Quality defaults

Apply these defaults only during generation preparation, when the user did not specify another choice and the live schema supports them.

- **Resolution:** defer to the selected model's live `who_am_i` declarations; do not assume `4k`, `8k`, or any higher resolution is supported. When the user does not specify a resolution, default to `2k` among live-declared options (or `1k` only when the user prioritizes drafts or speed)—do not auto-escalate unrequested images to `4k` or `8k` as a quality tier, even for commercial or advertising prompts. Use `4k` or `8k` only when explicitly requested by the user and declared by the selected live model. If the user explicitly requests an unsupported resolution such as `8K`, explain the live limit and ask before changing resolution—never silently downgrade.
- **Aspect ratio:** use `4:5` for portrait feeds, `9:16` for vertical shorts or covers, `1:1` for square feeds, and `16:9` for landscape banners or web.
- **Output count:** generate one image unless the user requests more.
- **Copy space and protected facts:** when writing a new prompt for an image without text, prefer intentional copy-safe space. Treat brand names, logos, faces, product structure, and user-provided copy as protected facts. Never invent performance, price, certification, ingredients, awards, effects, or statistics.

Before submission, check focal subject, visual hierarchy, safe area, lighting, reference roles, and conflicting instructions. Claim visual QA only when the result was actually inspected.
