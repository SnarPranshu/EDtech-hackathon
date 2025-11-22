// UI Interactions for CodeCrafters

// Timer variables
let timerInterval;
let timeLeft = 25 * 60; // 25 minutes in seconds
let isRunning = false;
let currentPreset = 25; // Default 25 minutes

// DOM Elements
const timeDisplay = document.getElementById('time-display');
const startBtn = document.getElementById('start-timer');
const pauseBtn = document.getElementById('pause-timer');
const resetBtn = document.getElementById('reset-timer');
const presetBtns = document.querySelectorAll('.preset-btn');
const progressCircle = document.querySelector('.progress-ring-progress');
const progressCircleRadius = progressCircle.r.baseVal.value;
const circumference = 2 * Math.PI * progressCircleRadius;

// Initialize the circle
progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = circumference;

document.addEventListener('DOMContentLoaded', function() {
  // Initialize UI
  initUI();
  
  // Load saved state
  if (typeof loadState === 'function') {
    loadState();
    updateTimerDisplay();
  }
  
  // Set up event listeners
  setupEventListeners();
  
  // Show dashboard by default
  showPage('dashboard');
  
  // Initialize timer display
  updateTimerDisplay();
});

function initUI() {
  // Initialize any UI elements that need setup
  updateUI();
}

function setupEventListeners() {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
      const page = this.getAttribute('data-page');
      showPage(page);
      setActiveNavItem(this);
    });
  });

  // Quick Actions
  document.querySelectorAll('.action-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const action = this.getAttribute('data-action');
      handleQuickAction(action);
    });
  });

  // Role Selection
  const changeRoleBtn = document.getElementById('change-role-btn');
  if (changeRoleBtn) {
    changeRoleBtn.addEventListener('click', showRoleSelection);
  }

  // Daily Spin
  const dailySpinBtn = document.getElementById('daily-spin-btn');
  if (dailySpinBtn) {
    dailySpinBtn.addEventListener('click', handleDailySpin);
  }

  // View All Missions
  const viewAllMissions = document.getElementById('view-all-missions');
  if (viewAllMissions) {
    viewAllMissions.addEventListener('click', () => showPage('missions'));
  }
  
  // Timer Controls
  if (startBtn) {
    startBtn.addEventListener('click', startTimer);
  }
  
  if (pauseBtn) {
    pauseBtn.addEventListener('click', pauseTimer);
  }
  
  if (resetBtn) {
    resetBtn.addEventListener('click', resetTimer);
  }
  
  // Timer Presets
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const minutes = parseInt(btn.getAttribute('data-minutes'));
      setTimerPreset(minutes);
    });
  });
  
  // Mission Tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchMissionTab(tab, btn);
    });
  });
  
  // Claim Buttons
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('claim-btn') && !e.target.disabled && !e.target.classList.contains('claimed')) {
      const missionItem = e.target.closest('.mission-item');
      if (missionItem) {
        claimMissionReward(missionItem, e.target);
      }
    }
  });
  
  // Buy Buttons in Rewards
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-small') && e.target.textContent === 'Buy') {
      const rewardItem = e.target.closest('.reward-item');
      if (rewardItem) {
        purchaseReward(rewardItem, e.target);
      }
    }
  });
}

function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.add('hidden');
  });
  
  // Show selected page
  const page = document.getElementById(`${pageId}-page`);
  if (page) {
    page.classList.remove('hidden');
    
    // Special handling for specific pages
    if (pageId === 'focus-timer') {
      updateTimerDisplay();
    } else if (pageId === 'missions') {
      updateMissionsUI();
    } else if (pageId === 'rewards') {
      updateRewardsUI();
    }
  }
  
  // Update active nav item
  const navItem = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (navItem) {
    setActiveNavItem(navItem);
  }
}

function setActiveNavItem(clickedItem) {
  // Remove active class from all nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Add active class to clicked item
  if (clickedItem) {
    clickedItem.classList.add('active');
  }
}

// Timer Functions
function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Update progress circle
  const offset = circumference - (timeLeft / (currentPreset * 60)) * circumference;
  progressCircle.style.strokeDashoffset = offset;
}

function startTimer() {
  if (isRunning) return;
  
  isRunning = true;
  startBtn.classList.add('hidden');
  pauseBtn.classList.remove('hidden');
  
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerComplete();
    }
  }, 1000);
  
  // Update UI
  document.getElementById('start-timer').classList.add('hidden');
  document.getElementById('pause-timer').classList.remove('hidden');
}

function pauseTimer() {
  if (!isRunning) return;
  
  isRunning = false;
  clearInterval(timerInterval);
  
  // Update UI
  document.getElementById('pause-timer').classList.add('hidden');
  document.getElementById('start-timer').classList.remove('hidden');
}

function resetTimer() {
  isRunning = false;
  clearInterval(timerInterval);
  timeLeft = currentPreset * 60;
  updateTimerDisplay();
  
  // Update UI
  document.getElementById('pause-timer').classList.add('hidden');
  document.getElementById('start-timer').classList.remove('hidden');
}

function timerComplete() {
  isRunning = false;
  
  // Play sound
  if (typeof playSound === 'function') {
    playSound('complete');
  }
  
  // Show completion message
  showToast('Focus session completed!', 'success');
  
  // Add XP
  if (typeof addXP === 'function') {
    addXP(25, 'focus-session');
  }
  
  // Update UI
  document.getElementById('pause-timer').classList.add('hidden');
  document.getElementById('start-timer').classList.remove('hidden');
  
  // Trigger confetti
  if (typeof triggerConfetti === 'function') {
    triggerConfetti();
  }
  
  // Reset timer
  timeLeft = currentPreset * 60;
  updateTimerDisplay();
}

function setTimerPreset(minutes) {
  currentPreset = minutes;
  timeLeft = minutes * 60;
  updateTimerDisplay();
  
  // Update active preset button
  presetBtns.forEach(btn => {
    if (parseInt(btn.getAttribute('data-minutes')) === minutes) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  
  // If timer is running, reset it with new time
  if (isRunning) {
    resetTimer();
    startTimer();
  }
}

// Mission Functions
function switchMissionTab(tabId, clickedBtn) {
  // Hide all mission lists
  document.querySelectorAll('.missions-list').forEach(list => {
    list.classList.add('hidden');
  });
  
  // Show selected tab content
  const tabContent = document.getElementById(`${tabId}-missions`);
  if (tabContent) {
    tabContent.classList.remove('hidden');
  }
  
  // Update active tab button
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  if (clickedBtn) {
    clickedBtn.classList.add('active');
  } else {
    const tabBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    if (tabBtn) tabBtn.classList.add('active');
  }
}

function claimMissionReward(missionItem, claimBtn) {
  // Get XP reward from the button
  const xpText = claimBtn.previousElementSibling.textContent;
  const xpMatch = xpText.match(/\d+/);
  const xp = xpMatch ? parseInt(xpMatch[0]) : 0;
  
  // Add XP
  if (typeof addXP === 'function' && xp > 0) {
    addXP(xp, 'mission-reward');
    
    // Update button state
    claimBtn.disabled = true;
    claimBtn.innerHTML = '<i class="fas fa-check"></i> Claimed';
    claimBtn.classList.add('claimed');
    
    // Show success message
    showToast(`+${xp} XP earned!`, 'success');
    
    // Trigger confetti
    if (typeof triggerConfetti === 'function') {
      triggerConfetti();
    }
  }
}

function updateMissionsUI() {
  // Update mission progress based on app state
  if (typeof appState !== 'undefined') {
    // Update daily mission progress
    const focusMissionProgress = document.querySelector('#daily-missions .mission-item:nth-child(1) .progress');
    if (focusMissionProgress) {
      const completedSessions = appState.stats.focusSessionsToday || 0;
      const progress = Math.min((completedSessions / 3) * 100, 100);
      focusMissionProgress.style.width = `${progress}%`;
      focusMissionProgress.nextElementSibling.textContent = `${Math.min(completedSessions, 3)}/3`;
      
      // Update claim button state
      const claimBtn = focusMissionProgress.closest('.mission-item').querySelector('.claim-btn');
      if (claimBtn) {
        if (completedSessions >= 3) {
          claimBtn.disabled = false;
        } else {
          claimBtn.disabled = true;
        }
      }
    }
    
    // Update weekly mission progress
    const weeklyMissionProgress = document.querySelector('#weekly-missions .progress');
    if (weeklyMissionProgress) {
      const completedSessions = appState.stats.focusSessionsThisWeek || 0;
      const progress = Math.min((completedSessions / 5) * 100, 100);
      weeklyMissionProgress.style.width = `${progress}%`;
      weeklyMissionProgress.nextElementSibling.textContent = `${Math.min(completedSessions, 5)}/5`;
    }
  }
}

// Rewards Functions
function updateRewardsUI() {
  // Update XP balance
  if (typeof appState !== 'undefined') {
    const xpBalance = document.getElementById('xp-balance');
    if (xpBalance) {
      xpBalance.textContent = appState.user.xp || 0;
    }
  }
}

function purchaseReward(rewardItem, buyBtn) {
  const costText = rewardItem.querySelector('.reward-cost').textContent;
  const cost = parseInt(costText) || 0;
  
  if (typeof appState !== 'undefined' && appState.user.xp >= cost) {
    // Deduct XP
    if (typeof addXP === 'function') {
      addXP(-cost, 'reward-purchase');
    }
    
    // Update UI
    buyBtn.textContent = 'Purchased';
    buyBtn.disabled = true;
    
    // Show success message
    const rewardName = rewardItem.querySelector('h3').textContent;
    showToast(`Purchased ${rewardName}!`, 'success');
    
    // If it's a time warp, show the time warp modal
    if (rewardName.includes('Time Warp')) {
      showTimeWarpModal();
    }
  } else {
    // Not enough XP
    showToast('Not enough XP! Complete more tasks to earn XP.', 'error');
  }
}

function handleQuickAction(action) {
  switch(action) {
    case 'start-focus':
      showPage('focus-timer');
      if (typeof startFocusTimer === 'function') {
        startFocusTimer(25); // Default 25-minute focus session
      }
      break;
    case 'view-missions':
      showPage('missions');
      break;
    case 'shop-rewards':
      showPage('rewards');
      break;
    case 'time-warp':
      showTimeWarpModal();
      break;
  }
}

function showRoleSelection() {
  // Create role selection modal
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <h2>✨ Choose Your Role</h2>
      <p>Select a role to unlock special abilities!</p>
      <div class="roles-grid">
        <div class="role-option" data-role="strategist">
          <i class="fas fa-chess-king"></i>
          <h3>Strategist</h3>
          <p>Earn 10% more XP from group tasks</p>
        </div>
        <div class="role-option" data-role="sleeper">
          <i class="fas fa-user-secret"></i>
          <h3>Sleeper Agent</h3>
          <p>Steal XP from classmates once a week</p>
        </div>
        <div class="role-option" data-role="helper">
          <i class="fas fa-hands-helping"></i>
          <h3>Helper</h3>
          <p>Earn gift tokens to help others</p>
        </div>
        <div class="role-option" data-role="collector">
          <i class="fas fa-gem"></i>
          <h3>Collector</h3>
          <p>Earn bonus XP for maintaining streaks</p>
        </div>
      </div>
      <button class="btn btn-secondary close-modal">Cancel</button>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Add click handlers for role selection
  modal.querySelectorAll('.role-option').forEach(option => {
    option.addEventListener('click', function() {
      const role = this.getAttribute('data-role');
      selectRole(role);
      document.body.removeChild(modal);
    });
  });
  
  // Close modal when clicking outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal);
    }
  });
  
  // Close button
  modal.querySelector('.close-modal').addEventListener('click', () => {
    document.body.removeChild(modal);
  });
}

function selectRole(roleId) {
  // Update UI to show selected role
  const role = ROLES[roleId.toUpperCase()];
  if (!role) return;
  
  document.getElementById('role-name').textContent = role.name;
  document.getElementById('role-description').textContent = role.description;
  document.getElementById('role-icon').className = `fas fa-${role.icon}`;
  
  // Save to app state
  if (typeof appState !== 'undefined') {
    appState.user.role = roleId;
    if (typeof saveState === 'function') {
      saveState();
    }
  }
  
  // Show success message
  showToast(`You are now a ${role.name}!`, 'success');
  
  // Trigger confetti
  if (typeof triggerConfetti === 'function') {
    triggerConfetti();
  }
}

function handleDailySpin() {
  const spinBtn = document.getElementById('daily-spin-btn');
  if (!spinBtn) return;
  
  // Disable button during spin
  spinBtn.disabled = true;
  const originalHtml = spinBtn.innerHTML;
  spinBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Spinning...';
  
  // Simulate spinning
  setTimeout(() => {
    // Random reward between 10-100 XP
    const reward = Math.floor(Math.random() * 90) + 10;
    
    // Add XP if function exists
    if (typeof addXP === 'function') {
      addXP(reward, 'daily-spin');
    }
    
    // Update button
    spinBtn.innerHTML = `<i class="fas fa-gift"></i> +${reward} XP!`;
    spinBtn.classList.add('reward-given');
    
    // Show confetti if function exists
    if (typeof triggerConfetti === 'function') {
      triggerConfetti();
    }
    
    // Reset button after delay
    setTimeout(() => {
      spinBtn.disabled = false;
      spinBtn.innerHTML = originalHtml;
      spinBtn.classList.remove('reward-given');
    }, 3000);
  }, 2000);
}

function showTimeWarpModal() {
  // Create time warp modal
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <h2>⏳ Time Warp</h2>
      <p>Extend your assignment deadlines using XP</p>
      <div class="time-options">
        <div class="time-option" data-hours="6">
          <div class="time-amount">+6 hours</div>
          <div class="xp-cost">150 XP</div>
        </div>
        <div class="time-option" data-hours="12">
          <div class="time-amount">+12 hours</div>
          <div class="xp-cost">300 XP</div>
        </div>
        <div class="time-option" data-hours="24">
          <div class="time-amount">+24 hours</div>
          <div class="xp-cost">600 XP</div>
        </div>
      </div>
      <button class="btn btn-secondary close-modal">Cancel</button>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Add click handlers
  modal.querySelectorAll('.time-option').forEach(option => {
    option.addEventListener('click', function() {
      const hours = parseInt(this.getAttribute('data-hours'));
      useTimeWarp(hours);
      document.body.removeChild(modal);
    });
  });
  
  // Close modal when clicking outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal);
    }
  });
  
  // Close button
  modal.querySelector('.close-modal').addEventListener('click', () => {
    document.body.removeChild(modal);
  });
}

function useTimeWarp(hours) {
  const cost = hours * 25; // 25 XP per hour
  
  if (typeof appState !== 'undefined' && appState.user.xp >= cost) {
    // Deduct XP
    if (typeof addXP === 'function') {
      addXP(-cost, 'time-warp');
    }
    
    // Show success message
    showToast(`⏳ Time warp activated! +${hours} hours added to your deadline.`, 'success');
    
    // Trigger confetti
    if (typeof triggerConfetti === 'function') {
      triggerConfetti();
    }
  } else {
    showToast('❌ Not enough XP! Complete more tasks to earn XP.', 'error');
  }
}

// Make functions available globally
window.showPage = showPage;
window.handleQuickAction = handleQuickAction;
