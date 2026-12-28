@echo off
chcp 65001 >nul
title 喜欢秋秋 - 一键启动游戏
color e

echo.
echo ================================================
echo        💕 喜欢秋秋 - 一键启动游戏 💕
echo ================================================
echo.

cd /d "%~dp0"

echo [1/4] 检查环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 请先安装 Node.js: https://nodejs.org
    pause
    exit 1
)
for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js %%i 已安装

echo.
echo [2/4] 安装依赖...
if not exist "node_modules" (
    npm install
) else (
    echo ✅ 依赖已安装
)

echo.
echo [3/4] 启动游戏...
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo   游戏地址: http://localhost:3000
echo   按 Ctrl+C 停止服务器
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

npm run dev

