# 安装与内网部署

每台使用者的电脑都要安装插件。只需要一台主机。一台内网主机对应一个团队空间，其中可以创建多个资料库和项目。

![客户端、主机与会话的数据边界](images/lan.svg)

## 选哪台电脑

| 日常使用方式 | 推荐部署 | 使用条件 |
| --- | --- | --- |
| 先找两个人试用 | 在一台 Mac 或 Windows 上直接用 DSH 创建空间 | 主机 DSH 打开时其他电脑才能连接 |
| 团队全天使用 | 在常开 NUC 或内网服务器运行独立主机 | 只需 Node.js 24 或 Docker Compose，主机无需登录 DSH |
| 单人体验 | 在 DSH 选择 `127.0.0.1` | 只有这台电脑可访问，可稍后改为内网地址 |

优先为主机分配固定内网地址或 DHCP 地址保留。只在受信任子网内放行 TCP 47821 或你选择的端口。不要把端口映射到公网。支持 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 和本机回环地址。暂不支持 IPv6 或域名配对。

<a id="cli"></a>
## 桌面端安装与卸载

打开 [Releases](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest)，下载 `YuanEase-Teamspace.zip`、`SHA256SUMS`，按需单独下载 `.tgz`。ZIP 包含同一个插件、安装脚本和说明。macOS 可使用 `shasum -a 256 YuanEase-Teamspace.zip`，Windows 可使用 `Get-FileHash .\YuanEase-Teamspace.zip -Algorithm SHA256`，与发布页的校验值核对。

**常规安装**　先启动一次 DSH Desktop 并完全退出，解压后运行对应系统的安装程序。安装程序使用内置 CLI，在 DSH 数据目录下的 `yuanease-teamspace/packages` 保留经校验的插件包。重启 DSH 后即可移除解压出来的文件夹。

**受管电脑或自定义路径**　请遵守本机的软件执行策略。脚本无法运行时，可把校验过的 `.tgz` 放在固定目录，按下列示例使用 DSH 自带的 CLI。手动安装后请保留安装文件，DSH 会记录它在本机的位置。不要使用管理员权限。

macOS 示例

```sh
DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"
"$DSH" --version
"$DSH" plugin --profile desktop add --offline "$HOME/DSH-plugins/dsh-teamspace-0.2.0.tgz"
"$DSH" plugin --profile desktop list
```

Windows PowerShell 示例

```powershell
$Dsh = Join-Path $env:LOCALAPPDATA 'Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
& $Dsh --version
& $Dsh plugin --profile desktop add --offline "$HOME\DSH-plugins\dsh-teamspace-0.2.0.tgz"
& $Dsh plugin --profile desktop list
```

全局安装的 Windows 客户端可能在 `Program Files\DeepSeek Harness`。非标准路径可用 `DSH_DESKTOP_CLI` 指向桌面版的 `dsh.cmd` 或 `dsh`。Linux 桌面版通常位于安装目录的 `resources/runtime/cli/bin/dsh`。Desktop 完全退出后再管理插件，详见 [DSH Desktop 官方说明](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/apps/desktop/README.zh.md)。

**更新和卸载**　升级前备份主机。退出 DSH，运行新版安装程序即可更新。若 DSH 提示现有其他插件无法在离线状态下解析，请先恢复该插件本地依赖，或在允许联网的环境使用同一 CLI 去掉 `--offline` 后再试。遇到版本不兼容应升级 DSH 或选择匹配的发行版。卸载前在「成员与连接」里解除这台电脑的配对。使用内置 CLI 运行 `dsh plugin --profile desktop remove dsh-teamspace`。卸载不会自动删除团队数据，卸载托管电脑上的插件会令服务离线。

**DSH Web**　在有 CLI 和 pnpm 的电脑上运行 `dsh plugin --profile web add --offline /absolute/path/dsh-teamspace-0.2.0.tgz`，然后启动 `dsh web`。配对身份和本机会话都属于运行 Web 服务的电脑。多人共用一个浏览器后端会共用这份身份，请给每人独立的 DSH 环境。

<a id="server"></a>
## NUC 或独立服务器

### 使用发行包

在装有 Node.js 24.22.3 或兼容的 Node 24 电脑上，把 `.tgz` 和校验值复制到新的程序目录，核对文件后运行。替换示例中的主机地址。独立服务器无需访问 npm 即可运行。

```sh
tar xzf dsh-teamspace-0.2.0.tgz
node package/bin/teamspace.js serve --host 192.168.1.20 --team "研发协作组" --data "$HOME/teamspace-data"
```

Windows 也可在 PowerShell 中使用 `tar.exe` 和 `node.exe`，将数据目录设为该账户的私有文件夹。首次启动后，从数据目录打开 `first-pairing.txt`，在管理员的 DSH 里选择「配对已有空间」，填写成员名并粘贴完整内容。成功后文件会自动移除。10 分钟后过期，尚未配对时可重启服务取得新码。完成首次配对后日常重启不会重置管理员。

### 使用 Docker Compose

获取源码，在仓库根目录新建私有的 `.env` 文件，用自己的地址和团队名称替换示例。

```dotenv
TEAMSPACE_IP=192.168.1.20
TEAMSPACE_NAME=研发协作组
```

```sh
docker compose up -d --build
docker compose exec teamspace cat /data/first-pairing.txt
```

首次构建需要能够下载基础镜像和 npm 依赖。第二条命令只应在管理员的私密终端运行，不要把配对码保存到日志、录屏或工单。启动后服务以非 root 用户运行，映射到指定的内网地址。停止时使用 `docker compose stop`，再次启动使用 `docker compose start`。不要删除名为 `teamspace-data` 的数据卷。

## 成员、权限与换机

- 「邀请新成员」会创建新的成员身份。「配对我的其他设备」将已有身份授予另一台电脑，切勿把后者发给同事。误发后应立即撤销配对码，检查设备列表。
- 「团队共享」默认全员可编辑。创建新的资料库时默认仅自己可见。在库名旁点分享，选择团队默认权限，再按成员覆盖。项目、任务、方案和引用文档必须在同一库内。
- 在「管理资料库权限」里，先把接收人设为编辑者并保存，再打开「移交资料库」确认。原所有者保留编辑权限。收回编辑权会取消该成员现有的任务指派，收回评论权会解除其会话关联。
- 换机时，先配对新设备，再从旧设备解除配对或从新设备撤销旧设备。非管理员解除最后一台设备会退出团队。即使以后复用同名，也不会获得原先的个人授权。管理员至少应保留一台可用设备，建议先配对第二台。
- 管理员强制移出成员会立即撤销其所有设备。移出前宜先完成资料库移交。未移交时，原库继续执行原有权限，其他人无法修改其授权，团队管理员不会因此获得私有库访问权。
- 普通资料每约 6 秒刷新，侧栏未读提示每约 15 秒刷新。遇到编辑冲突可对照最新版后再保存。已下载到其他设备的副本不会随撤权消失。

## 备份、恢复与迁移

主机数据包含 `team.sqlite` 和 `tls.json`。前者保存资料和权限，后者包含主机身份密钥。请使用加密介质并限制访问。桌面托管默认位于 `~/.dsh/yuanease-teamspace/host`，独立主机使用 `--data` 指定的目录。`DSH_HOME` 会改变 DSH 根目录，`DSH_TEAMSPACE_HOME` 可为插件指定独立目录。

使用发行包中的命令进行在线备份。目标目录必须为新的目录，父目录应已存在。

```sh
node package/bin/teamspace.js backup --data "$HOME/teamspace-data" --out "$HOME/teamspace-backup-01"
```

Docker 可用以下命令。请先将备份复制出数据卷，再归档到安全位置。

```sh
docker compose exec teamspace node bin/teamspace.js backup --data /data --out /data/backup-01
docker compose cp teamspace:/data/backup-01 ./teamspace-backup-01
```

备份使用 SQLite 在线快照并验证完整性，排除尚未使用的邀请。不要只复制运行中数据库的单个文件。备份不会包含每台客户端的 `device.json` 或 DSH 聊天记录。设备令牌和本机会话关联由各自设备单独保管。

恢复独立主机时，先停止旧主机，保留原目录。将整份备份恢复到新的受保护目录，再用该目录作为 `--data` 启动服务。证书与数据必须来自同一份快照。若地址发生变化，在客户端点「成员与连接 → 连接」或错误条上的「连接设置」，更新地址和端口。客户端会核对原证书和团队身份。不要让新旧主机同时接收写入。

**恢复旧快照会回退权限和设备状态。** 恢复前隔离网络，重新核对成员、授权与丢失的设备，再开放访问。迁移前先约定暂停写入，并验证一份文档、一条任务和两名成员的权限。

## 连接故障

| 现象 | 可以做什么 |
| --- | --- |
| 侧栏没有团队空间 | 核对使用了 `desktop` 或 `web` 对应的 profile、安装命令成功且已重启。 |
| 另一台电脑无法连接 | 核对主机未休眠、DSH 或独立服务在运行、选择的是内网地址、客人 Wi-Fi 未隔离设备、端口对可信子网可达。 |
| 主机换了地址 | 桌面主机先更新自身监听地址，再让客户端在「连接」里更新。重新生成未使用的邀请。 |
| 提示证书不符 | 停止连接并核实目标主机、系统时间和备份中的 `tls.json`。不要关闭证书验证。 |
| 无法继续本机会话 | 在绑定时使用的电脑和 DSH 环境上打开。若会话已归档、删除或被更换，需要重新关联可用会话。 |
| 原件无法预览 | 确认来源可信后下载原件。使用带文档组件的 DSH，注意文件大小、页数和字体差异。 |

## 升级到 0.2.0

先停止主机，完整备份数据目录及服务配置，保留旧程序。用新版启动同一个目录，首次启动会按当前版本补建正文索引，原件在后台逐个解析。原有设备和证书继续有效。确认原成员能打开资料库后，完全退出各端 DSH 并用新版 ZIP 重新安装插件。旧主机不提供知识检索接口，主机应先升级。

回退时停止新版，保留升级后的数据副本，切回旧程序。新增索引表不改变原表结构。若需要恢复备份，先核对升级后的新增记录，避免覆盖团队修改。切勿只复制运行中的 SQLite 主文件。
