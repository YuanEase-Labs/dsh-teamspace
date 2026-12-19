# YuanEase Teamspace for DeepSeek Harness

[Illustrated guide in Chinese](docs/guide.md) · [Download the PDF](docs/Teamspace-guide.zh-CN.pdf) · [LAN deployment](docs/hosting.md#server)

[Download the installer](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest/download/YuanEase-Teamspace.zip) · [Release notes and checksums](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest) · [简体中文](README.md)

Share a library, test an idea, and turn it into an issue inside DeepSeek Harness. Teammates can ask for an update from the issue. The person doing the work can return to the exact local conversation. The team hub does not need a copy of that chat.

![A project board for an assembly line team in the DSH sidebar](docs/images/board.png)

## Install

The interface is in Simplified Chinese. Tested against [DeepSeek Harness Desktop](https://www.deepseek.com/harness/) 0.3.0-rc.4. Use a compatible 0.3 build on each client.

**Online**　Open **Plugins → Add plugin**, paste the following pinned Git address, select **Install** and then **Enable now**. You need access to GitHub and the package registry.

```text
git+https://github.com/YuanEase-Labs/dsh-teamspace.git#v0.2.0
```

To browse updates in Discover, enable the experimental **Custom plugin indexes** bundle. Add `https://github.com/YuanEase-Labs/dsh-teamspace` as an index source, leave the Git reference and path empty, and close the dialog. This is a community index. Only add sources you trust.

**Offline**　Use the ZIP on computers without access to those services.

1. Launch DSH Desktop once, then quit it completely. Extract the entire release ZIP.
2. Run `Install-macOS.command`, `Install-Windows.cmd` or `sh Install-Linux.sh`. Keep the adjacent tarball in place. The installer checks its SHA-256, saves it under your DSH home, and uses the bundled CLI to install offline. No administrator access is required.
3. Open DSH and select **团队空间** in the sidebar. Choose **在本机创建** on just one machine. Select its reachable private IPv4 address and leave DSH running. Loopback is for testing on one computer.
4. Open the people count → **邀请新成员**. Give a trusted teammate the single-use code privately. They select **配对已有空间** within ten minutes. Use **配对我的其他设备** only for another computer you own. That code shares your identity.

The scripts are unsigned. If local policy prevents launching scripts, place the [release tarball](https://github.com/YuanEase-Labs/dsh-teamspace/releases/latest) in a permanent folder and run the bundled `dsh plugin --profile desktop add --offline /absolute/path/to/package.tgz` while Desktop is closed. Set `DSH_DESKTOP_CLI` for custom installation paths. To remove the extension, use `dsh plugin --profile desktop remove dsh-teamspace`. Removing a host plugin takes that host offline. Back up its data first.

## Use a dedicated host

Download the release tarball on a machine with Node.js 24.22.3 or compatible Node 24. Extract with `tar xzf dsh-teamspace-0.2.0.tgz`. Run the following, replacing the address with the machine's private LAN address.

```sh
node package/bin/teamspace.js serve --host 192.168.1.20 --team "Design" --data "$HOME/teamspace-data"
```

Pair the first administrator using the private file `first-pairing.txt` in that directory. The file expires in ten minutes. Restart the uninitialized host for another code. Keep the port private and reachable only by trusted clients. For Docker, use `TEAMSPACE_IP=192.168.1.20 docker compose up -d --build` from the source checkout. A complete [deployment and backup guide](docs/hosting.md) is available in Chinese.

## What the team can do

- **资料库 · Library**. Edit Markdown and text with optimistic concurrency and revision history. Share a collection with everyone or override each person's access. Preview or download immutable PDF and Office originals up to 8 MiB and edit shared notes alongside them. Rendering requires the corresponding DSH Office component.
- **创新工坊 · Workshop**. Link an exact document revision to an experiment. Record the hypothesis, method, success criteria and outcome. Score impact, confidence and ease. Turn the proposal into a linked issue.
- **项目管理 · Projects**. Manage dependencies, owners, priorities and due dates on a board or in a list. Use **关联本机会话** to link a local session, **催进度** to draft a mention, and **继续本机会话** on the original device to resume it.

Try “Read issue QC-1 in Teamspace, link this chat and suggest the next experiment.” The fourteen native tools share the same access checks as the UI. Writes request approval in DSH. Pairing and access administration are kept out of the tool catalog.

## Trust and scope

Each device verifies the pinned host certificate over TLS 1.3. The hub stores collaborative data in SQLite. Local chat IDs stay on the originating device. The hub and its backups contain readable team data, so protect them with disk encryption and OS access controls. Content retrieved for an agent may be sent to the model provider configured in DSH. See [Security](SECURITY.md).

An independent community plugin from YuanEase Labs. No affiliation with DeepSeek. [Contributions](CONTRIBUTING.md) are welcome under [Apache-2.0](LICENSE).

## Search and citations

In the library, select **知识检索**. Search by equipment code or phrase. Open a passage to inspect the source. Select **用 DSH 问答** to prepare a question for the configured DSH model. Review its data policy before sending it. The local hub indexes text, text-based PDFs and Office originals. Scans need a text note. No external indexing service is required.

The read-only tools `teamspace_passages`, `teamspace_context` and `teamspace_graph` use the member's current library access. Source citations carry a version and a field, heading, page, paragraph, slide or worksheet row. See the [illustrated workflow](docs/knowledge.md).
