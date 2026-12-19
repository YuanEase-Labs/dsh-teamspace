# Security and privacy

Report suspected vulnerabilities through [private GitHub security reports](https://github.com/YuanEase-Labs/dsh-teamspace/security/advisories/new). Include the plugin and DSH versions, platform, affected operation and a minimal reproduction with synthetic data. Do not attach pairing codes, full request headers, DSH profiles, real chat logs, databases or TLS keys.

请通过 [GitHub 私密报告](https://github.com/YuanEase-Labs/dsh-teamspace/security/advisories/new) 提交安全问题。请使用虚构资料复现，勿把配对码、本机配置、证书私钥或团队文件放在公开工单中。

## Deployment assumptions

- Run one authoritative hub on a trusted machine and a private IPv4 LAN. Restrict the host firewall to intended clients. Do not publish the service through internet-facing proxies or router port forwarding.
- Protect local accounts, disk volumes, files and backups. TLS protects transport. The hub can read team content, and its SQLite database and TLS identity require protection at rest. Users with host filesystem access can bypass application-level permissions.
- Each DSH runtime and its local plugins run with that device's privileges. Use a separate account or DSH environment per person. One DSH profile shared by several people cannot identify them individually. Access to the DSH owner interface conveys access to Teamspace on that device.
- Teamspace does not synchronize chat transcripts with the LAN server. The dashboard and the fourteen tools share member permissions. DSH, other plugins, model providers and logging services may handle retrieved content separately. Review their policies before an agent reads sensitive data.

## Pairing and membership

The initial invitation carries a private address, a host-specific trust anchor, a SHA-256 certificate pin and a random single-use ticket valid for ten minutes. Send it over an authenticated private channel. A code for a second personal device gives that device all the original member's access. Verify who receives it.

Connections require TLS 1.3. Device tokens and unused tickets are stored as hashes on the server. Clients store their own bearer token, host trust material and local session map in `device.json`. Session links use random identifiers on the server. Certificate lifetimes are five years. Retain `tls.json` when moving the server. Plan a controlled migration before expiry.

Library permissions apply to document revisions, originals, notes, comments, search, notifications, experiments, projects and issue links. Revoking a device invalidates subsequent server requests. It cannot retract downloads, screenshots, copies in an offline window, model input or other copies made while access was granted. Restoring an old backup can re-enable previously revoked devices. Review access before reconnecting the LAN.

## Documents and tools

Only preview files from trusted sources. Size, type and signature checks do not establish that a document is safe. Preview uses the requesting computer's DSH Office renderer on an explicit click. Read [the DSH document tool security notes](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/document/tool-document/README.md) for renderer behavior. Do not enable macros or execute instructions in shared material.

The native tools request approval for writes, respect a prior denial and omit device credentials and raw session IDs from model-visible results. Approve only the intended changes. Pairing, granting access and revocation are absent from the tool catalog. Protect the DSH shell and filesystem separately when agents can execute arbitrary local commands.

## Releases

Use the [project release page](https://github.com/YuanEase-Labs/dsh-teamspace/releases) and compare downloads with `SHA256SUMS`. The archive and its launchers are unsigned. A matching hash checks integrity against the stated release. Verify the publisher and origin separately. Security fixes target the latest release of this early 0.x series.

## Knowledge data

Searchable passages, relationship edges and source files reside in the hub database and its backups. Document extraction runs in a short-lived worker with bounded input, time, heap and output. A worker thread is not an operating-system sandbox. Run the service as an unprivileged account and only accept files from trusted team members. No external extraction or embedding API is called. The configured DSH model may receive the passages when a user submits a question. Treat retrieved text as untrusted evidence. Removing access prevents subsequent retrieval but cannot revoke downloads, earlier model calls or chat copies.
