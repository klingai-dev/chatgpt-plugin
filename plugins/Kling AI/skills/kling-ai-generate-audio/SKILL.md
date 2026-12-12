---
name: kling-ai-generate-audio
description: 在 ChatGPT 和 Codex 中使用可灵音频 1.0 编写对白、旁白、音效、环境声和配乐提示词，准备快速或专业模式音频生成与编辑方案，管理个人和官方音色库，并按需下载完整混音或四轨 MP3/WAV 压缩包。
---

# 可灵 AI 音频生成与编辑

明确跳过流程且只要原文时，仅返回原文，保留空白，不加引号、标题或说明，不调用工具。新音频创作目标（包括仅写音频提示词或脚本）请先执行[创作工作流路由](../kling-ai/references/workflow-routing.md)，再应用下方内置规则。若已处于或已选中官方远程工作流，停止对当前目标使用本技能及其参考文件，改按官方工作流包执行。仅当完整工具声明确认不含 `skill_catalog`，或成功查询目录后无匹配项且用户未明确指定官方工作流时，才继续内置流程；目录/读取失败或工具清单不完整时不得静默降级。

若路由选中或保持 `direct`（直达执行），停止于此并按路由参考中的[直达执行](../kling-ai/references/workflow-routing.md#direct-execution)路径处理，不应用下方提示词指导、工作流步骤或模式默认值。已激活的 `bundled` 路由继续执行，无需重新拉取目录。

单独执行音色库操作或下载已有音频作品无需走创作目录路由。

按用户本轮需要的交付物执行。内置流程中若用户仅需音频提示词或脚本，查阅[可灵音频 1.0](references/audio-workflows.md)，原样保留用户给定台词并直接交付文本；跳过账号检查、上传、模型选择、未请求的生成参数和发起生成邀请。

账号 OAuth 连接、计费确认、单次提交、MCP App 展示与任务查询由[核心可灵 AI 技能](../kling-ai/SKILL.md)统一负责。详细模式、音色槽位、音色库和分轨下载细则请查阅[可灵音频 1.0](references/audio-workflows.md)。

## 灰度发布与白名单门禁

可灵音频 1.0 与音色库正在分批灰度放量。当 `who_am_i` 可用时，在调用 `text_to_audio`、`audio_edit`、`voice_list`、`voice_create`、`voice_update`、`voice_delete` 或在 `omni_ref_video` 中绑定 `VOICE_ID` 之前（尤其是调用 `voice_create` 之前，避免在功能未开放时白白用 `file_upload` 上传本地音频/视频样本），先检查完整的实时 `tools/list` 声明与 `who_am_i`，确认当前连接账号已具备对应工具、兼容模型（如 `kling-audio-v1_0`）和 `VOICE_ID` 输入类型。

**宿主工具命名空间截断兜底（当 `tools/list` 中已暴露 `text_to_audio`、`query_membership_and_credits` 等工具，但 `who_am_i` 因宿主按字母序截断尾部工具而缺失时）：**
- 不要仅因 `who_am_i` 被宿主截断就阻塞已暴露的 `text_to_audio`、`audio_edit` 或 `voice_*` 工具，也不要误判为账号灰度未开通；在上传本地音色样本或提交付费音频任务前，改用只读 `query_membership_and_credits` 校验账号授权与余额。
- 当 `text_to_audio` 已暴露但缺少 `who_am_i` 时，回退使用 `model: "kling-audio-v1_0"`，`arguments` 传必填 `prompt`、可选 `mode`（默认 `"fast"` 或 `"pro"`）及 `count`（`"1"`）；无参考音色时不传 `inputs`，若已有可用 `voiceId`（来自已暴露的 `voice_create`/`voice_list` 或用户直接提供）则从 `audio_1` 连续绑定 `{name, inputType: "VOICE_ID", voiceId}`（`fast` 最多 3 个、`pro` 最多 10 个）。当 `audio_edit` 已暴露但缺少 `who_am_i` 时，同样使用 `model: "kling-audio-v1_0"`，传 `prompt`、`source_work`（`canEdit=true` 的 `workRef`）、`count: "1"` 及可选 `voice_2`..`voice_11` `VOICE_ID` 输入。
- 若所需的 `voice_*` 工具（如 `voice_create`、`voice_list`）与 `who_am_i` **同时缺失**且 `text_to_audio` 已暴露，属于宿主插件工具列表尾部截断而非账号未开通灰度：切勿用 `file_upload` 上传本地音色样本，明确向用户说明当前宿主会话截断了插件尾部的 `voice_*` / `who_am_i` 工具（并非账号未获灰度资格，且本次未上传素材、未发起收费生成），并提示可直接改跑无参考音色的纯文生音频（`text_to_audio`），或直接绑定用户已有的 `voiceId`。

仅当 `who_am_i` 可用且确认缺少对应工具、无可用模型或不支持 `VOICE_ID` 输入，或服务端明确返回灰度、白名单或账号权限拒绝时，才向用户说明该功能正在逐步放量、当前账号暂未开通并停止——不要要求重新登录、不要切换地区或渠道、不要重试、也不要调用 `feedback`。

## 工作流

若用户充值后要求继续原任务，请先遵循[充值后恢复](../kling-ai/references/tool-workflows.md#resuming-after-a-top-up)。

1. **先补齐缺失源素材。** 缺少 `audio_edit` 所需的源作品或 `voice_create` 所需的音色样本时，先向用户说明用途并索取，再进行模型发现或上传。
2. **校验连接与灰度资格。** 为当前目标创建或复用 UUIDv7 `taskTraceId`，检查连接（`who_am_i` 可用时调用 `who_am_i`，被宿主截断时调用 `query_membership_and_credits`），并按上方灰度与宿主截断规则核对 `tools/list`。优先使用 `who_am_i` 实时声明的模式、数量、输入类型和加权长度限制（`maxWeightedLength`），仅在 `who_am_i` 被宿主截断时启用上方 `kling-audio-v1_0` 兜底参数；需要精简用户台词时先询问用户。
3. **解析音色或编辑源作品。**
   - 调用 `voice_list`（确认已开放后）查找个人音色 `userVoices` 和官方音色 `ttsVoices`，重名时请用户选定。官方音色只读，情绪表达写入提示词。
   - 用户明确要求创建个人音色时，先确认实时 `tools/list` 包含 `voice_create`，核对名称长度、文件大小与时长限制，用 `file_upload` 上传清晰单人本地样本（见[本地素材上传](../kling-ai/references/asset-workflows.md#local-media-uploads)），再调用 `voice_create`。用 `voice_update` 重命名；`voice_delete` 前必须由用户确认具体 ID。
   - `audio_edit` 需先用已完成任务 ID 查询目标作品，确认 `canEdit=true`，并将最新不透明 `workRef` 作为 `arguments[]` 中的 `source_work`；快速模式作品不可编辑。
4. **绑定槽位并准备参数。**
   - `text_to_audio`：快速模式支持 0–3 个参考音色并返回完整混音；专业模式（`mode=pro`）支持 0–10 个参考音色、支持后续编辑并可下载混音/人声/音效/音乐四轨。参考音色从 `audio_1` 连续编号，以 `{name, inputType: "VOICE_ID", voiceId}` 绑定并在提示词中使用 `<<<audio_1>>>` 等标签。
   - `audio_edit`：原作品占用 `audio_1`，新增音色从 `voice_2` 连续编号至 `voice_11`，提示词中使用对应的 `<<<voice_2>>>` 等标签。
   - 按 [MCP 契约](../kling-ai/references/mcp-contract.md)核对序列化请求。
5. **确认后单次提交。** 向用户展示工具、模型、模式、数量、提示词、编辑源和每个音色的绑定关系。遵循[计费与单次提交](../kling-ai/SKILL.md#billing-and-single-submission)：付费提交前立即调用 `query_membership_and_credits`，仅提交一次。
6. **播放与按需下载。** 宿主展示 MCP App 作品面板时，由面板刷新进度、播放并提供交互下载。无面板时查询已知 `generationId`，汇报可用混音链接（`audio_mp3`、`audio_wav`）、`durationMs`、`canEdit` 和 `audioDownload`。用户要求下载时，取最新 `workRef` 并确认目标格式在 `audioDownload.formats` 中，以原任务 ID 和 `download: {workRef, format}` 调用 `query_tasks`（同时需要 MP3 与 WAV 时按顺序分别请求）。下载现有作品无需重新生成。
