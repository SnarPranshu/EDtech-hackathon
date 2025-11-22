// UI Controller
const UIController = {
    // Initialize UI components
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
    },
    
    // Cache DOM elements
    cacheDOM() {
        // Main elements
        this.app = document.getElementById('app');
        this.sidebar = document.getElementById('sidebar');
        this.mainContent = document.getElementById('main-content');
        this.pageContent = document.getElementById('page-content');
        
        // Navigation
        this.navItems = document.querySelectorAll('.nav-item');
        this.sidebarToggle = document.getElementById('sidebar-toggle');
        
        // XP Bar
        this.xpBar = document.getElementById('xp-fill');
        this.levelDisplay = document.getElementById('level-display');
        this.currentXp = document.getElementById('current-xp');
        this.nextLevelXp = document.getElementById('next-level-xp');
        
        // User info
        this.usernameDisplay = document.getElementById('username-display');
        this.userLevel = document.getElementById('user-level');
        this.userXp = document.getElementById('user-xp');
        this.userAvatar = document.getElementById('user-avatar');
    },
    
    // Bind event listeners
    bindEvents() {
        // Navigation
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                if (page) {
                    this.navigateTo(page);
                }
            });
        });
        
        // Sidebar toggle for mobile
        if (this.sidebarToggle) {
            this.sidebarToggle.addEventListener('click', () => {
                document.body.classList.toggle('sidebar-collapsed');
            });
        }
        
        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024 && 
                !this.sidebar.contains(e.target) && 
                !e.target.closest('.sidebar-toggle')) {
                document.body.classList.remove('sidebar-collapsed');
            }
        });
    },
    
    // Navigate to a specific page
    navigateTo(page) {
        // Update active nav item
        this.navItems.forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-page') === page);
        });
        
        // Load the appropriate content
        this.loadPage(page);
    },
    
    // Load page content
    loadPage(page) {
        let content = '';
        
        switch (page) {
            case 'dashboard':
                content = this.getDashboardHTML();
                break;
            case 'focus-timer':
                content = this.getFocusTimerHTML();
                this.initFocusTimer();
                break;
            case 'missions':
                content = this.getMissionsHTML();
                break;
            case 'rewards':
                content = this.getRewardsHTML();
                break;
            default:
                content = this.getDashboardHTML();
        }
        
        this.pageContent.innerHTML = content;
        this.bindPageEvents();
    },
    
    // Get dashboard HTML
    getDashboardHTML() {
        return `
            <div class="dashboard">
                <div class="dashboard-header">
                    <h1>Welcome back, ${appState.user.username}!</h1>
                    <p>Your current streak: <strong>${appState.user.streak} days</strong></p>
                </div>
                
                <div class="dashboard-stats">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-trophy"></i></div>
                        <div class="stat-info">
                            <h3>Level ${appState.user.level}</h3>
                            <p>${appState.user.xp} / ${appState.user.xpToNextLevel} XP</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-fire"></i></div>
                        <div class="stat-info">
                            <h3>${appState.user.streak} Days</h3>
                            <p>Current Streak</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas fa-star"></i></div>
                        <div class="stat-info">
                            <h3>${appState.completedMissions.length}</h3>
                            <p>Missions Completed</p>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-sections">
                    <section class="recent-activity">
                        <h2>Recent Activity</h2>
                        <div class="activity-list">
                            <div class="activity-item">
                                <i class="fas fa-check-circle"></i>
                                <div class="activity-details">
                                    <p>Started a focus session</p>
                                    <small>2 hours ago</small>
                                </div>
                            </div>
                            <div class="activity-item">
                                <i class="fas fa-trophy"></i>
                                <div class="activity-details">
                                    <p>Reached Level ${appState.user.level}</p>
                                    <small>Yesterday</small>
                                </div>
                            </div>
                        </div>
                    </section>
                    
                    <section class="quick-actions">
                        <h2>Quick Actions</h2>
                        <div class="action-buttons">
                            <button class="btn btn-primary" data-action="start-focus">
                                <i class="fas fa-play"></i> Start Focus Session
                            </button>
                            <button class="btn btn-outline" data-action="view-missions">
                                <i class="fas fa-tasks"></i> View Missions
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        `;
    },
    
    // Get focus timer HTML
    getFocusTimerHTML() {
        return `
            <div class="focus-timer">
                <h1>Focus Timer</h1>
                
                <div class="timer-container">
                    <div class="timer-circle">
                        <svg class="progress-ring" width="200" height="200">
                            <circle class="progress-ring__circle" stroke="#9b5cff" stroke-width="8" 
                                fill="transparent" r="90" cx="100" cy="100"/>
                            <circle id="progress-circle" class="progress-ring__circle progress-ring__circle--active" 
                                stroke="#9b5cff" stroke-width="8" fill="transparent" r="90" 
                                cx="100" cy="100" stroke-dasharray="565.48" stroke-dashoffset="0"/>
                        </svg>
                        <div class="timer-display" id="timer-display">25:00</div>
                        <div class="timer-controls">
                            <button class="btn-icon" id="timer-start">
                                <i class="fas fa-play"></i>
                            </button>
                            <button class="btn-icon" id="timer-pause" style="display: none;">
                                <i class="fas fa-pause"></i>
                            </button>
                            <button class="btn-icon" id="timer-reset">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="timer-presets">
                        <button class="timer-preset" data-minutes="25">25 min</button>
                        <button class="timer-preset" data-minutes="45">45 min</button>
                        <button class="timer-preset" data-minutes="60">60 min</button>
                        <button class="timer-preset" data-minutes="90">90 min</button>
                    </div>
                </div>
                
                <div class="focus-stats">
                    <div class="stat">
                        <h3>Today</h3>
                        <p>1h 30m</p>
                    </div>
                    <div class="stat">
                        <h3>This Week</h3>
                        <p>8h 45m</p>
                    </div>
                    <div class="stat">
                        <h3>Total</h3>
                        <p>42h 15m</p>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Initialize focus timer
    initFocusTimer() {
        const startBtn = document.getElementById('timer-start');
        const pauseBtn = document.getElementById('timer-pause');
        const resetBtn = document.getElementById('timer-reset');
        const presetBtns = document.querySelectorAll('.timer-preset');
        
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                startFocusTimer(25);
                startBtn.style.display = 'none';
                if (pauseBtn) pauseBtn.style.display = 'inline-flex';
            });
        }
        
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                pauseFocusTimer();
                pauseBtn.style.display = 'none';
                if (startBtn) startBtn.style.display = 'inline-flex';
            });
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                resetFocusTimer();
                if (startBtn) startBtn.style.display = 'inline-flex';
                if (pauseBtn) pauseBtn.style.display = 'none';
            });
        }
        
        presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const minutes = parseInt(btn.getAttribute('data-minutes'));
                startFocusTimer(minutes);
                if (startBtn) startBtn.style.display = 'none';
                if (pauseBtn) pauseBtn.style.display = 'inline-flex';
            });
        });
    },
    
    // Get missions HTML
    getMissionsHTML() {
        return `
            <div class="missions">
                <div class="missions-header">
                    <h1>Missions</h1>
                    <div class="missions-tabs">
                        <button class="tab-btn active" data-tab="daily">Daily</button>
                        <button class="tab-btn" data-tab="weekly">Weekly</button>
                        <button class="tab-btn" data-tab="achievements">Achievements</button>
                    </div>
                </div>
                
                <div class="missions-list">
                    ${appState.missions.map(mission => `
                        <div class="mission-card ${mission.progress >= mission.target ? 'completed' : ''}">
                            <div class="mission-info">
                                <h3>${mission.title}</h3>
                                <p>${mission.description || 'Complete this mission to earn XP'}</p>
                                <div class="mission-progress">
                                    <div class="progress-bar">
                                        <div class="progress-fill" 
                                             style="width: ${(mission.progress / mission.target) * 100}%">
                                        </div>
                                    </div>
                                    <span>${mission.progress}/${mission.target}</span>
                                </div>
                            </div>
                            <div class="mission-reward">
                                <span class="xp-badge">+${mission.xp} XP</span>
                                ${mission.progress >= mission.target ? 
                                    '<span class="completed-badge"><i class="fas fa-check"></i> Completed</span>' : 
                                    '<button class="btn btn-outline btn-sm" data-mission-id="${mission.id}">Start</button>'
                                }
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Get rewards HTML
    getRewardsHTML() {
        return `
            <div class="rewards">
                <div class="rewards-header">
                    <h1>Reward Store</h1>
                    <div class="xp-balance">
                        <i class="fas fa-star"></i>
                        <span>${appState.user.xp} XP</span>
                    </div>
                </div>
                
                <div class="rewards-grid">
                    ${appState.rewards.map(reward => `
                        <div class="reward-card ${reward.owned ? 'owned' : ''}">
                            <div class="reward-icon">
                                <i class="fas ${this.getRewardIcon(reward.type)}"></i>
                            </div>
                            <div class="reward-info">
                                <h3>${reward.name}</h3>
                                <p>${reward.description || 'Unlock this reward to enhance your experience'}</p>
                            </div>
                            <div class="reward-actions">
                                ${reward.owned ? 
                                    '<span class="owned-badge"><i class="fas fa-check"></i> Owned</span>' : 
                                    `<button class="btn btn-primary btn-sm" 
                                            data-reward-id="${reward.id}" 
                                            ${appState.user.xp < reward.cost ? 'disabled' : ''}>
                                        ${reward.cost} XP
                                    </button>`
                                }
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Get icon for reward type
    getRewardIcon(type) {
        const icons = {
            'boost': 'bolt',
            'shield': 'shield-alt',
            'cosmetic': 'palette',
            'title': 'award'
        };
        return icons[type] || 'gift';
    },
    
    // Bind page-specific events
    bindPageEvents() {
        // Dashboard actions
        const startFocusBtn = document.querySelector('[data-action="start-focus"]');
        if (startFocusBtn) {
            startFocusBtn.addEventListener('click', () => {
                this.navigateTo('focus-timer');
            });
        }
        
        const viewMissionsBtn = document.querySelector('[data-action="view-missions"]');
        if (viewMissionsBtn) {
            viewMissionsBtn.addEventListener('click', () => {
                this.navigateTo('missions');
            });
        }
        
        // Mission tabs
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-tab');
                // In a real app, we would filter missions by tab
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                // Here we would update the missions list based on the selected tab
            });
        });
        
        // Reward purchases
        const rewardBtns = document.querySelectorAll('[data-reward-id]');
        rewardBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const rewardId = btn.getAttribute('data-reward-id');
                const reward = appState.rewards.find(r => r.id === rewardId);
                
                if (reward && appState.user.xp >= reward.cost) {
                    // Purchase the reward
                    appState.user.xp -= reward.cost;
                    reward.owned = true;
                    
                    // Update UI
                    this.render();
                    showToast(`Purchased ${reward.name}!`, 'success');
                }
            });
        });
    },
    
    // Update the UI based on app state
    render() {
        // Update user info
        if (this.usernameDisplay) this.usernameDisplay.textContent = appState.user.username;
        if (this.userLevel) this.userLevel.textContent = appState.user.level;
        if (this.userXp) this.userXp.textContent = appState.user.xp;
        
        // Update XP bar
        const xpPercentage = (appState.user.xp / appState.user.xpToNextLevel) * 100;
        if (this.xpBar) this.xpBar.style.width = `${Math.min(100, xpPercentage)}%`;
        if (this.levelDisplay) this.levelDisplay.textContent = appState.user.level;
        if (this.currentXp) this.currentXp.textContent = appState.user.xp;
        if (this.nextLevelXp) this.nextLevelXp.textContent = appState.user.xpToNextLevel;
    }
};

// Initialize the UI when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    UIController.init();
    
    // Load dashboard by default
    UIController.navigateTo('dashboard');
});
