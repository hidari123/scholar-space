# 重建并启动生产服务器（standalone）。
#
# 为什么要有这个脚本 ——
# `next build` 之后必须再跑 `copy-standalone-static.mjs`，
# 而 build 有时还没结束就被调用了，
# 于是出现「没找到 .next/standalone」的错误。
# 这个脚本按顺序做，并且每一步都等前一步真的结束。

param(
  [int]$Port = 3000
)

$ErrorActionPreference = 'Continue'
$repo = 'C:\work\scholarspace'
$node = 'C:\Program Files\nodejs\node.exe'
$web = Join-Path $repo 'apps\web'

Write-Host '=== stop old server ==='
Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 3

Write-Host '=== clean .next ==='
Remove-Item (Join-Path $web '.next') -Recurse -Force -ErrorAction SilentlyContinue

Write-Host '=== next build ==='
Push-Location $web
& $node (Join-Path $repo 'node_modules\next\dist\bin\next') build --webpack 2>&1 |
  Out-String -Stream |
  Select-String -Pattern 'Compiled successfully|Generating static pages using 19 workers \(18/18\)|Build error|Failed to compile' |
  Select-Object -First 4
$buildOk = Test-Path (Join-Path $web '.next\standalone\server.js')
Pop-Location

if (-not $buildOk) {
  Write-Host 'build did not produce standalone'
  exit 1
}

Write-Host '=== copy static/public ==='
Push-Location $web
& $node 'scripts\copy-standalone-static.mjs' 2>&1 | Select-Object -Last 1
Pop-Location

Write-Host '=== start server ==='
$env:PORT = "$Port"
$env:HOSTNAME = '127.0.0.1'
Start-Process -FilePath $node -ArgumentList 'server.js' `
  -WorkingDirectory (Join-Path $web '.next\standalone') `
  -RedirectStandardOutput "C:\work\_shots\server-$Port.log" `
  -RedirectStandardError "C:\work\_shots\server-$Port.err" `
  -WindowStyle Hidden

Start-Sleep -Seconds 9

$listening = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
if ($listening) {
  Write-Host "server started: http://127.0.0.1:$Port"
} else {
  Write-Host 'server did not start, see log:'
  Get-Content "C:\work\_shots\server-$Port.err" -ErrorAction SilentlyContinue | Select-Object -Last 10
  exit 1
}
