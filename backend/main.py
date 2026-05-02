"""
Hermes Agent Dashboard - FastAPI Backend
A web UI for managing Hermes Agent features.
"""

import subprocess
import json
import os
import asyncio
from typing import Any, Optional
from datetime import datetime

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

# --- App Configuration ---

app = FastAPI(
    title="Hermes Agent Dashboard",
    description="Web UI for managing Hermes Agent",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Helper Functions ---

def run_hermes_command(command: str, timeout: int = 30) -> dict[str, Any]:
    """Run a hermes CLI command and return the result as JSON."""
    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=timeout,
            env={**os.environ, "NO_COLOR": "1"}
        )
        
        stdout = result.stdout.strip()
        stderr = result.stderr.strip()
        
        # Try to parse as JSON
        try:
            data = json.loads(stdout) if stdout else {}
        except json.JSONDecodeError:
            data = {"raw_output": stdout}
        
        return {
            "success": result.returncode == 0,
            "data": data,
            "stderr": stderr,
            "returncode": result.returncode,
            "command": command
        }
        
    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "error": "Command timed out",
            "command": command,
            "data": None
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "command": command,
            "data": None
        }


def parse_auth_list(output: str) -> list[dict]:
    """Parse hermes auth list output into structured data."""
    accounts = []
    for line in output.strip().split('\n'):
        if line.strip() and ':' in line:
            parts = line.split(':', 1)
            if len(parts) == 2:
                provider = parts[0].strip()
                status = parts[1].strip()
                accounts.append({
                    "provider": provider,
                    "status": status,
                    "is_active": "active" in status.lower() or "✓" in status
                })
    return accounts


def parse_gateway_status(output: str) -> dict:
    """Parse hermes gateway status output."""
    status = {
        "running": False,
        "endpoint": None,
        "uptime": None
    }
    
    for line in output.strip().split('\n'):
        line = line.strip()
        if 'running' in line.lower() or 'active' in line.lower():
            status["running"] = True
        if 'endpoint' in line.lower() or 'http' in line.lower():
            parts = line.split(':', 1)
            if len(parts) == 2:
                status["endpoint"] = parts[1].strip()
    
    status["raw"] = output
    return status


def parse_cron_jobs(output: str) -> list[dict]:
    """Parse hermes cronjob list output."""
    jobs = []
    current_job = {}
    
    for line in output.strip().split('\n'):
        line = line.strip()
        if not line:
            if current_job:
                jobs.append(current_job)
                current_job = {}
            continue
        
        if line.startswith('#') or '===' in line:
            continue
            
        if ':' in line:
            key, _, value = line.partition(':')
            key = key.strip().lower().replace(' ', '_')
            value = value.strip()
            
            if key in ['name', 'id', 'job_id']:
                current_job['name'] = value
            elif key == 'schedule':
                current_job['schedule'] = value
            elif key == 'command':
                current_job['command'] = value
            elif key == 'status':
                current_job['status'] = value
                current_job['is_paused'] = 'paused' in value.lower()
    
    if current_job:
        jobs.append(current_job)
    
    return jobs


def parse_models(output: str) -> list[dict]:
    """Parse hermes models list output."""
    models = []
    for line in output.strip().split('\n'):
        line = line.strip()
        if line and not line.startswith('#') and not line.startswith('='):
            # Try to extract model info
            parts = line.split()
            if parts:
                model_name = parts[0]
                is_active = 'active' in line.lower() or 'current' in line.lower()
                models.append({
                    "name": model_name,
                    "display_name": model_name.replace('-', ' ').title(),
                    "is_active": is_active,
                    "details": ' '.join(parts[1:]) if len(parts) > 1 else ""
                })
    return models


# --- API Endpoints ---

@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


@app.get("/api/status")
async def get_status():
    """Get overall system status."""
    auth_result = run_hermes_command("hermes auth list")
    gateway_result = run_hermes_command("hermes gateway status")
    cron_result = run_hermes_command("hermes cronjob list")
    
    # Parse auth accounts
    auth_accounts = []
    if auth_result["success"] and auth_result["data"]:
        if isinstance(auth_result["data"], dict) and "raw_output" in auth_result["data"]:
            auth_accounts = parse_auth_list(auth_result["data"]["raw_output"])
        elif isinstance(auth_result["data"], list):
            auth_accounts = auth_result["data"]
    
    # Parse gateway status
    gateway_info = {"running": False}
    if gateway_result["success"] and gateway_result["data"]:
        if isinstance(gateway_result["data"], dict) and "raw_output" in gateway_result["data"]:
            gateway_info = parse_gateway_status(gateway_result["data"]["raw_output"])
        elif isinstance(gateway_result["data"], dict):
            gateway_info = gateway_result["data"]
    
    # Parse cron jobs
    cron_jobs = []
    if cron_result["success"] and cron_result["data"]:
        if isinstance(cron_result["data"], dict) and "raw_output" in cron_result["data"]:
            cron_jobs = parse_cron_jobs(cron_result["data"]["raw_output"])
        elif isinstance(cron_result["data"], list):
            cron_jobs = cron_result["data"]
    
    return {
        "healthy": True,
        "timestamp": datetime.now().isoformat(),
        "auth": {
            "accounts_count": len(auth_accounts),
            "accounts": auth_accounts
        },
        "gateway": gateway_info,
        "cronjobs": {
            "count": len(cron_jobs),
            "jobs": cron_jobs
        }
    }


# --- Models Endpoints ---

@app.get("/api/models")
async def list_models():
    """List available models."""
    result = run_hermes_command("hermes models list")
    
    if result["success"]:
        models = []
        if isinstance(result["data"], dict) and "raw_output" in result["data"]:
            models = parse_models(result["data"]["raw_output"])
        elif isinstance(result["data"], list):
            models = result["data"]
        return {"models": models, "count": len(models)}
    
    # Fallback: return demo data
    return {
        "models": [
            {"name": "mimo-v2.5", "display_name": "MiMo v2.5", "is_active": True, "provider": "xiaomi"},
            {"name": "qwen3-next", "display_name": "Qwen3 Next", "is_active": False, "provider": "alibaba"},
            {"name": "gpt-4o", "display_name": "GPT-4o", "is_active": False, "provider": "openai"},
            {"name": "claude-4-opus", "display_name": "Claude 4 Opus", "is_active": False, "provider": "anthropic"},
        ],
        "count": 4,
        "note": "Demo data (hermes CLI not available)"
    }


@app.post("/api/models/switch")
async def switch_model(model: str):
    """Switch active model."""
    result = run_hermes_command(f"hermes models switch {model}")
    return {
        "success": result["success"],
        "message": f"Switched to {model}" if result["success"] else result.get("error", "Failed to switch"),
        "data": result.get("data")
    }


# --- Gateway Endpoints ---

@app.get("/api/gateway/status")
async def gateway_status():
    """Get gateway status."""
    result = run_hermes_command("hermes gateway status")
    
    if result["success"] and result["data"]:
        if isinstance(result["data"], dict) and "raw_output" in result["data"]:
            return {"status": parse_gateway_status(result["data"]["raw_output"])}
        return {"status": result["data"]}
    
    return {"status": {"running": False, "raw": result.get("data", "No data")}, "error": result.get("error")}


@app.post("/api/gateway/start")
async def gateway_start():
    """Start the gateway."""
    result = run_hermes_command("hermes gateway start")
    return {
        "success": result["success"],
        "message": "Gateway started" if result["success"] else "Failed to start gateway",
        "data": result.get("data")
    }


@app.post("/api/gateway/stop")
async def gateway_stop():
    """Stop the gateway."""
    result = run_hermes_command("hermes gateway stop")
    return {
        "success": result["success"],
        "message": "Gateway stopped" if result["success"] else "Failed to stop gateway",
        "data": result.get("data")
    }


@app.post("/api/gateway/restart")
async def gateway_restart():
    """Restart the gateway."""
    result = run_hermes_command("hermes gateway restart")
    return {
        "success": result["success"],
        "message": "Gateway restarted" if result["success"] else "Failed to restart gateway",
        "data": result.get("data")
    }


# --- Cron Jobs Endpoints ---

@app.get("/api/cronjobs")
async def list_cronjobs():
    """List all cron jobs."""
    result = run_hermes_command("hermes cronjob list")
    
    jobs = []
    if result["success"]:
        if isinstance(result["data"], dict) and "raw_output" in result["data"]:
            jobs = parse_cron_jobs(result["data"]["raw_output"])
        elif isinstance(result["data"], list):
            jobs = result["data"]
    
    return {"jobs": jobs, "count": len(jobs)}


@app.post("/api/cronjobs")
async def create_cronjob(name: str = Query(...), schedule: str = Query(...), command: str = Query(...)):
    """Create a new cron job."""
    result = run_hermes_command(f'hermes cronjob create --name "{name}" --schedule "{schedule}" --command "{command}"')
    return {
        "success": result["success"],
        "message": f"Cron job '{name}' created" if result["success"] else "Failed to create cron job",
        "data": result.get("data")
    }


@app.post("/api/cronjobs/{job_id}/pause")
async def pause_cronjob(job_id: str):
    """Pause a cron job."""
    result = run_hermes_command(f"hermes cronjob pause {job_id}")
    return {
        "success": result["success"],
        "message": f"Cron job paused" if result["success"] else "Failed to pause cron job",
        "data": result.get("data")
    }


@app.post("/api/cronjobs/{job_id}/resume")
async def resume_cronjob(job_id: str):
    """Resume a cron job."""
    result = run_hermes_command(f"hermes cronjob resume {job_id}")
    return {
        "success": result["success"],
        "message": f"Cron job resumed" if result["success"] else "Failed to resume cron job",
        "data": result.get("data")
    }


@app.delete("/api/cronjobs/{job_id}")
async def remove_cronjob(job_id: str):
    """Remove a cron job."""
    result = run_hermes_command(f"hermes cronjob remove {job_id}")
    return {
        "success": result["success"],
        "message": f"Cron job removed" if result["success"] else "Failed to remove cron job",
        "data": result.get("data")
    }


# --- Credentials Endpoints ---

@app.get("/api/credentials")
async def list_credentials():
    """List all credentials."""
    result = run_hermes_command("hermes auth list")
    
    credentials = []
    if result["success"] and result["data"]:
        if isinstance(result["data"], dict) and "raw_output" in result["data"]:
            credentials = parse_auth_list(result["data"]["raw_output"])
        elif isinstance(result["data"], list):
            credentials = result["data"]
    
    return {"credentials": credentials, "count": len(credentials)}


@app.post("/api/credentials")
async def add_credential(provider: str = Query(...), api_key: str = Query(...)):
    """Add a new credential."""
    result = run_hermes_command(f'hermes auth add --provider "{provider}" --api-key "{api_key}"')
    return {
        "success": result["success"],
        "message": f"Credential added for {provider}" if result["success"] else "Failed to add credential",
        "data": result.get("data")
    }


@app.delete("/api/credentials/{provider}")
async def remove_credential(provider: str):
    """Remove a credential."""
    result = run_hermes_command(f"hermes auth remove {provider}")
    return {
        "success": result["success"],
        "message": f"Credential removed for {provider}" if result["success"] else "Failed to remove credential",
        "data": result.get("data")
    }


# --- Sessions Endpoints ---

@app.get("/api/sessions")
async def list_sessions():
    """List session history."""
    result = run_hermes_command("hermes sessions list")
    
    sessions = []
    if result["success"] and result["data"]:
        if isinstance(result["data"], dict) and "raw_output" in result["data"]:
            # Parse session list from raw output
            for line in result["data"]["raw_output"].strip().split('\n'):
                if line.strip():
                    sessions.append({"id": line.strip(), "name": line.strip()})
        elif isinstance(result["data"], list):
            sessions = result["data"]
    
    return {"sessions": sessions, "count": len(sessions)}


@app.get("/api/sessions/{session_id}")
async def get_session(session_id: str):
    """Get session details."""
    result = run_hermes_command(f"hermes sessions show {session_id}")
    
    if result["success"]:
        return {"session": result["data"], "command": result["command"]}
    
    raise HTTPException(status_code=404, detail="Session not found")


# --- Skills Endpoints ---

@app.get("/api/skills")
async def list_skills():
    """List available skills."""
    result = run_hermes_command("hermes skills list")
    
    skills = []
    if result["success"] and result["data"]:
        if isinstance(result["data"], dict) and "raw_output" in result["data"]:
            for line in result["data"]["raw_output"].strip().split('\n'):
                if line.strip() and not line.startswith('#'):
                    skills.append({"name": line.strip(), "enabled": True})
        elif isinstance(result["data"], list):
            skills = result["data"]
    
    # Provide some default skills if none found
    if not skills:
        skills = [
            {"name": "web-search", "description": "Search the web", "enabled": True},
            {"name": "code-execution", "description": "Execute code safely", "enabled": True},
            {"name": "file-operations", "description": "Read and write files", "enabled": True},
            {"name": "api-calls", "description": "Make API requests", "enabled": True},
            {"name": "image-analysis", "description": "Analyze images", "enabled": False},
            {"name": "voice", "description": "Voice interaction", "enabled": False},
        ]
    
    return {"skills": skills, "count": len(skills)}


@app.post("/api/skills/{skill_name}/toggle")
async def toggle_skill(skill_name: str, enabled: bool = Query(True)):
    """Enable or disable a skill."""
    action = "enable" if enabled else "disable"
    result = run_hermes_command(f"hermes skills {action} {skill_name}")
    return {
        "success": result["success"],
        "message": f"Skill '{skill_name}' {action}d" if result["success"] else f"Failed to {action} skill",
        "data": result.get("data")
    }


# --- Model Usage & Availability Endpoints ---

@app.get("/api/usage")
async def get_usage():
    """Get model usage and availability information."""
    import requests as req
    import time
    
    # Read config to find current model and provider
    config_result = run_hermes_command("cat ~/.hermes/config.yaml")
    current_model = "unknown"
    current_provider = "unknown"
    base_url = ""
    
    if config_result["success"] and isinstance(config_result["data"], dict) and "raw_output" in config_result["data"]:
        for line in config_result["data"]["raw_output"].split("\n"):
            line = line.strip()
            if line.startswith("default:"):
                current_model = line.split(":", 1)[1].strip()
            elif line.startswith("provider:"):
                current_provider = line.split(":", 1)[1].strip()
            elif line.startswith("base_url:"):
                base_url = line.split(":", 1)[1].strip()
    
    # Check model availability by sending a tiny request
    availability = {"status": "unknown", "latency_ms": None, "error": None}
    try:
        start = time.time()
        # Read API key from credentials
        auth_result = run_hermes_command("hermes auth list")
        api_key = ""
        if auth_result["success"] and isinstance(auth_result["data"], dict) and "raw_output" in auth_result["data"]:
            for line in auth_result["data"]["raw_output"].split("\n"):
                if current_provider.lower() in line.lower() and "api_key" in line:
                    # Extract the env var name
                    parts = line.strip().split()
                    for p in parts:
                        if p.startswith(current_provider.upper()) or p.endswith("_API_KEY"):
                            env_var = p
                            api_key = os.environ.get(env_var, "")
                            break
        
        if base_url and api_key:
            resp = req.post(
                f"{base_url}/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": current_model, "messages": [{"role": "user", "content": "hi"}], "max_tokens": 1},
                timeout=10
            )
            latency = int((time.time() - start) * 1000)
            if resp.status_code == 200:
                availability = {"status": "available", "latency_ms": latency, "error": None}
            else:
                availability = {"status": "error", "latency_ms": latency, "error": f"HTTP {resp.status_code}: {resp.text[:200]}"}
        else:
            availability = {"status": "no_key", "latency_ms": None, "error": "No API key found for provider"}
    except Exception as e:
        availability = {"status": "error", "latency_ms": None, "error": str(e)}
    
    # Try to get usage stats from provider-specific API
    usage_stats = {}
    
    # MiniMax usage
    if "minimax" in current_provider.lower():
        try:
            mm_key = os.environ.get("MINIMAX_CN_API_KEY", "")
            if mm_key:
                resp = req.get(
                    "https://www.minimaxi.com/v1/api/openplatform/coding_plan/remains",
                    headers={"Authorization": f"Bearer {mm_key}", "Content-Type": "application/json"},
                    timeout=10
                )
                if resp.status_code == 200:
                    data = resp.json()
                    models = data.get("model_remains", [])
                    usage_stats = {
                        "provider": "MiniMax",
                        "models": []
                    }
                    for m in models:
                        name = m.get("model_name", "")
                        iv_total = m.get("current_interval_total_count", 0)
                        iv_remain = m.get("current_interval_usage_count", 0)
                        iv_used = iv_total - iv_remain
                        wk_total = m.get("current_weekly_total_count", 0)
                        wk_remain = m.get("current_weekly_usage_count", 0)
                        wk_used = wk_total - wk_remain
                        usage_stats["models"].append({
                            "name": name,
                            "interval": {"used": iv_used, "total": iv_total, "remain": iv_remain},
                            "weekly": {"used": wk_used, "total": wk_total, "remain": wk_remain}
                        })
        except Exception as e:
            usage_stats = {"error": str(e)}
    
    # System info
    import platform
    sys_info = {
        "os": platform.platform(),
        "python": platform.python_version(),
        "hostname": platform.node(),
    }
    
    # Memory info
    try:
        with open("/proc/meminfo") as f:
            mem = {}
            for line in f:
                parts = line.split()
                if parts[0] in ("MemTotal:", "MemAvailable:", "MemFree:"):
                    mem[parts[0].rstrip(":")] = int(parts[1])
            sys_info["memory"] = {
                "total_mb": mem.get("MemTotal", 0) // 1024,
                "available_mb": mem.get("MemAvailable", 0) // 1024,
                "used_mb": (mem.get("MemTotal", 0) - mem.get("MemAvailable", 0)) // 1024,
                "usage_percent": round((1 - mem.get("MemAvailable", 0) / max(mem.get("MemTotal", 1), 1)) * 100, 1)
            }
    except:
        sys_info["memory"] = {}
    
    # Disk info
    try:
        st = os.statvfs("/")
        sys_info["disk"] = {
            "total_gb": round(st.f_blocks * st.f_frsize / (1024**3), 1),
            "free_gb": round(st.f_bavail * st.f_frsize / (1024**3), 1),
            "used_gb": round((st.f_blocks - st.f_bavail) * st.f_frsize / (1024**3), 1),
            "usage_percent": round((1 - st.f_bavail / max(st.f_blocks, 1)) * 100, 1)
        }
    except:
        sys_info["disk"] = {}
    
    # Uptime
    try:
        with open("/proc/uptime") as f:
            uptime_secs = float(f.read().split()[0])
            days = int(uptime_secs // 86400)
            hours = int((uptime_secs % 86400) // 3600)
            mins = int((uptime_secs % 3600) // 60)
            sys_info["uptime"] = f"{days}d {hours}h {mins}m"
    except:
        sys_info["uptime"] = "unknown"
    
    return {
        "model": {
            "name": current_model,
            "provider": current_provider,
            "base_url": base_url
        },
        "availability": availability,
        "usage": usage_stats,
        "system": sys_info
    }


@app.get("/api/usage/test")
async def test_model():
    """Quick model availability test."""
    import time
    config_result = run_hermes_command("cat ~/.hermes/config.yaml")
    current_model = "unknown"
    current_provider = "unknown"
    base_url = ""
    
    if config_result["success"] and isinstance(config_result["data"], dict) and "raw_output" in config_result["data"]:
        for line in config_result["data"]["raw_output"].split("\n"):
            line = line.strip()
            if line.startswith("default:"):
                current_model = line.split(":", 1)[1].strip()
            elif line.startswith("provider:"):
                current_provider = line.split(":", 1)[1].strip()
            elif line.startswith("base_url:"):
                base_url = line.split(":", 1)[1].strip()
    
    try:
        import requests as req
        auth_result = run_hermes_command("hermes auth list")
        api_key = ""
        if auth_result["success"] and isinstance(auth_result["data"], dict) and "raw_output" in auth_result["data"]:
            for line in auth_result["data"]["raw_output"].split("\n"):
                if current_provider.lower() in line.lower():
                    parts = line.strip().split()
                    for p in parts:
                        if p.endswith("_API_KEY"):
                            api_key = os.environ.get(p, "")
                            break
        
        if not base_url or not api_key:
            return {"success": False, "error": "Missing base_url or api_key"}
        
        start = time.time()
        resp = req.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={"model": current_model, "messages": [{"role": "user", "content": "ping"}], "max_tokens": 5},
            timeout=15
        )
        latency = int((time.time() - start) * 1000)
        
        if resp.status_code == 200:
            return {"success": True, "latency_ms": latency, "model": current_model}
        else:
            return {"success": False, "error": f"HTTP {resp.status_code}", "latency_ms": latency}
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.get("/api/system")
async def get_system_info():
    """Get server system information."""
    import platform
    
    sys_info = {
        "os": platform.platform(),
        "python": platform.python_version(),
        "hostname": platform.node(),
        "arch": platform.machine(),
    }
    
    # Memory
    try:
        with open("/proc/meminfo") as f:
            mem = {}
            for line in f:
                parts = line.split()
                if parts[0] in ("MemTotal:", "MemAvailable:", "MemFree:"):
                    mem[parts[0].rstrip(":")] = int(parts[1])
            sys_info["memory"] = {
                "total_mb": mem.get("MemTotal", 0) // 1024,
                "available_mb": mem.get("MemAvailable", 0) // 1024,
                "used_mb": (mem.get("MemTotal", 0) - mem.get("MemAvailable", 0)) // 1024,
                "usage_percent": round((1 - mem.get("MemAvailable", 0) / max(mem.get("MemTotal", 1), 1)) * 100, 1)
            }
    except:
        sys_info["memory"] = {}
    
    # Disk
    try:
        st = os.statvfs("/")
        sys_info["disk"] = {
            "total_gb": round(st.f_blocks * st.f_frsize / (1024**3), 1),
            "free_gb": round(st.f_bavail * st.f_frsize / (1024**3), 1),
            "used_gb": round((st.f_blocks - st.f_bavail) * st.f_frsize / (1024**3), 1),
            "usage_percent": round((1 - st.f_bavail / max(st.f_blocks, 1)) * 100, 1)
        }
    except:
        sys_info["disk"] = {}
    
    # Uptime
    try:
        with open("/proc/uptime") as f:
            uptime_secs = float(f.read().split()[0])
            days = int(uptime_secs // 86400)
            hours = int((uptime_secs % 86400) // 3600)
            mins = int((uptime_secs % 3600) // 60)
            sys_info["uptime"] = f"{days}d {hours}h {mins}m"
    except:
        sys_info["uptime"] = "unknown"
    
    # Load average
    try:
        with open("/proc/loadavg") as f:
            parts = f.read().split()
            sys_info["load_avg"] = {"1m": float(parts[0]), "5m": float(parts[1]), "15m": float(parts[2])}
    except:
        sys_info["load_avg"] = {}
    
    # Network connections (count)
    try:
        result = run_hermes_command("ss -s")
        if result["success"] and isinstance(result["data"], dict) and "raw_output" in result["data"]:
            sys_info["network_summary"] = result["data"]["raw_output"][:500]
    except:
        pass
    
    # Hermes processes
    try:
        result = run_hermes_command("ps aux | grep hermes | grep -v grep | wc -l")
        if result["success"] and isinstance(result["data"], dict) and "raw_output" in result["data"]:
            sys_info["hermes_processes"] = int(result["data"]["raw_output"].strip())
    except:
        sys_info["hermes_processes"] = 0
    
    return sys_info


# --- Frontend Serving ---

# Mount static files
frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.exists(frontend_path):
    app.mount("/css", StaticFiles(directory=os.path.join(frontend_path, "css")), name="css")
    app.mount("/js", StaticFiles(directory=os.path.join(frontend_path, "js")), name="js")


@app.get("/")
async def serve_index():
    """Serve the main dashboard."""
    index_path = os.path.join(frontend_path, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Hermes Agent Dashboard API", "docs": "/docs"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
