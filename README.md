# 💕 喜欢秋秋 - 异地恋情侣真心话卡牌

在线玩：<https://songxinyu-233.github.io/love-qiuqiu/>

一个专为异地恋情侣设计的浪漫真心话卡牌游戏。

## 🚀 快速开始

### 在线玩

1. 一人输入昵称，点击 **创建房间**，得到 6 位房间号。
2. 另一人输入昵称和房间号，点击 **加入房间**。
3. 房主点击 **开始游戏**，双方会同步进入游戏。
4. 轮到谁，谁就可以“抽取问题”或“列表中选择”；抽完后自动换对方。
5. 点击“咱们深入聊聊这个”可以打开深入模式，获得一条引导问题。

### 本地运行

```bash
npm install
npm run dev
# 打开 http://localhost:3000
```

也可以双击 `启动.bat` / `启动.ps1`。

## 🔄 实时同步是怎么工作的

本版本 **不再依赖 Supabase**，房间状态通过公共 MQTT Broker（`broker.emqx.io`）的 WebSocket 通道实时同步：

- 创建房间时，房主生成 6 位房间号；
- 对方加入时，客户端发送加入请求，房主把完整房间状态广播出去；
- 抽题、换题、回合切换、跳过卡、深入模式、结束游戏都会同步；
- 房主在线时房间才有效；房主关闭页面后，这个房间就不再有同步服务。

> ⚠️ 公共 Broker 会转发游戏状态，未做端到端加密。请把 6 位房间号只发给对方，不要公开发布；结束后点“结束游戏”。

## 🤖 “深入聊聊” AI

- 如果部署在 **Vercel** 并配置了服务端环境变量 `MOONSHOT_API_KEY`，页面会调用同源的 `/api/chat`（Moonshot/Kimi）生成引导语和开场白。
- 如果部署在 **GitHub Pages** 这类纯静态环境，没有服务端，页面会自动使用本地备选引导问题，不会报错。
- 若前端在 Pages、AI 接口在别处，可以在仓库的 **Settings → Secrets and variables → Actions → Variables** 添加 `VITE_AI_ENDPOINT=https://你的后端地址/api/chat`，然后重新运行部署工作流（或推送一次提交触发构建）。
- **不要把任何 API Key 写进前端代码或提交到仓库。** 原仓库 README / `部署到网络.bat` 中公开过的 Moonshot Key 已从本副本移除；如你曾使用过它，请立即到 Moonshot 控制台吊销并重新申请。

## ☁️ 部署

仓库已包含 GitHub Actions 工作流 `.github/workflows/deploy-pages.yml`，推送到 `main` 后会自动构建并发布到 GitHub Pages。

也可以用 Vercel 导入本仓库，部署配置在 `vercel.json` 中：

1. 在 Vercel 导入仓库；
2. 环境变量添加 `MOONSHOT_API_KEY`（你自己的新 Key）；
3. 部署完成后访问 Vercel 分配的网址。

## 🔧 技术栈

- React 18 + TypeScript + Vite
- Tailwind CSS + Framer Motion
- MQTT（公共 Broker，替代原来的 Supabase 实时同步）
- Moonshot AI（Kimi，可选，经 `/api/chat` 服务端路由）

## 📁 目录结构

```
Love-qiuqiuq.web/
├── src/
│   ├── components/     # 游戏组件
│   ├── data/           # 问题库
│   ├── lib/
│   │   ├── roomSync.ts # MQTT 房间实时同步
│   │   └── ai.ts       # AI 接口与本地备选提示
│   ├── App.tsx
│   └── index.css
├── api/chat.ts         # Vercel AI 路由（Moonshot）
├── .github/workflows/  # GitHub Pages 自动部署
├── vercel.json
└── package.json
```

## 来源

基于 [mrliuml/Love-qiuqiuq.web](https://github.com/mrliuml/Love-qiuqiuq.web) 改造：移除 Supabase 依赖、改用公共 MQTT 实时同步、修复房间码不一致与题目/回合不同步问题，并补充了 GitHub Pages 自动部署。
