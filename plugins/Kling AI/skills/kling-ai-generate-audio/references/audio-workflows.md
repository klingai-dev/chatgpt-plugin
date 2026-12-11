# 可灵音频 1.0

在内置工作流中，如果用户只需要脚本或提示词，直接交付文本。保留用户给定的台词和标点，按时间顺序描述语气、停顿、环境声、音效和配乐相对人声的音量。编辑提示词要写清修改和保留的内容。提交前核对实时 `maxWeightedLength`，需要精简台词时先询问用户。

## 灰度发布与白名单门禁

可灵音频 1.0 与音色库正在分批灰度放量。当 `who_am_i` 可用时，在调用 `text_to_audio`、`audio_edit`、`voice_*` 或在 `omni_ref_video` 中绑定 `VOICE_ID` 之前（尤其是调用 `voice_create` 之前，避免在功能未开放时白白上传本地文件），先检查实时 `tools/list` 与 `who_am_i`，确认当前连接账号已具备对应工具、兼容模型和 `VOICE_ID` 输入类型。

若 `tools/list` 中已暴露 `text_to_audio`、`query_membership_and_credits` 等工具，但 `who_am_i` 本身因宿主插件命名空间按字母序截断尾部工具而缺失，不要阻塞已暴露的音频/音色工具或误报灰度未开通：改用只读 `query_membership_and_credits` 校验连接，对已暴露的 `text_to_audio` / `audio_edit` 回退使用 `model: "kling-audio-v1_0"`（`arguments`：`prompt`、`text_to_audio` 传 `mode: "fast"|"pro"` 或 `audio_edit` 传 `source_work`、`count: "1"`）；若所需的 `voice_*` 工具也与 `who_am_i` 一并被截断，不要上传本地音色样本，明确说明当前宿主会话截断了尾部的 `voice_*` / `who_am_i` 工具（未上传素材、未提交收费任务），并提示可改跑无参考音色的纯 `text_to_audio` 或直接绑定已有的 `voiceId`。

仅当 `who_am_i` 存在且确认缺少对应工具/模型/`VOICE_ID` 输入，或服务端明确返回灰度、白名单或账号权限拒绝时，向用户说明该功能正在逐步放量、当前账号暂未开通并停止——不要要求重新登录、不要切换地区或渠道、不要重试、也不要调用 `feedback`。

## 生成与编辑

1. 缺少必要的源作品或音色样本时，先询问用户。在调用 `text_to_audio` 或 `audio_edit` 之前，先核对实时 `tools/list` 声明，并在 `who_am_i` 可用时确认账号可用的模型（如 `kling-audio-v1_0`）、模式、数量和音色槽位；当 `text_to_audio` / `audio_edit` 已暴露而 `who_am_i` 被宿主截断时，启用上方 `kling-audio-v1_0` 兜底规格；仅当工具或模型确属未开放或被服务端灰度/白名单拒绝时，按上方灰度门禁说明并停止。
2. 文生音频使用 `text_to_audio`。快速模式支持 0–3 个参考音色，返回完整混音。专业模式（`mode=pro`）支持 0–10 个参考音色，可继续编辑并下载混音、人声、音效、音乐四轨。音色从 `audio_1` 连续编号，提示词使用相应标签，例如 `<<<audio_1>>> 轻声说：“欢迎回家。”`
3. 编辑使用 `audio_edit`。用已完成任务的 ID 查询目标作品，确认 `canEdit=true`，将最新的不透明 `workRef` 作为 `arguments[]` 中的 `source_work`。原作品占用 `audio_1`，新增音色从 `voice_2` 连续编号至 `voice_11`，使用对应的 `<<<voice_2>>>` 等标签。快速模式作品不支持编辑。
4. 向用户展示工具、模型、模式、数量、提示词、编辑源和每个音色的绑定关系。若用户尚未授权这组最终设置，等待确认。付费提交前立即调用 `query_membership_and_credits`，只提交一次。充值后继续时保留原设置。

## 音色库

调用 `voice_list`、`voice_create`、`voice_update`、`voice_delete` 或在 `omni_ref_video` 中绑定 `VOICE_ID` 之前，先检查实时 `tools/list`（`who_am_i` 可用时一并核对，被截断时用 `query_membership_and_credits` 校验授权，尤其是 `voice_create` 之前，避免缺少工具或未授权时先用 `file_upload` 上传本地音频/视频样本）。若 `voice_*` 与 `who_am_i` 同时缺失且 `text_to_audio` 已暴露，按宿主工具列表尾部截断如实说明（不误报账号灰度未开通），并提供纯 `text_to_audio` 或已有 `voiceId` 绑定方案；仅当 `who_am_i` 存在而缺少音色工具/`VOICE_ID` 声明，或服务端明确返回灰度、白名单或权限拒绝时，说明该功能正在逐步放量、当前账号暂未开通并停止（不重新登录、不切换地区/渠道、不重试、不调用 `feedback`）。

调用 `voice_list` 查找个人音色 `userVoices` 和官方音色 `ttsVoices`，遇到重名时请用户选定。官方表情字段是目录元数据，所需情绪写入提示词。使用 `{name, inputType: "VOICE_ID", voiceId}` 绑定支持的槽位，无需 URL。全能参考视频的 URL 和音色 ID 共享模型声明的音频槽位和数量上限。

用户明确要求创建个人音色时，先确认实时 `tools/list` 包含 `voice_create`，再使用清晰的单人音频或视频，按实时工具定义检查名称长度、文件大小和时长。本地样本先用 `file_upload` 上传，再以返回的 URL 调用 `voice_create`。使用 `voice_update` 重命名个人音色，删除前请用户确认具体 ID，再调用 `voice_delete`。官方音色只读。

## 播放和下载

宿主展示作品面板时，由面板刷新进度、播放和提供交互下载。没有面板时，查询已知的 `generationId`，交付可用的混音链接（`audio_mp3`、`audio_wav`）、`durationMs`、`canEdit` 和 `audioDownload` 信息。用户要求下载时，从最新查询中取 `workRef`，确认目标格式在 `audioDownload.formats` 中，然后以原任务 ID 和 `download: {workRef, format}` 调用 `query_tasks`。快速模式交付单文件，支持分轨的专业或编辑作品交付四轨 ZIP。若同时需要 MP3 和 WAV，按顺序分别请求，返回各自的 `download.url` 和 `download.fileName`。下载现有作品无需重新生成。
