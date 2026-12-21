# YuanEase Teamspace · DSH 团队空间

[图文说明书](docs/guide.md) · [下载 PDF](docs/Teamspace-guide.zh-CN.pdf) · [下载安装包](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest/download/YuanEase-Teamspace.zip) · [版本与校验值](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest) · [部署到 NUC](docs/hosting.md) · [English](README.en.md)

[![Teamspace CI](https://github.com/YuanEase-Labs/dsh-teamspace/actions/workflows/ci.yml/badge.svg)](https://github.com/YuanEase-Labs/dsh-teamspace/actions/workflows/ci.yml)
[![Apache 2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

在 [DeepSeek Harness](https://www.deepseek.com/harness/) 里共用资料、验证想法、跟进项目。一台电脑保存团队数据，其他电脑用一次性配对码加入。团队知道谁在跟进任务，每个人都能从任务回到自己电脑上的会话。

![DSH 侧栏中的团队空间。装配线项目有 7 项任务，按待规划、待开始、进行中、受阻、已完成分列。](docs/images/board.png)

## 先选你的使用方式

| 你的情况 | 从哪里开始 |
| --- | --- |
| 一台 NUC 常开，其他人从各自的电脑接入 | 管理员先按[独立主机说明](docs/hosting.md#server)启动服务。在第一台 DSH 粘贴首个配对码，其他人只需安装插件并加入。 |
| 暂时没有服务器 | 在一台 DSH 点「在本机创建」，选择内网地址。其他人使用期间，这台电脑和 DSH 要保持运行。 |
| 给同事开权限或收回访问 | 从[图文说明书](docs/guide.md)第 03、04 步开始。用「邀请新成员」建独立身份。 |
| 在自己的几台电脑之间共用资料 | 选「配对我的其他设备」。资料权限跟随成员，聊天仍在原设备上。 |
| 从一条催办回到原聊天 | 从说明书第 08 步开始。关联本机会话后，同事点「催进度」并发送。你从收件箱打开任务，点「继续本机会话」。 |

**四台桌面端联调**　MacBook Pro、iMac、Mac mini 和 Windows 上的 DSH 桌面版使用四个独立成员，连到同一台 Linux NUC。已核对授权、撤权、Windows 催办、iMac 回复和重启后返回原会话。[桌面验收与知识库用法](docs/knowledge.md)。聊天的工具调用测试使用本地固定回复。

## 安装到 DSH

使用 DeepSeek Harness Desktop **0.3.0-rc.4** 测试。界面为简体中文。资料库、创新工坊、项目管理和 14 个 Agent 工具随同一个插件安装。每台电脑选一种方式即可。

### 直接在 DSH 里安装

打开 **插件 → 添加插件**，把下方地址粘到「包名或地址」，核对来源，点 **安装 → 立即启用**。点侧栏 **团队空间** 即可开始。

```text
git+https://github.com/YuanEase-Labs/dsh-teamspace.git#v0.2.0
```

此地址固定到 v0.2.0 的插件源码，安装时需能访问 GitHub 和包注册表。团队内网无法联网时，请用下方的离线包。

<details>
<summary>在「发现」页订阅 YuanEase Labs 的插件索引</summary>

1. 在 DSH 的「插件」页打开实验性插件「自定义插件索引」。
2. 选「发现 → 添加索引源」，在「源地址」粘贴 `https://github.com/YuanEase-Labs/dsh-teamspace`。路径和 Git 引用留空，点「添加」，关闭对话框。
3. 在「团队空间」卡片点「安装」。确认来源后点「立即启用」。以后可以在同一页检查更新。

这是 [YuanEase Labs 的社区索引](index.json)。请只添加信任的来源。[查看 DSH 官方索引指南](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/docs/user/guide/plugin-market.zh.md)。

![DSH 发现页中的团队空间插件](docs/images/market.png)

</details>

### 内网离线安装

先在能访问 GitHub 的电脑下载 ZIP，再分发给团队。电脑上已有兼容的 DSH 桌面版时，无需另装 Node.js、数据库或 Docker。

1. 在每台电脑上启动一次 DSH，然后完全退出。macOS 用 `⌘Q`，Windows 从托盘退出。
2. 解压 [YuanEase-Teamspace.zip](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest/download/YuanEase-Teamspace.zip)。保留同目录的 `.tgz` 文件，双击 `Install-macOS.command` 或 `Install-Windows.cmd`。Linux 桌面用户运行 `sh Install-Linux.sh`。
3. 重新打开 DSH，点侧栏 **团队空间**。

安装程序会校验包的 SHA-256，并通过 DSH 自带的插件管理命令离线安装。脚本未单独签名。若系统限制运行脚本，请直接用 [DSH 内置命令安装](docs/hosting.md#cli)，无需降低系统安全设置。

macOS 初次连接时请允许 DeepSeek Harness 访问本地网络。若 DSH 提示无法连接而其他设备在线，检查「系统设置 → 隐私与安全性 → 本地网络」中的 DeepSeek Harness，再在团队空间点「重试」。

## 用资料库回答团队问题

1. 打开「资料库 → 知识检索」，输入设备编号或问题，例如「QM-17 换型时间」。默认只查当前资料库。选中「搜索所有可访问的资料库」可以扩大范围。
2. 点开结果，核对版本和段落、页码或工作表行号。「用 DSH 问答」会准备一条提问，发送前可修改。请在发送前核对 DSH 使用的模型和数据策略。
3. 打开文档、方案或任务的「知识图谱」查看引用、转化、项目和依赖。用 `[[双定位销]]` 标记共同主题。点关联内容可回看引用版本。

索引和图谱保存在内网主机。检索采用 SQLite FTS5、中文分词和 BM25 排序，无需外部向量服务。DSH 使用检索到的原文和出处组织回答。纯图片扫描件不做 OCR，可在协作笔记补录文字。[查看适用范围和实测截图](docs/knowledge.md)。

## 只在一台电脑上创建空间

**主机**　在「在本机创建」填写团队和成员名，选择其他电脑能访问的内网 IPv4 地址。`127.0.0.1` 仅供本机试用。主机上的 DSH 要保持运行。想关掉笔记本也能协作，可以把主机部署到 [一台常开的 NUC 或内网服务器](docs/hosting.md#server)。

**同事**　主机管理员点右上角人数 →「邀请新成员」，私下发给同事。对方在自己的 DSH 点「配对已有空间」，粘贴完整配对码并填写成员名。每个码只能使用一次，10 分钟有效。

**自己的第二台电脑**　用「配对我的其他设备」。这个码会授予同一身份的权限，只能自己使用。配对一次即可共用三个模块。一个插件数据目录一次连接一个团队。

![Mac、Windows、Linux 三台 DSH 设备通过 TLS 连接内网主机。主机保留协作记录，DSH 会话关联在原设备解析。](docs/images/lan.svg)

## 跟一件事走到底

| 团队要做的事 | 在 DSH 里的操作 |
| --- | --- |
| 一起改一份记录 | 在**资料库**新建 Markdown 文档，或导入 UTF-8 文本。评论里输入 `@周工 请复测第二组`。周工从收件箱打开并编辑，双方可以查看和恢复历史版本。同时保存出现冲突时，先对比最新版。保留草稿会同步未改动的字段，同一处的修改请手动合并后保存。 |
| 控制谁能看到 | 新建库默认仅自己可见。给指定成员查看、评论或编辑权，也可以设为全员共享。个人设置覆盖默认值。库内文档、方案、项目、评论和搜索结果遵循相同权限。初始的「团队共享」库允许全员编辑。 |
| 验证一个想法 | 在文档上点「基于文档提方案」。**创新工坊**会保留当时引用的文档版本。填写假设、验证方法和验收标准，按影响力、把握程度、可行性排序。记录结果后点「转为项目任务」。 |
| 协调分工 | **项目管理**支持看板拖动、列表、负责人、优先级、截止日和前置任务。任务会链接回来源方案。方案转任务可安全重试。 |
| 催办并续聊 | 负责人在任务中点「关联本机会话」，或点「用 DSH 跟进」发送预填请求并确认关联。其他人点「催进度」会得到一条可编辑的 @ 评论，点发送才会通知。负责人从原设备打开收件箱 → 任务 →「继续本机会话」。 |

![任务 QC-1 中能看到跟进会话、同事的催办评论和“继续本机会话”按钮。](docs/images/issue.png)

<details>
<summary>查看文档协作、原件预览和创新工坊实图</summary>

![两名成员共同修改的文档与讨论](docs/images/document.png)
![两人同时编辑时对照最新版和本地草稿](docs/images/compare-document.png)
![在当前 DSH 中预览 Word 原件](docs/images/original.png)
![创新工坊的假设、验证方法、结果和引用版本](docs/images/experiment.png)

</details>

支持导入 `.md`、`.markdown`、`.txt`、`.csv` 为可编辑文本。PDF、DOCX、XLSX、PPTX 保留不可覆盖的原件，每份上限 8 MiB，成员可以共编笔记。预览依赖当前 DSH 的 Office 组件，转换失败时可以下载原件。文档按版本保存，暂不支持多人实时同屏打字。

## 让 Agent 参与

在已配对的 DSH 会话里可以这样问。

> 从团队空间的资料库查找夹具校准记录，对比最近两次结果。先列出需要再做的实验。

> 读取团队任务 QC-1，关联到这次会话。把还没解决的问题整理成一条待我确认的评论。

插件通过 DSH 的工具注册和审批流程工作。工具使用当前成员的资料库权限。写文档、更新任务、发布评论和关联会话会显示操作目标并请求确认，较长的内容只展示摘要。管理员配对、移除成员和分享授权只能在管理界面操作。

| 用途 | 原生工具 |
| --- | --- |
| 查阅 | `teamspace_overview`、`teamspace_search`、`teamspace_read`、`teamspace_inbox` |
| 段落、问答依据与图谱 | `teamspace_passages`、`teamspace_context`、`teamspace_graph` |
| 文档与试验 | `teamspace_document`、`teamspace_idea`、`teamspace_convert` |
| 项目与沟通 | `teamspace_project`、`teamspace_issue`、`teamspace_comment`、`teamspace_bind` |

## 团队数据存在哪里

- 资料、权限和讨论保存在主机上的 SQLite 中。设备通过 TLS 1.3 连接并校验主机证书。请把主机和备份放在受信任、已启用磁盘加密的设备上。
- 任务记录跟进成员和一个随机关联标识。插件把 DSH 会话 ID 留在原设备上，不向团队主机同步聊天内容、标题或本地路径。另一台电脑即使用同一成员身份，也不能从这里打开原会话。
- 配对、协作文档和看板无需模型调用。向 Agent 提问时，引用的内容和工具返回值可能发送给 DSH 配置的模型提供商。敏感团队应先核对模型、日志和网络策略。

详见[安全边界与私密反馈](SECURITY.md)和[安装、迁移、备份与卸载](docs/hosting.md)。

## 开源与贡献

YuanEase Labs 将团队知识、创新验证和项目跟进的协作经验整理为独立的社区插件。项目与 DeepSeek 官方无隶属关系。欢迎通过 [Discussions](https://github.com/YuanEase-Labs/dsh-teamspace/discussions) 分享内网使用场景，通过 [Issues](https://github.com/YuanEase-Labs/dsh-teamspace/issues) 提交可复现的问题。

[100 组团队协作与性能验收](docs/swarm.md) · [贡献与测试说明](CONTRIBUTING.md) · [Apache License 2.0](LICENSE)
