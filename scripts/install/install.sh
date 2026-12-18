#!/bin/sh
# Distributed as Install-macOS.command and Install-Linux.sh in the release ZIP.
set -eu
umask 077
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)
file='__TARBALL__'
expected='__SHA256__'
fail() {
  printf '%s\n' "$*" >&2
  exit 1
}
digest() {
  if command -v shasum >/dev/null 2>&1; then shasum -a 256 < "$1" | cut -d ' ' -f1
  elif command -v sha256sum >/dev/null 2>&1; then sha256sum < "$1" | cut -d ' ' -f1
  else fail '请先安装 shasum 或 sha256sum。'
  fi
}
src="$here/$file"
[ -f "$src" ] || fail '请解压整个安装包，保留同目录的 tgz 文件。'
[ "$(digest "$src")" = "$expected" ] || fail '校验失败。请从 YuanEase-Labs/dsh-teamspace 的 Releases 重新下载。'

cli="${DSH_DESKTOP_CLI:-}"
if [ -z "$cli" ]; then
  for app in '/Applications/DeepSeek Harness.app' "$HOME/Applications/DeepSeek Harness.app"; do
    path="$app/Contents/Resources/runtime/cli/bin/dsh"
    if [ -x "$path" ]; then cli="$path"; break; fi
  done
fi
if [ -z "$cli" ]; then
  for path in '/opt/DeepSeek Harness/resources/runtime/cli/bin/dsh' '/opt/deepseek-harness/resources/runtime/cli/bin/dsh'; do
    if [ -x "$path" ]; then cli="$path"; break; fi
  done
fi
[ -x "$cli" ] || fail '找不到 DeepSeek Harness Desktop。请先安装桌面版，或用 DSH_DESKTOP_CLI 指定其 dsh 启动脚本。'
root="${DSH_HOME:-$HOME/.dsh}"
[ -f "$root/profiles/desktop/package.json" ] || fail '请先启动一次 DeepSeek Harness，然后完全退出，再运行安装程序。'
cache="$root/yuanease-teamspace/packages"
mkdir -p "$cache"
target="$cache/$expected-$file"
tmp=$(mktemp "$cache/installer.XXXXXX")
trap 'rm -f "$tmp"' EXIT
cp "$src" "$tmp"
[ "$(digest "$tmp")" = "$expected" ] || fail '复制安装包失败，请检查磁盘空间。'
mv -f "$tmp" "$target"
printf '%s\n' '正在通过桌面版 DSH 安装团队空间。请确认已完全退出 DSH。'
"$cli" plugin --profile desktop add --offline "$target" || fail '安装未完成。请检查 DSH 版本和插件配置，详见安装说明。'
printf '%s\n' '安装完成。打开 DeepSeek Harness，在侧栏点「团队空间」。'
