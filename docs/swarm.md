# 团队空间的协作与性能验收

管理员可以先用空白测试空间，确认本地网络、主机和客户端能承受预期人数。测试会批量写入文档、发出模拟催办、撤销成员和重启测试主机。请把测试数据与工作资料分开。内网复测只使用刚创建的空白主机及其首个管理员配对文件。

## 怎样读结果

- 每个团队分别安装、建组、配对、共享文档、撤权、处理版本冲突、验证原件与问答出处、把工坊实验转成任务、催办和回复。重启后每名成员用原身份读取刚才的内容，随后检查会话归属、成员撤销和数据库完整性。
- 100 组分批运行。每个业务场景各有 2、3、5、8、12、20、30、40、50、50 人，合计 2,200 个模拟身份。两个 50 人组使用不同的历史资料量。独立部署使用真实 DSH 安装后的插件和 TLS 客户端。界面测试另开两个 DSH Web 前台和 48 个后台客户端。
- 按操作及负载分组，将耗时从小到大排序，取第 `ceil(0.99 × 样本数)` 条。每个 50 人高频分组至少 1,000 条，目标 p99 不超过 500 毫秒。逐条记录超过阈值的次数和最大值。安装、首次配对、文件解析、模型生成、故障恢复单列。
- `burst` 让所有成员同时执行同一种操作。`mixed` 每人按固定间隔轮换操作，上一条没完成的排队时间照计。客户端从计划发起时间计到响应内容校验完成。全量概览量到首批最多 1,000 条，界面需要的后续页由客户端继续取回。
- 跨端同步从提交开始，直到各订阅者合并了授权范围内的新数据。前台计时则持续到 DSH 控件实际显示预期状态。会话测试用固定模型响应驱动真实 DSH 的工具审批、绑定和跳转。它不能估计模型推理耗时。

## 在 macOS 上复跑 100 组

先按[贡献指南](../CONTRIBUTING.md)安装开发依赖、DSH 命令行与 Playwright。使用带桌面版的 Mac。把已校验的上一版离线包解压，设置 `PREVIOUS_KIT` 指向含安装脚本和 tgz 的目录。新装、升级、重复安装、拒绝损坏包后恢复、首次启动前误装后恢复各 20 组。不要把个人 DSH 目录用作输出。

```sh
npm run check
npm test
npm run package
mkdir -p .tmp
RUN=$(mktemp -d "$PWD/.tmp/swarm.XXXXXXXX")
node tests/swarm-install.js --out "$RUN/install" --previous "$PREVIOUS_KIT" --count 100 --jobs 4
node tests/swarm.js --installs "$RUN/install" --out "$RUN/teams" --count 100 --jobs 5
node tests/swarm-report.js --installs "$RUN/install" --runs "$RUN/teams" > "$RUN/report.json"
node tests/swarm-growth.js "$RUN/install" > "$RUN/growth.json"
```

`swarm-report.js` 检查安装、独立团队数、场景数、预定请求和样本量、首次配对、意外错误和各项 p99。返回非零时检查 `issues` 以及对应团队的 JSON 与 NDJSON。增长测试把同一个团队从 1 人加到 50 人，再逐个移除到 1 人。每一步都核对剩余成员所见的版本和被移除者的访问结果。

| 业务场景 | 额外验收 |
| --- | --- |
| 装配线换型 | 拦截循环依赖和提前完工，前置任务完成后可以继续 |
| 仓配拣货 | 归档后禁止评论，恢复后可检索 |
| 软件缺陷 | 同一成员的第二台设备看不到第一台的本地会话 |
| 合同审阅 | 拒绝过期版本覆盖，还原旧版时保留新修订 |
| 采购询价 | 负责人失去编辑权后自动取消指派 |
| 硬件调试 | 两人同时转任务只生成一个结果 |
| 售后工单 | 无效提及不写入，重复提及只通知一次 |
| 项目交接 | 移交后新所有者能收回原所有者的访问 |
| 新品试制 | 管理员撤销个人邀请码后，签发人同步看到失效 |
| 门店巡检 | 同一码两台设备抢用，只有一台可加入 |

## 单独测故障、知识库和界面

```sh
export DSH_SPEC="$(find "$PWD/dist" -name 'dsh-teamspace-*.tgz' -print -quit)"
node tests/swarm-resilience.js "$RUN/recovery"
node tests/swarm-live.js > "$RUN/subscribe.json"
node tests/swarm-corpus.js --package "$DSH_SPEC" --out "$RUN/corpus" --documents 5000 --rounds 3
for mode in collaboration permissions sessions
do
  SWARM_UI_MODE="$mode" SWARM_UI_OUT="$RUN/$mode" SWARM_UI_ROUNDS=100 node tests/swarm-ui.e2e.js
done
```

故障测试只终止自己启动的测试进程。核对同版本抢写、评论送达、PDF 解析中断、备份恢复和撤权。知识库单测记录 50 人在 SQLite 排队的耗时，须与网络和屏幕耗时分开看。界面测试检查收件箱、权限回收、成员搜索、图谱和返回原会话，并保存截图。每轮都使用新任务和新的本地会话。

## 换到独立的内网主机

把相同归档放在测试机，校验 SHA-256。按[独立主机说明](hosting.md#server)使用空白私有目录、空闲内网端口和团队名 `Teamspace swarm lab` 启动。将首配文件经受保护的通道复制到压测机的私有路径，设置权限为 0600。不要把配对码放进命令行、报告或版本库。

```sh
node tests/swarm.js --installs "$RUN/install" --out "$RUN/lan" --first 10 --count 1 --jobs 1 \
  --invite-file "$PRIVATE_FIRST_PAIR" --history 1000 --mixed 120 --bursts 8
```

内网模式只重启测试客户端。完成后在测试机停止这台空白主机，核验数据库并记录 `PRAGMA integrity_check` 和 `PRAGMA foreign_key_check`。将主机端核对结果放到 `$RUN/lan/nuc.json`，字段为 `integrity`（应为 `ok`）、`foreignKeys`（异常条数）、`members`（包含撤销记录的成员数）和 `build`（主机实际 tgz 的 SHA-256）。再运行 `node tests/swarm-report.js --single --installs "$RUN/install" --runs "$RUN/lan"`。测订阅时另启空白主机并用新文件运行 `node tests/swarm-live.js --invite-file "$PRIVATE_FIRST_PAIR"`。

只保留脱敏后的计时、测试结果和必要截图。测试完成后清理测试机临时目录、一次性配对文件与测试配置。不要上传完整的运行目录。
