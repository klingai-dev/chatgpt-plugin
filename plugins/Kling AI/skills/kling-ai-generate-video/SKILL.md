---
name: kling-ai-generate-video
description: 在 ChatGPT 和 Codex 中使用可灵 AI 编写视频提示词与分镜、准备包含可灵 4.5 Preview、480p 转 1080p 样片升级、HDR、全能参考（Omni-Ref）、关键帧、视频修改与动作控制的视频参数方案，并提交已授权的视频生成任务。
---

# 可灵 AI 视频生成

明确跳过流程且只要原文时，仅返回原文，保留空白，不加引号、标题或说明，不调用工具。新视频创作目标（包括仅写提示词或分镜）请先执行[创作工作流路由](../kling-ai/references/workflow-routing.md)，再应用下方内置规则。若已处于或已选中官方远程工作流，停止对当前目标使用本技能及其参考文件，改按官方工作流包执行。仅当完整工具声明确认不含 `skill_catalog`，或成功查询目录后无匹配项且用户未明确指定官方工作流时，才继续内置流程；目录/读取失败或工具清单不完整时不得静默降级。

若路由选中或保持 `direct`（直达执行），停止于此并按路由参考中的[直达执行](../kling-ai/references/workflow-routing.md#direct-execution)路径处理，不应用下方提示词指导、模型偏好或质量默认值。已激活的 `bundled` 路由继续执行，无需重新拉取目录。

按用户本轮需要的交付物执行。仅需提示词或分镜时，查阅[运镜与分镜规划](references/motion-and-shots.md)审核或编写文本，保留分镜时长与参考素材角色，直接交付文本；跳过账号检查、上传、模型选择、未请求的生成参数和发起生成邀请。

缺少必需参考素材（如首帧商品图）时，先向用户说明素材用途并请其提供，再开始发现模型或上传。账号 OAuth 连接、计费确认、单次提交、MCP App 展示与任务查询由[核心可灵 AI 技能](../kling-ai/SKILL.md)统一负责。

选择视频模型组合前请先查阅[视频模型适配与全能参考](references/omni-video.md)（特别是声音、HDR、分镜控制与参考绑定）。商品、广告、社媒或电影感视频场景请查阅[视频场景模式](references/scene-patterns.md)；使用主体（Element）、动作库或上传本地素材请同时查阅[素材与资产工作流](../kling-ai/references/asset-workflows.md)。

## 工作流

若用户充值后要求继续原任务，请先遵循[充值后恢复](../kling-ai/references/tool-workflows.md#resuming-after-a-top-up)。

1. 补齐会显著影响结果的关键缺失信息：用途与画幅、时长、必需参考素材、动态范围（HDR 或 SDR）、受保护事实、旁白/文案或分镜结构。
2. 为当前目标创建或复用 UUIDv7 `taskTraceId`，检查账号连接，并通过[模型发现](../kling-ai/SKILL.md#model-discovery)和[视频模型适配与全能参考](references/omni-video.md)发现候选模型。`kling-video-v4_5_preview` 与 `draft_to_final_video` 的可见性、可用性与默认规格严格以实时 `who_am_i` 为准（会员与非会员均适用）——切勿在未检查实时 `who_am_i` 的情况下假定 `kling-video-v4_5_preview` 存在，实时 `who_am_i` 返回该模型时严禁对非会员提前拦截或强行降级，也严禁提交未出现在实时 `who_am_i` 中的模型 ID。结合输入类型与实时 `who_am_i` 上限对比 `text_to_video`、`image_to_video` 与 `omni_ref_video`；已完成且未过期的 480p 样片（`canUpscaleFinal=true`）升级 1080p 使用 `draft_to_final_video`，视频修改/编辑使用 `omni_ref_video`（无独立 `video_edit` 工具），动作迁移使用 `motion_control`。
3. 在上传素材前，将用户的模型限制、实时 `who_am_i` 上限、输出规格（含 `1080p`、`480p` 样片、最长 `45` 秒时长及 HDR 条件）、声音需求、分镜要求与参考角色匹配到同一个实时工具/模型组合。若用户明确请求的模型或高阶规格未出现在实时 `who_am_i` 中，或服务端返回 `AUTH.MembershipNeed`（例如非会员明确请求 `1080p`、`30s`/`31`–`45` 秒时长或 `draft_to_final_video`），不得静默替换模型，也不得只报错停止而不给替代方案——请按下方规则提供升级会员或使用当前账号支持规格/可用模型两种清晰选项。其他无匹配组合的未满足需求则说明限制并停止。
4. 选择和绑定输入时保留每个参考素材的角色。在 `kling-video-v4_5_preview` 的 `image_to_video` 上，`first_image` 为必传槽位（支持单首帧 `first_image` 或首尾帧 `first_image` + `tail_image`，不支持仅传尾帧 `tail_image`，且传入 `first_image` 时允许显式空提示词 `""`；其余支持的输入组合及任何远程 `skill_catalog` 工作流指针以实时 `who_am_i` 为准）。按需上传本地素材，上传失败时说明问题并停止。调用 `draft_to_final_video` 前先调用 `query_tasks` 确认 `canUpscaleFinal=true`，仅传最新 `workRef` 作为 `source_work`，省略 `prompt` 与 `inputs`。使用 `omni_ref_video` 修改视频时，仅当短边 `>= 700px` 且时长为 `3`–`30` 秒时将 `works[].url`（禁止传 `workRef`）绑定为 `video_1`（`URL`）。在 `omni_ref_video` 中绑定 `VOICE_ID` 之前，先核对实时 `tools/list` 和 `who_am_i` 确认模型支持 `VOICE_ID` 输入；若不可用或服务端返回灰度/白名单/权限拒绝，说明该功能正在逐步放量、当前账号暂未开通并停止（不要重新登录、不要切换地区或渠道、不要重试、不要调用 `feedback`）。
5. 每次新建视频生成、编辑或变体（即使用户已给完整提示词），都先查阅[运镜与分镜规划](references/motion-and-shots.md)审核提示词。合适时原样保留，仅作必要修改。
6. 展示最终模式、模型、提示词摘要、时长、分辨率、动态范围（若请求 HDR）、画幅、数量、分镜结构、参考角色以及任何实时工具要求的计费说明（如全能参考视频输入时长计费）。按 [MCP 契约](../kling-ai/references/mcp-contract.md)核对序列化请求。
7. 遵循[计费与单次提交](../kling-ai/SKILL.md#billing-and-single-submission)：提交前立即在同一连接上调用 `query_membership_and_credits`。仅在余额校验允许时提交一次，保存返回的 `generationId`，并按[任务状态与结果](../kling-ai/references/tool-workflows.md#task-status-and-results)跟进。

## 模式规则

- **默认视频模型与账号等级规则：**
  - **实时 `who_am_i` 字段级权威与 `skill_catalog` 指针转发：** 实时 `who_am_i` 中声明的 `description`、`inputs[].description` 与 `arguments[]`（涵盖模型能力、支持的输入组合、声音/音效行为——含未声明独立声音开关时的提示词驱动原生音频——以及任何远程工作流指针）始终覆盖本插件内的静态摘要或示例。只要实时 `who_am_i` 返回了 `kling-video-v4_5_preview`，会员与非会员均可直接使用（实时默认值通常为会员 `1080p` / `30s`、非会员 `480p` / `10s`）。切勿在实时 `who_am_i` 已返回该模型时按非会员身份提前拦截或强制降级，也切勿在未核查实时 `who_am_i` 的情况下假定其存在或提交未返回的模型 ID。每当实时 `who_am_i`（模型的 `description` 或 `inputs[].description`）指示针对所请求能力（如多图参考或专项流程）调用 `skill_catalog` 特定工作流 ID 时，直接以该确切 ID 调用 `skill_catalog` 并遵循加载的工作流（工具 Schema 声明顶层 `workflowSource` 时按要求传入），不得拦截或强行改换其他模型/工具。
  - **当用户未指定视频模型时**（且未激活远程 `skill_catalog` 工作流）：
    - **实时 `who_am_i` 包含 `kling-video-v4_5_preview`（会员与非会员均适用）：** 对于**纯文生视频（`text_to_video`）**与**单首帧或首尾帧图生视频（`image_to_video`）**（`first_image` 必传，不支持仅传尾帧；不含中间关键帧、参考视频/音频或主体 Element），默认选用**可灵 4.5 Preview（`kling-video-v4_5_preview`）**并**沿用实时 `who_am_i` 声明的默认分辨率与默认时长**（会员 `1080p` + `30s`；非会员 `480p` + `10s`）——不得向默认 `480p`/`10s` 的非会员强行覆盖 `1080p`/`30s`，不得用 4.0 的 `5s`/`10s` 规则覆盖会员的 `30s` 默认值，也不得在未要求时将会员的 `1080p` 降为 `480p`。当实时 `who_am_i` 未声明对应的 `skill_catalog` 专项工作流指针时，对于**多图参考、视频参考、音频/音色参考（`VOICE_ID`）、主体 Element、中间关键帧（`keyframe_*`）或视频修改/编辑**，默认选用 `omni_ref_video`（或关键帧 `image_to_video`）上的**可灵 4.0（`kling-video-v4_0`）**（优先速度或节省灵感值时选用**可灵 4.0 Flash `kling-video-v4_0_flash`**）。
    - **实时 `who_am_i` 未返回 `kling-video-v4_5_preview` 时：** 自动回退到该账号实时 `who_am_i` 中可用的兼容模型（如 `kling-video-v4_0` 或 `kling-video-v4_0_flash`），并在参数方案中明确标出所选模型。
  - **当明确请求的模型或高阶规格未出现在 `who_am_i` 或服务端返回 `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed` 时的双选项引导**（如 `who_am_i` 未返回 `kling-video-v4_5_preview`，或非会员明确请求 `1080p`、`30s`/`31`–`45` 秒单条视频或 `draft_to_final_video`）：**严禁静默切换模型**，也**不得只报错停止而不提供替代方案**（且不要要求重新登录、切换地区、重试或调用 `feedback`）。明确说明当前账号等级限制，并向用户提供**两个清晰选项**供选择：
    - **选项一——升级/开通可灵会员：** 前往可灵官网查看套餐并升级会员（优先使用 MCP `tools/list` / `query_membership_and_credits` 动态返回的官方链接，或访问官方会员订阅页 `https://klingai.com/app/membership/membership-plan?r=26`），升级完成后回到当前会话继续；
    - **选项二——沿用当前账号支持的规格或改用其他可用模型：** 使用当前账号在 `who_am_i` 支持的 `kling-video-v4_5_preview` 规格（如 `480p` / `10s`），或改用该账号实时 `who_am_i` 中可用的兼容模型（如**可灵 4.0 `kling-video-v4_0`**，最长 `30s` / `1080p`；或**可灵 4.0 Flash `kling-video-v4_0_flash`**，最长 `20s` / `720p`；若原请求为 `31`–`45` 秒需说明时长上限，若原请求为 `draft_to_final_video` 则说明可改用可用模型重新生成），待用户确认后再提交。
- **480p 样片交付与 `draft_to_final_video` 升级：** `query_tasks` 中的 480p 样片会返回 `sampleInfo`（`isSample`、`ttlDays`、`expireTime`、`isExpired`、`expireTip`）、`canUpscaleFinal` 与 `workRef`。在文本兜底模式（包括视频结果均以文本链接交付的 ChatGPT）交付 480p 样片时，必须同步展示 `sampleInfo.expireTip`（或 `ttlDays` / `expireTime`）与 `canUpscaleFinal`。将已完成且未过期的 480p 样片（`canUpscaleFinal=true`）升级为 1080p 正式片时，调用 `draft_to_final_video` 并传 `model: "kling-video-v4_5_preview"` 与 `arguments: [{"name": "source_work", "value": "<最新 workRef>"}]`，省略 `prompt` 与 `inputs`（服务端自动恢复）；须满足有效会员、用户明确批准及提交前即时 `query_membership_and_credits` 校验。
- **视频修改 / 编辑（`omni_ref_video`）：** 不存在独立的 `video_edit` 工具，视频修改统一走 `omni_ref_video`（`kling-video-v4_0`，以 `works[].url` 绑定 `video_1` 的 `URL`，严禁传 `workRef`），要求输入视频短边 `>= 700px`（`inputs.video_*:shortEdgePx >= 700`）且时长 `3`–`30` 秒：`480p` 样片无法直接修改（需先通过 `draft_to_final_video` 升级至 `1080p`）；`<= 30` 秒的 `1080p` 视频可修改；`> 30` 秒的 `1080p` 视频不可修改。
- **HDR 视频：** 遵循 [HDR 输出规则](references/omni-video.md#hdr-output)。先校验所选工具与模型上的 `hdr` 和 `resolution` 组合，将两者作为结构化参数传入，并在提交前展示的设置中明确标出 HDR。
- **主体与动作控制：** 仅传入所选模型实时 schema 支持的参考角色（`kling-video-v4_5_preview` 不支持 Element）。Element、动作库与动作控制遵循[素材与资产工作流](../kling-ai/references/asset-workflows.md)。动作控制需要主体图以及唯一动作来源（动作库 ID 或参考视频），并校验动作方向和时长限制。
- **多镜头方案：** 5 秒镜头默认使用一种主运镜；仅当用户要求或场景/时间/景别/信息状态变化时使用多镜头。一个多镜头方案对应一次视频生成任务；未经用户明确批准，不得拆分为每个镜头单独提交任务。
- **不擅自增补：** 不得添加未要求的旁白、画面文字、额外人物、功效宣称、价格、背书或认证。

## 质量默认值

仅在准备生成且用户未指定、实时 schema 支持时应用以下默认值：

- **可灵 4.5 Preview（`kling-video-v4_5_preview`）默认规格：** 用户未在 `kling-video-v4_5_preview` 上指定分辨率或时长时，**保持实时 `who_am_i` 声明的默认值（会员为 `1080p` 与 `30s`；非会员为 `480p` 与 `10s`）**——**不得**向非会员强行覆盖 `1080p` 或 `30s`，**不得**用 4.0 等其他模型的 `5` 秒/`10` 秒启发式规则覆盖会员的 `30` 秒默认时长，除非用户明确要求 `480p` 样片/预览/低成本草稿，否则**不得**将会员的 `1080p` 降级为 `480p`。
- **分辨率：** 以所选模型在 `who_am_i` 中的实时声明为准，不要假定支持 `4k`。用户未明确指定分辨率时，以实时 `who_am_i` 声明的默认值与账户上限为准且不超过 `1080p`（`kling-video-v4_5_preview` 会员保持默认 `1080p`、非会员保持默认 `480p`；非 4.5 模型常规交付保持默认 `1080p`，草图、速度、节省灵感值或模型仅支持 `720p` 时用 `720p`），严禁在商业、大屏或后期等场景下擅自把像素分辨率当画质档自动拉高至 `4k`；仅当用户明确要求且当前账号与模型实时声明支持时才使用 `4k`。若用户明确要求当前不支持的分辨率（如 `4K`），先说明限制并征求用户同意后再调整，绝不静默降级。
- **时长：** 在 `kling-video-v4_5_preview` 上未指定时长时，保持实时 `who_am_i` 默认值（会员为 `30s`，非会员为 `10s`）。在非 4.5 视频模型（如 `kling-video-v4_0` 或测试 `fixture-video`）上，单一动作或单镜头约 5 秒；对白、完整商品动作或两段衔接节拍约 10 秒；仅在模型支持且叙事需要时使用更长时长。
- **画幅：** `kling-video-v4_5_preview` 支持 `auto`（默认）、`21:9`、`16:9`、`4:3`、`1:1`、`3:4`、`9:16`。其他未指定场景下，竖屏短视频用 `9:16`，方形信息流用 `1:1`，横屏广告/网页用 `16:9`。图生视频未指定画幅时，除非实时工具要求，优先保持首帧构图（支持时用 `auto`）；用户明确指定画幅且模型支持时必须传入（包括带首帧场景）。
- **数量：** 未指定时默认生成 1 条（支持 `imageCount` 时默认 `1`；`kling-video-v4_5_preview` 支持 `1`–`4`，其中 `> 1` 需 VIP/有效会员；`prompt` 上限以 `maxPromptTokens` 如 `16000` 为准）。

提交前内部核查动作是否适配时长、运镜指令是否一致、跨镜头主体是否连贯、分镜时长之和是否等于总时长。仅在实际查看过成片时才声明完成画面核查。
