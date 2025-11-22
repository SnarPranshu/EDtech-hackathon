// Roles and their benefits
const ROLES = {
    STRATEGIST: {
        id: 'strategist',
        name: 'Strategist',
        description: 'Earn 10% more XP from group tasks',
        icon: 'chess-king',
        xpMultiplier: 1.1,
        timeWarpDiscount: 0.1 // 10% discount on time warps
    },
    SLEEPER_AGENT: {
        id: 'sleeper',
        name: 'Sleeper Agent',
        description: 'Can steal 20 XP from a random classmate once a week',
        icon: 'user-secret',
        canStealXP: true,
        lastStealDate: null
    },
    HELPER: {
        id: 'helper',
        name: 'Helper',
        description: 'Earn 2 gift tokens per semester to help others',
        icon: 'hands-helping',
        giftTokens: 2,
        maxGiftTokens: 2
    },
    COLLECTOR: {
        id: 'collector',
        name: 'Collector',
        description: 'Earn bonus XP for maintaining streaks',
        icon: 'gem',
        streakBonus: 1.2 // 20% more XP from streaks
    }
};

// Time Warp Config
const TIME_WARP_CONFIG = {
    BASIC: { hours: 6, cost: 100 },
    ADVANCED: { hours: 12, cost: 180 },
    ULTRA: { hours: 24, cost: 300 },
    // Price increases by 10% of base cost per use
    priceIncreasePerUse: 0.1,
    // Maximum price multiplier (e.g., 2x base price)
    maxPriceMultiplier: 2
};

// Main App State
const appState = {
    // User data
    user: {
        username: 'CodeCrafter',
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        streak: 0,
        lastActiveDate: null,
        completedMissions: [],
        unlockedRewards: [],
        currentRole: null,
        rolesUnlocked: [],
        timeWarpsUsed: 0,
        activeExtensions: [],
        blockedSites: ['facebook.com', 'youtube.com', 'twitter.com', 'instagram.com'],
        focusSessionsCompleted: 0,
        totalFocusTime: 0, // in minutes
        assignments: []
    },
    
    // Focus timer state
    focusTimer: {
        isRunning: false,
        timeLeft: 25 * 60, // 25 minutes in seconds
        totalTime: 25 * 60,
        timerId: null,
        blockedSitesActive: false,
        isInFocusMode: false
    },
    
    // Available missions
    missions: [
        { 
            id: 'mission-1', 
            title: 'Complete a Focus Session', 
            description: 'Stay focused for a complete session',
            xp: 60, 
            type: 'daily', 
            progress: 0, 
            target: 1,
            roleRequirement: null,
            repeatable: true
        },
        { 
            id: 'mission-2', 
            title: 'Submit Assignment on Time', 
            description: 'Submit an assignment before the deadline',
            xp: 50, 
            type: 'achievement', 
            progress: 0, 
            target: 1,
            roleRequirement: null,
            repeatable: true
        },
        { 
            id: 'mission-3', 
            title: '7-Day Focus Streak', 
            description: 'Complete a focus session for 7 days in a row',
            xp: 200, 
            type: 'weekly', 
            progress: 0, 
            target: 7,
            roleRequirement: 'collector',
            repeatable: true
        },
        { 
            id: 'mission-4', 
            title: 'Club Participation', 
            description: 'Participate in a club event',
            xp: 40, 
            type: 'achievement', 
            progress: 0, 
            target: 1,
            roleRequirement: null,
            repeatable: true
        },
        { 
            id: 'mission-5', 
            title: 'Good Behavior', 
            description: 'Maintain good behavior in class',
            xp: 30, 
            type: 'daily', 
            progress: 0, 
            target: 1,
            roleRequirement: null,
            repeatable: true
        }
    ],
    
    // Available rewards
    rewards: [
        { 
            id: 'reward-1', 
            name: 'Time Warp (6h)', 
            description: 'Extend a deadline by 6 hours',
            cost: 100, 
            type: 'time_warp', 
            owned: 0,
            warpHours: 6
        },
        { 
            id: 'reward-2', 
            name: 'Time Warp (12h)', 
            description: 'Extend a deadline by 12 hours',
            cost: 180, 
            type: 'time_warp', 
            owned: 0,
            warpHours: 12
        },
        { 
            id: 'reward-3', 
            name: 'Time Warp (24h)', 
            description: 'Extend a deadline by 24 hours',
            cost: 300, 
            type: 'time_warp', 
            owned: 0,
            warpHours: 24
        },
        { 
            id: 'reward-4', 
            name: 'Streak Shield', 
            description: 'Protect your streak for one day',
            cost: 150, 
            type: 'shield', 
            owned: 0 
        },
        { 
            id: 'reward-5', 
            name: 'Quiz Hint', 
            description: 'Get a hint for a quiz question',
            cost: 50, 
            type: 'perk', 
            owned: 0 
        },
        { 
            id: 'reward-6', 
            name: 'Skip Question', 
            description: 'Skip one question in a quiz',
            cost: 100, 
            type: 'perk', 
            owned: 0 
        },
        { 
            id: 'reward-7', 
            name: 'Custom Avatar', 
            description: 'Unlock a custom avatar',
            cost: 250, 
            type: 'cosmetic', 
            owned: false 
        }
    ],
    
    // Sample assignments (in a real app, this would be managed by the user)
    assignments: [
        {
            id: 'asgn-1',
            title: 'Math Homework',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
            course: 'Mathematics',
            status: 'pending',
            extended: false,
            originalDueDate: null
        },
        {
            id: 'asgn-2',
            title: 'Science Project',
            dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
            course: 'Science',
            status: 'pending',
            extended: false,
            originalDueDate: null
        }
    ],
    
    // UI State
    ui: {
        currentPage: 'dashboard',
        activeTimeWarp: null,
        showRoleSelection: false
    }
};

// Initialize the app
function initApp() {
    // Load saved state from localStorage if available
    loadState();
    
    // Check for new day to update streak
    checkNewDay();
    
    // Initialize UI
    updateUI();
    
    // Set up event listeners
    setupEventListeners();
    
    // Show welcome message
    showToast('Welcome to CodeCrafters! Start being productive!', 'success');
}

// Save state to localStorage
function saveState() {
    try {
        localStorage.setItem('codecrafters-state', JSON.stringify(appState));
    } catch (e) {
        console.error('Error saving state:', e);
    }
}

// Load state from localStorage
function loadState() {
    try {
        const savedState = localStorage.getItem('codecrafters-state');
        if (savedState) {
            const parsedState = JSON.parse(savedState);
            Object.assign(appState, parsedState);
        }
    } catch (e) {
        console.error('Error loading state:', e);
    }
}

// Check if it's a new day and update streak if needed
function checkNewDay() {
    const today = new Date().toDateString();
    if (appState.user.lastActiveDate !== today) {
        // Check if last active was yesterday
        const lastActive = appState.user.lastActiveDate ? new Date(appState.user.lastActiveDate) : null;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastActive && lastActive.toDateString() === yesterday.toDateString()) {
            // Increment streak if user was active yesterday
            appState.user.streak++;
            showToast(`Streak updated! Current streak: ${appState.user.streak} days`, 'success');
        } else if (lastActive && lastActive.toDateString() !== today) {
            // Reset streak if user missed a day
            appState.user.streak = 0;
        }
        
        appState.user.lastActiveDate = today;
        saveState();
    }
}

// Add XP to user with role-based bonuses
function addXP(amount, source = 'general') {
    let finalAmount = amount;
    
    // Apply role-based bonuses
    if (appState.user.currentRole) {
        const role = ROLES[appState.user.currentRole];
        
        // Strategist gets bonus XP from group tasks
        if (role.id === 'strategist' && source === 'group_task') {
            finalAmount = Math.floor(amount * role.xpMultiplier);
        }
        
        // Collector gets bonus XP from streaks
        if (role.id === 'collector' && source === 'streak') {
            finalAmount = Math.floor(amount * role.streakBonus);
        }
    }
    
    appState.user.xp += finalAmount;
    
    // Check for level up
    if (appState.user.xp >= appState.user.xpToNextLevel) {
        levelUp();
    }
    
    // Update missions
    updateMissions('xp', finalAmount);
    
    // Check for role unlocks
    checkRoleUnlocks();
    
    // Save and update UI
    saveState();
    updateUI();
    
    // Show XP gained notification
    showToast(`+${finalAmount} XP! ${finalAmount > amount ? `(${amount} + ${finalAmount - amount} bonus)` : ''}`, 'success');
    
    return finalAmount;
}

// Level up the user
function levelUp() {
    appState.user.level++;
    const previousXpToNextLevel = appState.user.xpToNextLevel;
    
    // Scale XP needed for next level (increases by 50% each level)
    appState.user.xpToNextLevel = Math.floor(previousXpToNextLevel * 1.5);
    
    // Show level up message
    showToast(`Level Up! You're now level ${appState.user.level}`, 'success');
    
    // Trigger confetti effect
    triggerConfetti();
    
    // Check for level-based rewards and role unlocks
    checkLevelRewards();
    checkRoleUnlocks();
    
    // Save state after level up
    saveState();
}

// Check for level-based rewards
function checkLevelRewards() {
    const level = appState.user.level;
    let reward = null;
    
    if (level === 3) {
        reward = { name: 'New Avatar Frame', type: 'cosmetic' };
    } else if (level === 5) {
        reward = { name: 'Special Title', type: 'title' };
    } else if (level === 10) {
        reward = { name: 'Rare Theme', type: 'theme' };
    }
    
    if (reward) {
        showToast(`Unlocked: ${reward.name}!`, 'success');
        // Add to unlocked rewards
        if (!appState.user.unlockedRewards.some(r => r.name === reward.name)) {
            appState.user.unlockedRewards.push(reward);
            saveState();
        }
    }
}

// Update mission progress
function updateMissions(type, amount = 1) {
    let updated = false;
    
    appState.missions.forEach(mission => {
        // Check if mission is already completed
        if (mission.progress >= mission.target) return;
        
        // Update mission progress based on type
        if (type === 'focus' && mission.title.includes('Focus Session')) {
            mission.progress += amount;
            updated = true;
        } else if (type === 'xp' && mission.title.includes('XP')) {
            mission.progress = Math.min(appState.user.xp, mission.target);
            updated = true;
        }
        
        // Check if mission is completed
        if (mission.progress >= mission.target) {
            completeMission(mission);
        }
    });
    
    if (updated) {
        saveState();
        updateUI();
    }
}

// Complete a mission and reward XP
function completeMission(mission) {
    if (mission.progress >= mission.target) {
        addXP(mission.xp, 'mission');
        
        if (!mission.repeatable) {
            appState.user.completedMissions.push(mission.id);
        } else {
            // For repeatable missions, reset progress
            const missionIndex = appState.missions.findIndex(m => m.id === mission.id);
            if (missionIndex !== -1) {
                appState.missions[missionIndex].progress = 0;
            }
        }
        
        showToast(`Mission Complete: ${mission.title}! +${mission.xp} XP`, 'success');
        
        // Check for role-specific missions
        checkRoleMissions(mission);
        
        return true;
    }
    return false;
}

// Start the focus timer
function startFocusTimer(duration = 25) {
    if (appState.focusTimer.isRunning) return;
    
    appState.focusTimer.isRunning = true;
    appState.focusTimer.timeLeft = duration * 60;
    appState.focusTimer.totalTime = duration * 60;
    
    // Start the countdown
    appState.focusTimer.timerId = setInterval(() => {
        appState.focusTimer.timeLeft--;
        updateTimerUI();
        
        if (appState.focusTimer.timeLeft <= 0) {
            finishFocusSession();
        }
    }, 1000);
    
    updateUI();
}

// Pause the focus timer
function pauseFocusTimer() {
    if (!appState.focusTimer.isRunning) return;
    
    clearInterval(appState.focusTimer.timerId);
    appState.focusTimer.isRunning = false;
    updateUI();
}

// Reset the focus timer
function resetFocusTimer() {
    clearInterval(appState.focusTimer.timerId);
    appState.focusTimer = {
        isRunning: false,
        timeLeft: 25 * 60,
        totalTime: 25 * 60,
        timerId: null
    };
    updateUI();
}

// Finish a focus session and reward XP
function finishFocusSession() {
    clearInterval(appState.focusTimer.timerId);
    appState.focusTimer.isRunning = false;
    
    // Calculate XP based on focus time (1 XP per 30 seconds)
    const focusMinutes = appState.focusTimer.totalTime / 60;
    const xpEarned = Math.floor(focusMinutes * 2);
    
    // Add XP and update missions
    addXP(xpEarned);
    updateMissions('focus');
    
    // Show completion message
    showToast(`Focus session complete! +${xpEarned} XP`, 'success');
    
    // Play sound
    playSound('complete');
    
    // Reset timer
    resetFocusTimer();
}

// Play sound effects
function playSound(type) {
    // In a real app, we would play a sound here
    // For now, we'll just log it
    console.log(`Playing sound: ${type}`);
}

// Trigger confetti effect
function triggerConfetti() {
    // In a real app, we would trigger a confetti animation here
    console.log('Confetti!');
}

// Initialize event listeners
function setupEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.getAttribute('data-page');
            if (page) {
                navigateTo(page);
            }
        });
    });
    
    // Sidebar toggle for mobile
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            document.body.classList.toggle('sidebar-collapsed');
        });
    }
}

// Navigate to a specific page
function navigateTo(page) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-page') === page);
    });
    
    // In a real app, we would load the appropriate content here
    console.log(`Navigating to: ${page}`);
    
    // For now, just update the page title
    document.title = `${page.charAt(0).toUpperCase() + page.slice(1)} - CodeCrafters`;
}

// Update the UI based on current state
function updateUI() {
    // Update user info
    document.getElementById('username-display').textContent = appState.user.username;
    document.getElementById('user-level').textContent = appState.user.level;
    document.getElementById('user-xp').textContent = appState.user.xp;
    
    // Update XP bar
    const xpPercentage = (appState.user.xp / appState.user.xpToNextLevel) * 100;
    document.getElementById('xp-fill').style.width = `${Math.min(100, xpPercentage)}%`;
    document.getElementById('level-display').textContent = appState.user.level;
    document.getElementById('current-xp').textContent = appState.user.xp;
    document.getElementById('next-level-xp').textContent = appState.user.xpToNextLevel;
    
    // Update timer display if on focus timer page
    if (document.querySelector('.focus-timer-container')) {
        updateTimerUI();
    }
}

// Update the timer display
function updateTimerUI() {
    const timerDisplay = document.getElementById('timer-display');
    if (!timerDisplay) return;
    
    const minutes = Math.floor(appState.focusTimer.timeLeft / 60);
    const seconds = appState.focusTimer.timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update progress circle if it exists
    const progressCircle = document.getElementById('progress-circle');
    if (progressCircle) {
        const circumference = 2 * Math.PI * 45; // 45 is the radius of the circle
        const offset = circumference - (appState.focusTimer.timeLeft / appState.focusTimer.totalTime) * circumference;
        progressCircle.style.strokeDashoffset = offset;
    }
}

// Show a toast notification
function showToast(message, type = 'info', duration = 5000) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    else if (type === 'error') icon = 'exclamation-circle';
    else if (type === 'warning') icon = 'exclamation-triangle';
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <div class="toast-content">${message}</div>
        <button class="toast-close">&times;</button>
    `;
    
    // Add close button event
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.remove();
    });
    
    // Auto-remove after specified duration
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, duration);
    
    toastContainer.appendChild(toast);
    
    // Return the toast element in case we need to remove it manually
    return toast;
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);
