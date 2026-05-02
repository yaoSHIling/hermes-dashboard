/**
 * Hermes Agent Dashboard - Frontend Application
 */

const API_BASE = '';

// =====================================================
// API Client
// =====================================================

const API = {
    async get(endpoint) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`API GET ${endpoint} failed:`, error);
            throw error;
        }
    },

    async post(endpoint, params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = queryString ? `${API_BASE}${endpoint}?${queryString}` : `${API_BASE}${endpoint}`;
            const response = await fetch(url, { method: 'POST' });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`API POST ${endpoint} failed:`, error);
            throw error;
        }
    },

    async delete(endpoint) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, { method: 'DELETE' });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`API DELETE ${endpoint} failed:`, error);
            throw error;
        }
    }
};

// =====================================================
// Toast Notifications
// =====================================================

const Toast = {
    show(message, type = 'info', duration = 4000) {
        const container = document.getElementById('toastContainer');
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    success(message) { this.show(message, 'success'); },
    error(message) { this.show(message, 'error'); },
    warning(message) { this.show(message, 'warning'); },
    info(message) { this.show(message, 'info'); }
};

// =====================================================
// Modal
// =====================================================

const Modal = {
    open(title, bodyHtml, footerHtml = '') {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = bodyHtml;
        document.getElementById('modalFooter').innerHTML = footerHtml;
        document.getElementById('modalOverlay').classList.add('active');
    },

    close() {
        document.getElementById('modalOverlay').classList.remove('active');
    }
};

// =====================================================
// App Controller
// =====================================================

const App = {
    currentPage: 'dashboard',
    data: {},

    init() {
        this.setupNavigation();
        this.setupSidebarToggle();
        this.setupRefreshButton();
        this.loadDashboard();
    },

    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                this.navigate(page);
            });
        });
    },

    setupSidebarToggle() {
        const toggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        
        toggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    },

    setupRefreshButton() {
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.loadCurrentPage();
            Toast.info('Refreshing data...');
        });
    },

    navigate(page) {
        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });

        // Update pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(`page-${page}`).classList.add('active');

        // Update title
        const titles = {
            dashboard: 'Dashboard',
            models: 'Models',
            cronjobs: 'Cron Jobs',
            credentials: 'Credentials',
            sessions: 'Sessions',
            skills: 'Skills',
            usage: 'Usage & System'
        };
        document.getElementById('pageTitle').textContent = titles[page] || page;

        this.currentPage = page;
        this.loadCurrentPage();
    },

    async loadCurrentPage() {
        switch (this.currentPage) {
            case 'dashboard':
                await this.loadDashboard();
                break;
            case 'models':
                await Models.load();
                break;
            case 'cronjobs':
                await CronJobs.load();
                break;
            case 'credentials':
                await Credentials.load();
                break;
            case 'sessions':
                await Sessions.load();
                break;
            case 'skills':
                await Skills.load();
                break;
            case 'usage':
                await Usage.load();
                break;
        }
    },

    async loadDashboard() {
        try {
            // Load status
            const status = await API.get('/api/status');
            this.data.status = status;

            // Update stats
            document.getElementById('statModels').textContent = status.auth?.accounts_count || 0;
            document.getElementById('statCronJobs').textContent = status.cronjobs?.count || 0;
            document.getElementById('statCredentials').textContent = status.auth?.accounts_count || 0;
            document.getElementById('statSkills').textContent = '6'; // Default

            // Update gateway status
            const gatewayRunning = status.gateway?.running;
            const badge = document.getElementById('gatewayBadge');
            badge.textContent = gatewayRunning ? 'Running' : 'Stopped';
            badge.className = `badge ${gatewayRunning ? 'badge-success' : 'badge-error'}`;

            const statusDot = document.querySelector('.status-dot');
            statusDot.className = `status-dot ${gatewayRunning ? 'online' : 'offline'}`;
            document.querySelector('.status-text').textContent = gatewayRunning ? 'Gateway Online' : 'Gateway Offline';

            // Gateway details
            const details = document.getElementById('gatewayDetails');
            if (gatewayRunning) {
                details.innerHTML = `
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="color: var(--success);">●</span>
                            <span>Gateway is running</span>
                        </div>
                        ${status.gateway.endpoint ? `
                            <div style="display: flex; align-items: center; gap: 8px; color: var(--text-tertiary);">
                                <span>Endpoint:</span>
                                <code style="background: var(--bg-tertiary); padding: 2px 6px; border-radius: 4px; font-size: 12px;">${status.gateway.endpoint}</code>
                            </div>
                        ` : ''}
                    </div>
                `;
            } else {
                details.innerHTML = `
                    <div style="display: flex; flex-direction: column; gap: 12px;">
                        <p style="color: var(--text-tertiary);">Gateway is not running.</p>
                        <button class="btn btn-primary" onclick="App.startGateway()">
                            Start Gateway
                        </button>
                    </div>
                `;
            }

            // Update activity
            this.updateActivity(status);

        } catch (error) {
            console.error('Failed to load dashboard:', error);
            Toast.error('Failed to load dashboard data');
        }
    },

    updateActivity(status) {
        const activityList = document.getElementById('activityList');
        const activities = [];

        if (status.auth?.accounts_count > 0) {
            activities.push({
                text: `${status.auth.accounts_count} credential(s) configured`,
                time: 'Active'
            });
        }

        if (status.cronjobs?.count > 0) {
            activities.push({
                text: `${status.cronjobs.count} cron job(s) scheduled`,
                time: 'Active'
            });
        }

        activities.push({
            text: 'Dashboard loaded successfully',
            time: 'Just now'
        });

        activityList.innerHTML = activities.map(a => `
            <div class="activity-item">
                <span class="activity-dot"></span>
                <span class="activity-text">${a.text}</span>
                <span class="activity-time">${a.time}</span>
            </div>
        `).join('');
    },

    async startGateway() {
        try {
            await API.post('/api/gateway/start');
            Toast.success('Gateway started successfully');
            this.loadDashboard();
        } catch (error) {
            Toast.error('Failed to start gateway');
        }
    },

    closeModal() {
        Modal.close();
    }
};

// =====================================================
// Models Module
// =====================================================

const Models = {
    async load() {
        try {
            const data = await API.get('/api/models');
            this.render(data.models);
        } catch (error) {
            Toast.error('Failed to load models');
        }
    },

    async refresh() {
        await this.load();
        Toast.info('Models refreshed');
    },

    render(models) {
        const tbody = document.getElementById('modelsTableBody');
        
        if (!models || models.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No models found</td></tr>';
            return;
        }

        tbody.innerHTML = models.map(model => `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div style="width: 32px; height: 32px; border-radius: 8px; background: var(--accent-soft); display: flex; align-items: center; justify-content: center;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2">
                                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                            </svg>
                        </div>
                        <div>
                            <div style="font-weight: 500;">${model.name || 'Unknown'}</div>
                            ${model.display_name && model.display_name !== model.name ? 
                                `<div style="font-size: 12px; color: var(--text-tertiary);">${model.display_name}</div>` : ''}
                        </div>
                    </div>
                </td>
                <td style="color: var(--text-secondary);">${model.provider || 'N/A'}</td>
                <td>
                    ${model.is_active ? 
                        '<span class="badge badge-success">Active</span>' : 
                        '<span class="badge badge-info">Available</span>'}
                </td>
                <td>
                    ${model.is_active ? 
                        '<button class="btn btn-sm btn-success" disabled>Current</button>' :
                        `<button class="btn btn-sm btn-primary" onclick="Models.switchModel('${model.name}')">Switch</button>`}
                </td>
            </tr>
        `).join('');
    },

    async switchModel(name) {
        try {
            await API.post('/api/models/switch', { model: name });
            Toast.success(`Switched to ${name}`);
            this.load();
        } catch (error) {
            Toast.error(`Failed to switch to ${name}`);
        }
    }
};

// =====================================================
// Cron Jobs Module
// =====================================================

const CronJobs = {
    async load() {
        try {
            const data = await API.get('/api/cronjobs');
            this.render(data.jobs);
        } catch (error) {
            Toast.error('Failed to load cron jobs');
        }
    },

    async refresh() {
        await this.load();
        Toast.info('Cron jobs refreshed');
    },

    render(jobs) {
        const tbody = document.getElementById('cronjobsTableBody');
        
        if (!jobs || jobs.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-muted">
                        <div style="padding: 20px;">
                            <p style="margin-bottom: 12px;">No cron jobs found</p>
                            <button class="btn btn-primary" onclick="CronJobs.showCreateModal()">Create your first cron job</button>
                        </div>
                    </td>
                </tr>`;
            return;
        }

        tbody.innerHTML = jobs.map(job => `
            <tr>
                <td>
                    <div style="font-weight: 500;">${job.name || 'Unnamed Job'}</div>
                </td>
                <td>
                    <code style="background: var(--bg-tertiary); padding: 2px 6px; border-radius: 4px; font-size: 12px;">${job.schedule || 'N/A'}</code>
                </td>
                <td style="color: var(--text-secondary); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${job.command || 'N/A'}
                </td>
                <td>
                    ${job.is_paused ? 
                        '<span class="badge badge-warning">Paused</span>' : 
                        '<span class="badge badge-success">Active</span>'}
                </td>
                <td>
                    <div style="display: flex; gap: 4px;">
                        ${job.is_paused ?
                            `<button class="btn btn-sm btn-success" onclick="CronJobs.resume('${job.name}')">Resume</button>` :
                            `<button class="btn btn-sm btn-warning" onclick="CronJobs.pause('${job.name}')">Pause</button>`}
                        <button class="btn btn-sm btn-danger" onclick="CronJobs.remove('${job.name}')">Remove</button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    showCreateModal() {
        Modal.open('Create Cron Job', `
            <div class="form-group">
                <label class="form-label">Job Name</label>
                <input type="text" class="form-input" id="cronJobName" placeholder="e.g., daily-backup">
            </div>
            <div class="form-group">
                <label class="form-label">Schedule (Cron Expression)</label>
                <input type="text" class="form-input" id="cronJobSchedule" placeholder="e.g., 0 0 * * *">
            </div>
            <div class="form-group">
                <label class="form-label">Command</label>
                <input type="text" class="form-input" id="cronJobCommand" placeholder="e.g., hermes backup run">
            </div>
        `, `
            <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="CronJobs.create()">Create Job</button>
        `);
    },

    async create() {
        const name = document.getElementById('cronJobName').value;
        const schedule = document.getElementById('cronJobSchedule').value;
        const command = document.getElementById('cronJobCommand').value;

        if (!name || !schedule || !command) {
            Toast.warning('Please fill in all fields');
            return;
        }

        try {
            await API.post('/api/cronjobs', { name, schedule, command });
            Toast.success('Cron job created');
            App.closeModal();
            this.load();
        } catch (error) {
            Toast.error('Failed to create cron job');
        }
    },

    async pause(name) {
        try {
            await API.post(`/api/cronjobs/${name}/pause`);
            Toast.success('Cron job paused');
            this.load();
        } catch (error) {
            Toast.error('Failed to pause cron job');
        }
    },

    async resume(name) {
        try {
            await API.post(`/api/cronjobs/${name}/resume`);
            Toast.success('Cron job resumed');
            this.load();
        } catch (error) {
            Toast.error('Failed to resume cron job');
        }
    },

    async remove(name) {
        if (!confirm(`Are you sure you want to remove "${name}"?`)) return;
        
        try {
            await API.delete(`/api/cronjobs/${name}`);
            Toast.success('Cron job removed');
            this.load();
        } catch (error) {
            Toast.error('Failed to remove cron job');
        }
    }
};

// =====================================================
// Credentials Module
// =====================================================

const Credentials = {
    async load() {
        try {
            const data = await API.get('/api/credentials');
            this.render(data.credentials);
        } catch (error) {
            Toast.error('Failed to load credentials');
        }
    },

    async refresh() {
        await this.load();
        Toast.info('Credentials refreshed');
    },

    render(credentials) {
        const tbody = document.getElementById('credentialsTableBody');
        
        if (!credentials || credentials.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="3" class="text-center text-muted">
                        <div style="padding: 20px;">
                            <p style="margin-bottom: 12px;">No credentials found</p>
                            <button class="btn btn-primary" onclick="Credentials.showAddModal()">Add your first credential</button>
                        </div>
                    </td>
                </tr>`;
            return;
        }

        tbody.innerHTML = credentials.map(cred => `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 36px; height: 36px; border-radius: 8px; background: var(--bg-tertiary); display: flex; align-items: center; justify-content: center; font-size: 18px;">
                            ${this.getProviderIcon(cred.provider)}
                        </div>
                        <div>
                            <div style="font-weight: 500; text-transform: capitalize;">${cred.provider || 'Unknown'}</div>
                        </div>
                    </div>
                </td>
                <td>
                    ${cred.is_active ? 
                        '<span class="badge badge-success">Configured</span>' : 
                        '<span class="badge badge-error">Not Configured</span>'}
                </td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="Credentials.remove('${cred.provider}')">Remove</button>
                </td>
            </tr>
        `).join('');
    },

    getProviderIcon(provider) {
        const icons = {
            openai: '🤖',
            anthropic: '🧠',
            google: '🔍',
            github: '🐙',
            xai: '✖️',
            deepseek: '🌊',
            mistral: '💨',
            groq: '⚡',
            together: '🤝',
            openrouter: '🔀'
        };
        return icons[provider?.toLowerCase()] || '🔑';
    },

    showAddModal() {
        Modal.open('Add Credential', `
            <div class="form-group">
                <label class="form-label">Provider</label>
                <select class="form-input" id="credProvider">
                    <option value="">Select a provider...</option>
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google</option>
                    <option value="github">GitHub</option>
                    <option value="xai">xAI</option>
                    <option value="deepseek">DeepSeek</option>
                    <option value="mistral">Mistral</option>
                    <option value="groq">Groq</option>
                    <option value="together">Together</option>
                    <option value="openrouter">OpenRouter</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">API Key</label>
                <input type="password" class="form-input" id="credApiKey" placeholder="Enter your API key">
            </div>
        `, `
            <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Credentials.add()">Add Credential</button>
        `);
    },

    async add() {
        const provider = document.getElementById('credProvider').value;
        const apiKey = document.getElementById('credApiKey').value;

        if (!provider || !apiKey) {
            Toast.warning('Please fill in all fields');
            return;
        }

        try {
            await API.post('/api/credentials', { provider, api_key: apiKey });
            Toast.success(`Credential added for ${provider}`);
            App.closeModal();
            this.load();
        } catch (error) {
            Toast.error('Failed to add credential');
        }
    },

    async remove(provider) {
        if (!confirm(`Are you sure you want to remove the credential for "${provider}"?`)) return;
        
        try {
            await API.delete(`/api/credentials/${provider}`);
            Toast.success('Credential removed');
            this.load();
        } catch (error) {
            Toast.error('Failed to remove credential');
        }
    }
};

// =====================================================
// Sessions Module
// =====================================================

const Sessions = {
    async load() {
        try {
            const data = await API.get('/api/sessions');
            this.render(data.sessions);
        } catch (error) {
            Toast.error('Failed to load sessions');
        }
    },

    async refresh() {
        await this.load();
        Toast.info('Sessions refreshed');
    },

    render(sessions) {
        const list = document.getElementById('sessionsList');
        
        if (!sessions || sessions.length === 0) {
            list.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: var(--text-muted);">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 16px; opacity: 0.5;">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <p>No sessions found</p>
                    <p style="font-size: 12px; margin-top: 8px;">Start a conversation with Hermes to see sessions here</p>
                </div>`;
            return;
        }

        list.innerHTML = sessions.map(session => `
            <div class="session-item" onclick="Sessions.view('${session.id || session.name}')">
                <div class="session-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                </div>
                <div class="session-info">
                    <div class="session-name">${session.name || session.id || 'Unnamed Session'}</div>
                    <div class="session-meta">Session ID: ${session.id || 'N/A'}</div>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--text-muted);">
                    <path d="M9 18l6-6-6-6"/>
                </svg>
            </div>
        `).join('');
    },

    async view(sessionId) {
        try {
            const data = await API.get(`/api/sessions/${sessionId}`);
            Modal.open('Session Details', `
                <div style="font-family: var(--font-mono); font-size: 12px; white-space: pre-wrap; background: var(--bg-tertiary); padding: 16px; border-radius: 8px; max-height: 400px; overflow-y: auto;">
                    ${JSON.stringify(data, null, 2)}
                </div>
            `, `
                <button class="btn btn-secondary" onclick="App.closeModal()">Close</button>
            `);
        } catch (error) {
            Toast.error('Failed to load session details');
        }
    }
};

// =====================================================
// Skills Module
// =====================================================

const Skills = {
    skills: [
        { name: 'web-search', description: 'Search the web for information using search engines', enabled: true },
        { name: 'code-execution', description: 'Execute code safely in a sandboxed environment', enabled: true },
        { name: 'file-operations', description: 'Read, write, and manage files and directories', enabled: true },
        { name: 'api-calls', description: 'Make HTTP requests to external APIs', enabled: true },
        { name: 'image-analysis', description: 'Analyze and understand images using vision models', enabled: false },
        { name: 'voice', description: 'Voice interaction and speech synthesis', enabled: false },
        { name: 'browser', description: 'Control a web browser for automation tasks', enabled: false },
        { name: 'database', description: 'Query and manage databases', enabled: false },
    ],

    async load() {
        try {
            const data = await API.get('/api/skills');
            if (data.skills && data.skills.length > 0) {
                this.skills = data.skills;
            }
        } catch (error) {
            // Use default skills
        }
        this.render();
    },

    async refresh() {
        await this.load();
        Toast.info('Skills refreshed');
    },

    render() {
        const grid = document.getElementById('skillsGrid');
        
        grid.innerHTML = this.skills.map(skill => `
            <div class="skill-card ${skill.enabled ? 'active' : ''}">
                <div class="skill-header">
                    <span class="skill-name">${skill.name}</span>
                    <label class="toggle">
                        <input type="checkbox" ${skill.enabled ? 'checked' : ''} onchange="Skills.toggle('${skill.name}', this.checked)">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                <p class="skill-description">${skill.description || 'No description available'}</p>
                <div class="skill-status">
                    <span style="color: ${skill.enabled ? 'var(--success)' : 'var(--text-muted)'};">●</span>
                    ${skill.enabled ? 'Enabled' : 'Disabled'}
                </div>
            </div>
        `).join('');
    },

    async toggle(name, enabled) {
        try {
            await API.post(`/api/skills/${name}/toggle`, { enabled });
            
            // Update local state
            const skill = this.skills.find(s => s.name === name);
            if (skill) {
                skill.enabled = enabled;
            }
            
            this.render();
            Toast.success(`Skill "${name}" ${enabled ? 'enabled' : 'disabled'}`);
        } catch (error) {
            Toast.error(`Failed to toggle skill "${name}"`);
            // Revert toggle
            const skill = this.skills.find(s => s.name === name);
            if (skill) {
                skill.enabled = !enabled;
            }
            this.render();
        }
    }
};

// =====================================================
// Usage & System Module
// =====================================================

const Usage = {
    async load() {
        try {
            const data = await API.get('/api/usage');
            this.renderModelInfo(data.model);
            this.renderAvailability(data.availability);
            this.renderUsageStats(data.usage);
            this.renderSystemInfo(data.system);
            this.renderResourceInfo(data.system);
        } catch (error) {
            Toast.error('Failed to load usage data');
        }
    },

    renderModelInfo(model) {
        const el = document.getElementById('modelInfo');
        el.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 12px;">
                <div class="info-row">
                    <span class="info-label">Model</span>
                    <span class="info-value" style="font-weight: 600; font-size: 16px;">${model.name}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Provider</span>
                    <span class="info-value">${model.provider}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Base URL</span>
                    <span class="info-value" style="font-family: var(--font-mono); font-size: 12px; word-break: break-all;">${model.base_url}</span>
                </div>
            </div>
        `;
    },

    renderAvailability(avail) {
        const el = document.getElementById('availabilityInfo');
        const statusColors = {
            available: 'var(--success)',
            error: 'var(--error)',
            no_key: 'var(--warning)',
            unknown: 'var(--text-muted)'
        };
        const statusLabels = {
            available: '✅ Available',
            error: '❌ Error',
            no_key: '⚠️ No API Key',
            unknown: '❓ Unknown'
        };
        el.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 12px;">
                <div class="info-row">
                    <span class="info-label">Status</span>
                    <span class="info-value" style="color: ${statusColors[avail.status] || 'var(--text-muted)'}; font-weight: 600;">
                        ${statusLabels[avail.status] || avail.status}
                    </span>
                </div>
                ${avail.latency_ms !== null ? `
                <div class="info-row">
                    <span class="info-label">Latency</span>
                    <span class="info-value">${avail.latency_ms}ms</span>
                </div>
                ` : ''}
                ${avail.error ? `
                <div class="info-row">
                    <span class="info-label">Error</span>
                    <span class="info-value" style="color: var(--error); font-size: 12px; word-break: break-all;">${avail.error}</span>
                </div>
                ` : ''}
            </div>
        `;
    },

    renderUsageStats(usage) {
        const el = document.getElementById('usageStats');
        if (!usage || usage.error || !usage.models || usage.models.length === 0) {
            el.innerHTML = `<p class="text-muted">${usage?.error || 'No usage data available for this provider'}</p>`;
            return;
        }

        let html = `<div class="usage-grid">`;
        for (const m of usage.models) {
            const ivPct = m.interval.total > 0 ? Math.round(m.interval.used / m.interval.total * 100) : 0;
            const wkPct = m.weekly.total > 0 ? Math.round(m.weekly.used / m.weekly.total * 100) : 0;
            html += `
                <div class="usage-card">
                    <div class="usage-card-header">
                        <span class="usage-model-name">${m.name}</span>
                    </div>
                    <div class="usage-bars">
                        <div class="usage-bar-group">
                            <div class="usage-bar-label">
                                <span>This Period</span>
                                <span>${m.interval.used} / ${m.interval.total}</span>
                            </div>
                            <div class="usage-bar">
                                <div class="usage-bar-fill ${ivPct > 80 ? 'danger' : ivPct > 50 ? 'warning' : ''}" style="width: ${ivPct}%"></div>
                            </div>
                        </div>
                        <div class="usage-bar-group">
                            <div class="usage-bar-label">
                                <span>This Week</span>
                                <span>${m.weekly.used} / ${m.weekly.total}</span>
                            </div>
                            <div class="usage-bar">
                                <div class="usage-bar-fill ${wkPct > 80 ? 'danger' : wkPct > 50 ? 'warning' : ''}" style="width: ${wkPct}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        html += `</div>`;
        el.innerHTML = html;
    },

    renderSystemInfo(sys) {
        const el = document.getElementById('systemInfo');
        if (!sys) { el.innerHTML = '<p class="text-muted">No system info</p>'; return; }
        el.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 10px;">
                <div class="info-row"><span class="info-label">Hostname</span><span class="info-value">${sys.hostname || 'N/A'}</span></div>
                <div class="info-row"><span class="info-label">OS</span><span class="info-value" style="font-size: 12px;">${sys.os || 'N/A'}</span></div>
                <div class="info-row"><span class="info-label">Architecture</span><span class="info-value">${sys.arch || 'N/A'}</span></div>
                <div class="info-row"><span class="info-label">Python</span><span class="info-value">${sys.python || 'N/A'}</span></div>
                <div class="info-row"><span class="info-label">Uptime</span><span class="info-value">${sys.uptime || 'N/A'}</span></div>
                ${sys.load_avg ? `<div class="info-row"><span class="info-label">Load Avg</span><span class="info-value">${sys.load_avg['1m']} / ${sys.load_avg['5m']} / ${sys.load_avg['15m']}</span></div>` : ''}
                ${sys.hermes_processes !== undefined ? `<div class="info-row"><span class="info-label">Hermes Processes</span><span class="info-value">${sys.hermes_processes}</span></div>` : ''}
            </div>
        `;
    },

    renderResourceInfo(sys) {
        const el = document.getElementById('resourceInfo');
        if (!sys) { el.innerHTML = '<p class="text-muted">No resource info</p>'; return; }
        
        const mem = sys.memory || {};
        const disk = sys.disk || {};
        
        el.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 20px;">
                <div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                        <span style="font-weight: 500;">Memory</span>
                        <span style="color: var(--text-secondary);">${mem.used_mb || 0}MB / ${mem.total_mb || 0}MB</span>
                    </div>
                    <div class="usage-bar" style="height: 8px;">
                        <div class="usage-bar-fill ${(mem.usage_percent || 0) > 80 ? 'danger' : (mem.usage_percent || 0) > 50 ? 'warning' : ''}" style="width: ${mem.usage_percent || 0}%"></div>
                    </div>
                    <div style="text-align: right; font-size: 12px; color: var(--text-tertiary); margin-top: 4px;">${mem.usage_percent || 0}% used</div>
                </div>
                <div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                        <span style="font-weight: 500;">Disk</span>
                        <span style="color: var(--text-secondary);">${disk.used_gb || 0}GB / ${disk.total_gb || 0}GB</span>
                    </div>
                    <div class="usage-bar" style="height: 8px;">
                        <div class="usage-bar-fill ${(disk.usage_percent || 0) > 80 ? 'danger' : (disk.usage_percent || 0) > 50 ? 'warning' : ''}" style="width: ${disk.usage_percent || 0}%"></div>
                    </div>
                    <div style="text-align: right; font-size: 12px; color: var(--text-tertiary); margin-top: 4px;">${disk.usage_percent || 0}% used</div>
                </div>
            </div>
        `;
    },

    async testModel() {
        Toast.info('Testing model connection...');
        try {
            const result = await API.get('/api/usage/test');
            if (result.success) {
                Toast.success(`Model is available! Latency: ${result.latency_ms}ms`);
            } else {
                Toast.error(`Model test failed: ${result.error}`);
            }
        } catch (error) {
            Toast.error('Failed to test model');
        }
    }
};

// =====================================================
// Initialize
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Close modal on overlay click
document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        Modal.close();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        Modal.close();
    }
});
