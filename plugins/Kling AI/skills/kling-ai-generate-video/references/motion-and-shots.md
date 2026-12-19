# Motion and shot planning

## Review a supplied prompt

- Honor requests to use the prompt verbatim. Otherwise, check the subject, action, camera, pacing, continuity, and constraints that matter for this clip. Details the user leaves to the model can stay open.
- If the prompt is clear, consistent, and sufficient for the requested result, return or submit it verbatim. Apply the same check to a general request to optimize the prompt.
- Resolve material gaps, ambiguity, or conflicts from the brief and references first. Ask only when the user's intent is still unclear and would materially affect the result.
- Edit only the words needed to resolve the issue, apply the requested change, or satisfy required reference syntax. When the user supplies a line that fits as written, append it verbatim and preserve the rest. For an ending beat, use the requested action, timing, and final position or state. Leave the intervening motion to the model unless the user specifies it.

## On-screen text

- Keep finished prompts verbatim unless the user asks for edits. For new prompts, omit unrequested captions. Have the video model render a requested short title (up to 6 Chinese characters or 3 words) once. Skip any local title overlay.
- For requested verbatim dialogue subtitles, keep speech in audio instructions and use `no burned-in subtitles, clean frame` for the picture. Burn a single track only after frame inspection confirms no existing subtitles. If inspection or editing is unavailable, offer a separate subtitle file.

## Motion-first prompt order

For a new prompt or a targeted addition, prioritize action and continuity. Use visible details such as lighting, material, depth of field, and composition to express abstract quality requests when they matter to the shot.

1. Format and duration intent.
2. Opening frame and subject position.
3. Beginning, development, and completion of the subject action.
4. One primary camera movement and its speed.
5. Environmental movement and physical effects.
6. Lighting, color, lens character, and time-of-day mood.
7. Continuity anchors such as identity, wardrobe, product structure, logo, architecture, and screen direction.
8. Positive framing and clean-frame lock: phrase composition, headroom, and single-prop clarity in positive terms (avoid micro-negatives like "avoiding extra subjects / no extra prop / never crop" that backfire into duplicate artifacts); reserve `no burned-in subtitles, clean frame` strictly when captions are unrequested.
9. Concrete native audio & vocal directing (when sound is desired): embed brief foley, ambient, or spoken cues directly in the flow using acoustic analogies rather than generic mood labels. For dialogue, specify who speaks to whom, vocal texture, and emotional shift before the line—avoid flattening cues like "calm", "restrained", or "never shout".

## Camera choices

- Locked-off: observation, product detail, or graphic composition.
- Slow push-in: emphasis, intimacy, or detail reveal.
- Pull-back reveal: expanded environment or scale.
- Lateral tracking: follow motion while preserving side relationships.
- Controlled orbit: dimensional display of a product or character.
- Crane rise or drop: establish or resolve spatial scale.
- Handheld follow: urgency or UGC realism; specify the intended stability.
- Whip pan: use only for a deliberate transition and name the final landing subject.

When planning a five-second shot, default to one primary camera movement. During wide tracking or orbiting moves, describe light shafts and spatial atmosphere without hard-locking rigid background architectural silhouettes (such as a specific arch window frame) that warp mid-turn. When an ending requires a facial reaction or smile, explicitly script the closing orbit to a front-side close-up so the camera does not stall behind the subject.

For continuous hand-object interaction, frame the action path so the hands and object stay visible through the final handoff or placement.

## Duration and multiple shots

- 5 seconds: one action and one camera movement.
- 10 seconds: one action with setup and result, or two simple connected beats.
- 15–30 seconds (including `kling-video-v4_5_preview`'s `30`s active-member default) or up to 45 seconds (`3`–`45`s on `kling-video-v4_5_preview`): plan a coherent multi-beat sequence only when the live model supports that duration. For `15–20s` clips, front-load the opening (`<=2s`), trigger the core climax by `~65%`, and reserve the final `3–4s` for closing payoffs (native title, backlit silhouette, or cliffhanger hold). For `25–45s` continuous multi-scene pieces on 4.5 Preview (up to `16,000` tokens), use structured scene blocks naming each segment's start/end, left/right blocking, carried-over prop/wardrobe/injury states, and vocal-emotion arcs to minimize splice points; for complex takes, pilot at `480p` (optionally `imageCount: 2–3` for VIP) and upscale the winning `workRef` via `draft_to_final_video` to `1080p`.

For multiple shots, give each shot a duration, framing, one narrative task, subject action, camera movement, and continuity anchor. Shot durations must sum to the total duration. The full plan is still one generation submission.

When a hand-object interaction crosses a cut, match the grip, object position, and support contact at both sides of the cut. Continue the action from that state at the requested pace.

## Reference media

- A start frame supplies the opening image for the video. For single-frame image-to-video, direct motion, physics, lighting shifts, and camera movement without redundantly re-describing static appearance already visible in the image. For high-motion text-only videos, route directly to `text_to_video` without inserting an unrequested static first frame that freezes opening motion.
- An end frame guides the ending when the selected model supports it.
- For ordered keyframes, describe the transition between successive supplied states. Settle into the final frame without overshooting or snapping back unless requested.
- Use an identity reference to preserve facial features, apparent age, hair, wardrobe, proportions, and distinguishing features.
- Use a product reference to preserve dimensions, materials, labels, logo placement, and moving parts.
- A motion-reference video should preferably show one subject clearly in a single shot. Follow the tool's current duration and resolution limits.

For advertising or explainer video, assign one communication task to each beat: hook, context, evidence, or close. Never invent performance claims, testimonials, statistics, prices, awards, or certifications.
