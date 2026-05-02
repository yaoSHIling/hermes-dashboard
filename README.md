# Hermes Agent Dashboard

A beautiful web dashboard for managing Hermes Agent features. Built with Python FastAPI backend and vanilla HTML/CSS/JS frontend with a modern dark theme inspired by Vercel and Linear.

![Dashboard](https://img.shields.io/badge/Dashboard-Modern%20Dark%20Theme-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688) ![Python](https://img.shields.io/badge/Python-3.11+-3776AB)

---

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

## 📸 Screenshots

> Add screenshots here after deployment

| Dashboard | Models | Cron Jobs |
|-----------|--------|-----------|
| ![Dashboard](docs/screenshot-dashboard.png) | ![Models](docs/screenshot-models.png) | ![Cron Jobs](docs/screenshot-cronjobs.png) |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Hermes Agent CLI installed and configured

### Option 1: Run Locally

```bash
# Clone the repository
git clone https://github.com/yaoSHIling/hermes-dashboard.git
cd hermes-dashboard

# Install dependencies
pip install -r backend/requirements.txt

# Run the server
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Open http://localhost:8000 in your browser.

### Option 2: Docker

```bash
# Clone the repository
git clone https://github.com/yaoSHIling/hermes-dashboard.git
cd hermes-dashboard

# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t hermes-dashboard .
docker run -p 8000:8000 hermes-dashboard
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
    --bg-primary: #0a0a0b;      /* Main background */
    --bg-secondary: #111113;    /* Card background */
    --accent-primary: #3b82f6;  /* Primary accent color */
    --text-primary: #fafafa;    /* Main text color */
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

### Development Setup

```bash
# Clone your fork
git clone https://github.com/yourusername/hermes-dashboard.git
cd hermes-dashboard

# Install dependencies
pip install -r backend/requirements.txt

# Run in development mode with auto-reload
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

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
