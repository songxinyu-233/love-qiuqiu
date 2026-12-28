# PowerShell 一键启动 - 喜欢秋秋

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "        💕 喜欢秋秋 - 一键启动游戏 💕" -ForegroundColor Magenta
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

$projectPath = $PSScriptRoot
Set-Location $projectPath

# 检查 Node.js
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion 已安装" -ForegroundColor Green
} catch {
    Write-Host "❌ 请先安装 Node.js: https://nodejs.org" -ForegroundColor Red
    exit 1
}

# 安装依赖
Write-Host ""
Write-Host "[2/4] 安装依赖..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ 依赖安装失败" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ 依赖已安装" -ForegroundColor Green
}

# 启动
Write-Host ""
Write-Host "[3/4] 启动游戏..." -ForegroundColor Yellow
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  游戏地址: http://localhost:3000" -ForegroundColor White
Write-Host "  按 Ctrl+C 停止服务器" -ForegroundColor Gray
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

npm run dev

