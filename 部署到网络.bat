@echo off
chcp 65001 >nul
title 喜欢秋秋 - 推送代码到 GitHub（Vercel 可选）
color e

echo.
echo ================================================
echo     💕 喜欢秋秋 - 一键部署到网络 💕
echo ================================================
echo.

cd /d "%~dp0"

echo [1/5] 检查 Git...
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 请先安装 Git: https://git-scm.com
    pause
    exit 1
)
echo ✅ Git 已安装

echo.
echo [2/5] 初始化 Git 仓库...
if not exist ".git" (
    git init
    git branch -M main
)

echo.
echo [3/5] 配置用户信息...
set /p GIT_NAME="请输入你的名字: "
if "%GIT_NAME%"=="" set GIT_NAME=Player
git config user.name "%GIT_NAME%"

echo.
echo [4/5] 提交代码...
echo y | git add . >nul
git commit -m "💕 喜欢秋秋 - 异地恋情侣浪漫游戏" >nul

echo.
echo [5/5] 准备部署...
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo   下一步: 部署到 Vercel
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo   1. 推送代码后，GitHub Actions 会自动部署到 GitHub Pages
echo   2. 如要启用 AI「深入聊聊」，可另在 Vercel 导入本仓库
echo   3. 在 Vercel 的 Environment Variables 添加:
echo.
echo      MOONSHOT_API_KEY=你自己新申请的 Key
echo      （不要使用原 README 里公开泄露的 Key）
echo.
echo   4. 点击 Deploy，完成后获得网址！💕
echo.
echo 按任意键打开 GitHub 创建仓库...
pause >nul

echo.
echo 正在打开 GitHub...
start https://github.com/new

echo.
echo 请执行以下步骤:
echo   1. 在浏览器创建新仓库 (love-qiuqiu)
echo   2. 复制仓库地址
echo   3. 运行以下命令:
echo.
echo      git remote add origin 你的仓库地址
echo      git push -u origin main
echo.
echo 完成推送后，去 Vercel 部署！
pause
