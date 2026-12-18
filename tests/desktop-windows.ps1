# Exercise the exact ZIP from the Linux build using the published x64 Desktop
# payload. No admin install, registry writes, personal profile or API key.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
if ($env:RUNNER_OS -ne 'Windows' -or !$env:RUNNER_TEMP) {
    throw 'This check requires a disposable Windows Actions runner.'
}
$work = Join-Path $env:RUNNER_TEMP 'Teamspace Desktop'
New-Item -ItemType Directory -Path $work -ErrorAction Stop | Out-Null
$installer = Join-Path $work 'DSH.exe'
# Pinned from https://download.deepseek.com/dsh-desk/feeds/win-x64/stable.yml
$url = 'https://download.deepseek.com/dsh-desk/bin/win-x64/stable/deepseek-harness-0.3.0-rc.4-win-x64.exe'
$sha = 'v17xQYa8xEJT+McY7D4PJmrMO/Rz+R2h447gAtECY1OVO8AWh10tzFqEKc9I43Xhi7uU5r9MXpazyGZEAhls2A=='
curl.exe --fail --show-error --silent --retry 3 --max-time 240 --proto '=https' --output $installer $url
if ($LASTEXITCODE -ne 0) { throw 'Could not fetch official Desktop payload' }
if ((Get-FileHash -LiteralPath $installer -Algorithm SHA512).Hash -ne [Convert]::ToHexString([Convert]::FromBase64String($sha))) {
    throw 'Unexpected Desktop SHA-512'
}
if ((Get-AuthenticodeSignature -LiteralPath $installer).Status -ne 'Valid') { throw 'Invalid Desktop signature' }
Write-Output 'PASS - official Desktop 0.3.0-rc.4 x64 SHA-512 and signature'
$nsis = Join-Path $work 'NSIS'
7z x -y -bso0 "-o$nsis" $installer 'app-64.7z' -r
if ($LASTEXITCODE -ne 0) { throw 'Could not extract installer' }
$payload = Get-ChildItem -Path $nsis -Filter 'app-64.7z' -File -Recurse
if ($payload.Count -ne 1) { throw 'Missing or ambiguous Desktop archive' }
$env:LOCALAPPDATA = Join-Path $work 'Local'
$desktop = Join-Path $env:LOCALAPPDATA 'Programs\DeepSeek Harness'
7z x -y -bso0 "-o$desktop" $payload.FullName
if ($LASTEXITCODE -ne 0) { throw 'Could not extract Desktop' }
$archive = Resolve-Path 'dist\YuanEase-Teamspace.zip'
$want = (Get-Content -LiteralPath 'dist\SHA256SUMS' | Where-Object { $_.EndsWith('  YuanEase-Teamspace.zip') }) -split '  '
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $want[0]) { throw 'Unexpected ZIP digest' }
Expand-Archive -LiteralPath $archive -DestinationPath $work
$env:DSH_HOME = Join-Path $work '测试 空间\.dsh'
$env:DSH_TELEMETRY_DISABLED = '1'
$profileDir = Join-Path $env:DSH_HOME 'profiles\desktop'
New-Item -ItemType Directory -Path $profileDir | Out-Null
$manifest = Join-Path $profileDir 'package.json'
'{"name":"dsh-profile-desktop","private":true,"dependencies":{},"dsh":{"profile":{"bundles":["@deepseek-ai/dsh-base","@deepseek-ai/dsh-web-app"]}}}' |
    Set-Content -LiteralPath $manifest -Encoding utf8NoBOM
$kit = Join-Path $work 'YuanEase-Teamspace'
for ($i = 0; $i -lt 2; $i++) {
    & (Join-Path $kit 'Install-Windows.cmd')
    if ($LASTEXITCODE -ne 0) { throw 'Windows installer failed' }
    $data = Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json
    if (($data.dsh.profile.bundles -join ',') -ne '@deepseek-ai/dsh-base,@deepseek-ai/dsh-web-app,dsh-teamspace') {
        throw 'Unexpected Desktop bundle list'
    }
    if ($data.dependencies.'dsh-teamspace' -notlike 'file:*') { throw 'Missing local plugin package' }
    if (!(Test-Path -LiteralPath (Join-Path $profileDir 'node_modules\dsh-teamspace\lib\client.js'))) {
        throw 'Installed plugin is missing its UI'
    }
}
Write-Output 'PASS - repeated offline Windows Desktop CLI install in a Unicode path, existing bundles preserved'

$env:DSH_DESKTOP_KIT = $kit
$env:DSH_DESKTOP_EXE = Join-Path $desktop 'DeepSeek Harness.exe'
if (!(Test-Path -LiteralPath $env:DSH_DESKTOP_EXE)) { throw 'Desktop application not found' }
node tests/desktop.e2e.js
if ($LASTEXITCODE -ne 0) { throw 'Desktop application check failed' }
