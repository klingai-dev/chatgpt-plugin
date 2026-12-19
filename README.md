# 在 ChatGPT 和 Codex 中使用可灵 AI（中国区）

> **🔥 已全面支持可灵 4.5 Preview（会员与非会员均可用）** — 单次直出 **3–45 秒电影级完整叙事视频**，支持 **16,000 tokens 超长提示词精准遵循**、**原生音画同出**（多语种对白与口型同步、立体声配乐与环境音效）、**480p 样片模式一键升 1080p 正片**、**首帧/首尾帧控制**与**多图参考**（以账号实时 `who_am_i` 为准）；同时完整支持 **可灵图片 4.0**、**可灵 4.0 全能参考**、**可灵 Audio 1.0** 与**动作控制**。

在对话里用可灵 AI 生成图片、编辑参考图、制作视频和音频，并查询灵感值和生成进度。本分支 `cn` 使用中国区可灵账号。国际区账号请使用 [main 分支](https://github.com/klingai-dev/chatgpt-plugin/tree/main)。

对于提示词、分镜等创作请求，插件会先获取完整的工具清单并查询远程工作流目录。如果工具清单不完整，插件会保留需求，等待连接恢复后继续。

可灵音频 1.0 可生成对白、音效与音乐。支持编辑的专业模式作品可继续修改，也可下载 MP3 或 WAV 四轨压缩包。具体能力以连接账号为准。

## 选择接入方式

| 你使用的客户端 | 接入方式 |
| --- | --- |
| ChatGPT 桌面端的 Work 模式 / Codex 桌面端 | [安装桌面插件](#chatgpt--codex-桌面端) |
| Codex CLI | [用两条命令安装插件](#codex-cli) |
| ChatGPT 网页端 | [手动添加 MCP](#chatgpt-网页端) |

同一客户端选择一种接入方式即可。[可灵 MCP & CLI 官方指南（中国区）](https://klingai.com/app/mcp/guide)

### ChatGPT / Codex 桌面端

1. 在当前任务中发送下面的提示词，或自行克隆仓库的 `cn` 分支。

   > 请把 https://github.com/klingai-dev/chatgpt-plugin 的 cn 分支克隆到本地，打开仓库文件夹，并引导我从插件目录安装 Kling AI、连接中国区可灵账号。完成后帮我检查连接和灵感值，先不生成。

2. 在桌面端打开仓库文件夹，重启客户端以加载仓库内的插件市场。在 **插件目录** 中选择 **Kling AI** 市场，安装并启用 **Kling AI**。
3. 打开插件详情，按连接提示登录中国区可灵账号，在可灵页面完成 OAuth 授权。回到客户端，在新对话中选择 **Kling AI**。[OpenAI 桌面插件安装说明](https://developers.openai.com/plugins/build/plugins#build-your-own-curated-plugin-list)

### Codex CLI

```bash
codex plugin marketplace add https://github.com/klingai-dev/chatgpt-plugin.git --ref cn
codex plugin add kling-ai@kling-ai
```

安装后按 Codex 的连接提示完成可灵账号授权。遇到连接问题可查看 [Codex CLI 授权排查](<plugins/Kling AI/skills/kling-ai/references/troubleshooting.md#first-connection-or-expired-authorization>)。

### ChatGPT 网页端

1. 打开 [ChatGPT 插件页](https://chatgpt.com/plugins)，点击 **+ → 添加自定义 MCP 服务器**。是否能添加取决于账号和工作区设置。部分界面的入口为 **设置 → 插件 → 创建**。
2. 名称填 `Kling AI`，服务器 URL 填 `https://klingai.com/mcp/plugin`，认证方式选 **OAuth**。
3. 阅读页面提示并创建，使用中国区可灵账号完成授权。在新对话中通过 `@` 选择 **Kling AI**。[OpenAI 自定义 MCP 配置说明](https://developers.openai.com/plugins/deploy/connect-chatgpt#add-the-mcp-server)

## 检查连接并开始创作

1. 先发一条只读请求确认授权和余额。

   > 请用可灵 AI 检查我的账号连接和可用灵感值，先不生成。

2. 连接成功后，复制一条提示词开始创作。生成使用中国区可灵账号个人空间的付费灵感值。

   - **文生视频（可灵 4.5 Preview）**　使用可灵 4.5 Preview 生成一条写实电影风的古埃及金字塔知识科普视频，同步生成旁白、背景乐和音效。（会员与非会员均以实时 `who_am_i` 为准：会员默认 `1080p`/`30s`，非会员默认 `480p`/`10s`；若请求超出当前账号等级，助手会提供前往 `https://klingai.com/app/membership/membership-plan?r=26` 开通会员或改用当前可用规格/模型两种方案。）
   - **图生视频（可灵 4.5 Preview）**（先在对话里上传一张照片）　使用可灵 4.5 Preview 把我的穿搭图片生成一条自然逼真的电商 UGC 视频，女主在时尚现代的家里展示服装。
   - **文生图（可灵图片 4.0）**　使用可灵图片 4.0 生成 3 张爆火中式天宫美学概念组图：云海宫阙、仙雾长阶与金殿日出。
   - **查询进度**　请查询可灵任务 `<任务 ID>` 的进度，完成后给我结果链接。

余额不足时，在同一可灵账号充值后回到原对话，说「继续刚才的任务」。如果已有任务 ID，可以先查询进度。[更多示例和模型能力](<plugins/Kling AI/README.md>)

如果插件已连接但对话里找不到工具，刷新客户端或新开对话后重试连接检查。[连接与任务排查](<plugins/Kling AI/skills/kling-ai/references/troubleshooting.md>)

## 开发

本仓库包含插件清单、MCP 配置、技能和图标。插件通过 `https://klingai.com/mcp/plugin` 连接远程服务，本地无需启动服务或构建。

修改后请检查 JSON/YAML 语法、插件清单、技能引用和资源路径，并在目标客户端用只读请求验证账号授权。[维护说明](<plugins/Kling AI/README.md#connection-details-for-maintainers>)

## 商标与许可范围

Kling, KLING AI, 可灵 and related marks are trademarks of KLING AI Pte Ltd and
its affiliates. This license covers the plugin source in this repository only,
not the Kling AI service or its generated content.
