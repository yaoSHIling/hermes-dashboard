<div align="center">

# ⚡ Hermes Agent Dashboard

[中文](#中文文档) | [English](#english-documentation)

![Dashboard](https://img.shields.io/badge/Dashboard-Modern%20Dark%20Theme-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688) ![Python](https://img.shields.io/badge/Python-3.11+-3776AB) ![License](https://img.shields.io/badge/License-MIT-green)

</div>

---

# 中文文档

一个美观的 Web 仪表盘，用于管理 Hermes Agent 的各项功能。基于 Python FastAPI 后端和原生 HTML/CSS/JS 前端构建，采用受 Vercel 和 Linear 启发的现代暗色主题。

## ✨ 功能特性

- **📊 仪表盘概览** - 网关、模型、定时任务、凭证的实时状态一览
- **🤖 模型管理** - 查看可用模型列表，一键切换当前活跃模型
- **📡 用量与系统** - 模型可用性测试、延迟检测、用量统计、系统资源监控（CPU、内存、磁盘）
- **⏰ 定时任务** - 创建、暂停、恢复、删除定时任务
- **🔐 凭证管理** - 管理各服务商的 API Key（OpenAI、Anthropic、Google 等）
- **💬 会话历史** - 查看对话记录
- **⚡ 技能管理** - 浏览和开关 Agent 技能
- **🌙 暗色主题** - 类似 Vercel/Linear 的专业暗色 UI
- **📱 响应式设计** - 适配桌面、平板和手机
- **🐳 Docker 就绪** - 内置 Dockerfile 和 docker-compose

---

## 🚀 快速开始

### 环境要求

- Python 3.11+
- 已安装并配置好 Hermes Agent CLI

### 方式一：本地运行

```bash
# 克隆仓库
git clone https://github.com/yaoSHIling/hermes-dashboard.git
cd hermes-dashboard

# 安装依赖
pip install -r backend/requirements.txt

# 启动服务
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

浏览器打开 http://localhost:8000 即可使用。

### 方式二：Docker

```bash
# 克隆仓库
git clone https://github.com/yaoSHIling/hermes-dashboard.git
cd hermes-dashboard

# 使用 Docker Compose 构建并运行
docker-compose up -d

# 或手动构建
docker build -t hermes-dashboard .
docker run -p 8000:8000 hermes-dashboard
```

---

## 📁 项目结构

```
hermes-dashboard/
├── backend/
│   ├── main.py              # FastAPI 应用
│   └── requirements.txt     # Python 依赖
├── frontend/
│   ├── index.html           # 主 HTML 文件
│   ├── css/
│   │   └── styles.css       # 暗色主题样式
│   └── js/
│       └── app.js           # 前端 JavaScript
├── Dockerfile               # Docker 构建文件
├── docker-compose.yml       # Docker Compose 配置
└── README.md                # 本文档
```

---

## 🔌 API 文档

服务启动后，访问 http://localhost:8000/docs 查看交互式 API 文档。

### 接口列表

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/health` | 健康检查 |
| `GET` | `/api/status` | 获取系统总体状态 |
| `GET` | `/api/models` | 列出可用模型 |
| `POST` | `/api/models/switch` | 切换活跃模型 |
| `GET` | `/api/gateway/status` | 获取网关状态 |
| `POST` | `/api/gateway/start` | 启动网关 |
| `POST` | `/api/gateway/stop` | 停止网关 |
| `POST` | `/api/gateway/restart` | 重启网关 |
| `GET` | `/api/cronjobs` | 列出定时任务 |
| `POST` | `/api/cronjobs` | 创建定时任务 |
| `POST` | `/api/cronjobs/{id}/pause` | 暂停定时任务 |
| `POST` | `/api/cronjobs/{id}/resume` | 恢复定时任务 |
| `DELETE` | `/api/cronjobs/{id}` | 删除定时任务 |
| `GET` | `/api/credentials` | 列出凭证 |
| `POST` | `/api/credentials` | 添加凭证 |
| `DELETE` | `/api/credentials/{provider}` | 删除凭证 |
| `GET` | `/api/sessions` | 列出会话 |
| `GET` | `/api/sessions/{id}` | 获取会话详情 |
| `GET` | `/api/skills` | 列出可用技能 |
| `POST` | `/api/skills/{name}/toggle` | 开关技能 |
| `GET` | `/api/usage` | 获取模型用量、可用性和系统信息 |
| `GET` | `/api/usage/test` | 测试模型连接（返回延迟） |
| `GET` | `/api/system` | 获取服务器系统信息 |

### 示例：列出模型

```bash
curl http://localhost:8000/api/models
```

返回：
```json
{
  "models": [
    {
      "name": "mimo-v2.5",
      "display_name": "MiMo v2.5",
      "is_active": true,
      "provider": "xiaomi"
    }
  ],
  "count": 1
}
```

---

## 🎨 自定义

### 修改主题

仪表盘使用 CSS 自定义属性实现主题切换。编辑 `frontend/css/styles.css`：

```css
:root {
    --bg-primary: #0a0a0b;      /* 主背景色 */
    --bg-secondary: #111113;    /* 卡片背景色 */
    --accent-primary: #3b82f6;  /* 主强调色 */
    --text-primary: #fafafa;    /* 主文字色 */
    /* ... 更多变量 */
}
```

### 添加新页面

1. 在 `index.html` 中添加新的 `<div class="page">`
2. 在侧边栏添加导航项
3. 在 `app.js` 中创建新模块
4. 在 `App.loadCurrentPage()` 中添加对应 case

---

## 🤝 贡献指南

欢迎贡献！参与方式：

1. **Fork** 本仓库
2. **创建** 功能分支（`git checkout -b feature/amazing-feature`）
3. **提交** 你的修改（`git commit -m '添加某个功能'`）
4. **推送** 到分支（`git push origin feature/amazing-feature`）
5. **发起** Pull Request

### 开发环境

```bash
# 克隆你的 fork
git clone https://github.com/yourusername/hermes-dashboard.git
cd hermes-dashboard

# 安装依赖
pip install -r backend/requirements.txt

# 开发模式运行（自动重载）
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

### 代码规范

- **Python**：遵循 PEP 8
- **JavaScript**：使用现代 ES6+ 语法
- **CSS**：使用 CSS 自定义属性保持一致性

---

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

---

## 🙏 致谢

- [FastAPI](https://fastapi.tiangolo.com/) - 现代 Python Web 框架
- [Hermes Agent](https://github.com/NousResearch/hermes-agent) - 本仪表盘管理的 AI Agent
- 灵感来自 [Vercel](https://vercel.com) 和 [Linear](https://linear.app) 的仪表盘设计

---

## 📧 联系方式

**GitHub**: [@yaoSHIling](https://github.com/yaoSHIling)

---

用 ❤️ 为 Hermes Agent 社区打造

---

# English Documentation

A beautiful web dashboard for managing Hermes Agent features. Built with Python FastAPI backend and vanilla HTML/CSS/JS frontend with a modern dark theme inspired by Vercel and Linear.

## ✨ Features

- **📊 Dashboard Overview** - Real-time status of gateway, models, cron jobs, and credentials
- **🤖 Models Management** - List available models, switch active model
- **📡 Usage & System** - Model availability test, latency check, usage statistics, system resource monitoring (CPU, memory, disk)
- **⏰ Cron Jobs** - Create, pause, resume, and remove scheduled tasks
- **🔐 Credentials** - Manage API keys for various providers (OpenAI, Anthropic, Google, etc.)
- **💬 Sessions** - View conversation history
- **⚡ Skills** - Browse and toggle agent skills
- **🌙 Dark Theme** - Professional dark UI similar to Vercel/Linear dashboards
- **📱 Responsive** - Works on desktop, tablet, and mobile
- **🐳 Docker Ready** - Dockerfile and docker-compose included

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Hermes Agent CLI installed and configured

### Option 1: Run Locally

```bash
git clone https://github.com/yaoSHIling/hermes-dashboard.git
cd hermes-dashboard
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Open http://localhost:8000 in your browser.

### Option 2: Docker

```bash
git clone https://github.com/yaoSHIling/hermes-dashboard.git
cd hermes-dashboard
docker-compose up -d
```

---

## 📁 Project Structure

```
hermes-dashboard/
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── index.html           # Main HTML file
│   ├── css/
│   │   └── styles.css       # Dark theme styles
│   └── js/
│       └── app.js           # Frontend JavaScript
├── Dockerfile               # Docker build file
├── docker-compose.yml       # Docker Compose configuration
└── README.md                # This file
```

---

## 🔌 API Documentation

Once the server is running, visit http://localhost:8000/docs for interactive API documentation.

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/status` | Get overall system status |
| `GET` | `/api/models` | List available models |
| `POST` | `/api/models/switch` | Switch active model |
| `GET` | `/api/gateway/status` | Get gateway status |
| `POST` | `/api/gateway/start` | Start the gateway |
| `POST` | `/api/gateway/stop` | Stop the gateway |
| `POST` | `/api/gateway/restart` | Restart the gateway |
| `GET` | `/api/cronjobs` | List cron jobs |
| `POST` | `/api/cronjobs` | Create a cron job |
| `POST` | `/api/cronjobs/{id}/pause` | Pause a cron job |
| `POST` | `/api/cronjobs/{id}/resume` | Resume a cron job |
| `DELETE` | `/api/cronjobs/{id}` | Remove a cron job |
| `GET` | `/api/credentials` | List credentials |
| `POST` | `/api/credentials` | Add a credential |
| `DELETE` | `/api/credentials/{provider}` | Remove a credential |
| `GET` | `/api/sessions` | List sessions |
| `GET` | `/api/sessions/{id}` | Get session details |
| `GET` | `/api/skills` | List available skills |
| `POST` | `/api/skills/{name}/toggle` | Toggle skill enabled/disabled |
| `GET` | `/api/usage` | Get model usage, availability, and system info |
| `GET` | `/api/usage/test` | Test model connection (returns latency) |
| `GET` | `/api/system` | Get server system information |

### Example: List Models

```bash
curl http://localhost:8000/api/models
```

Response:
```json
{
  "models": [
    {
      "name": "mimo-v2.5",
      "display_name": "MiMo v2.5",
      "is_active": true,
      "provider": "xiaomi"
    }
  ],
  "count": 1
}
```

---

## 🎨 Customization

### Changing the Theme

The dashboard uses CSS custom properties for easy theming. Edit `frontend/css/styles.css`:

```css
:root {
    --bg-primary: #0a0a0b;
    --bg-secondary: #111113;
    --accent-primary: #3b82f6;
    --text-primary: #fafafa;
    /* ... more variables */
}
```

### Adding New Pages

1. Add a new `<div class="page">` in `index.html`
2. Add a nav item in the sidebar
3. Create a new module in `app.js`
4. Add a case in `App.loadCurrentPage()`

---

## 🤝 Contributing

Contributions are welcome! Here's how to contribute:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Style

- **Python**: Follow PEP 8
- **JavaScript**: Use modern ES6+ features
- **CSS**: Use CSS custom properties for consistency

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [Hermes Agent](https://github.com/NousResearch/hermes-agent) - The AI agent this dashboard manages
- Inspired by dashboards from [Vercel](https://vercel.com) and [Linear](https://linear.app)

---

## 📧 Contact

**GitHub**: [@yaoSHIling](https://github.com/yaoSHIling)

---

Made with ❤️ for the Hermes Agent community
