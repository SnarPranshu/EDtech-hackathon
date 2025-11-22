// Daily Spin Wheel Feature
class SpinWheel {
  constructor() {
    this.canvas = document.getElementById('spin-wheel');
    this.ctx = this.canvas.getContext('2d');
    this.spinButton = document.getElementById('spin-button');
    this.spinModal = document.getElementById('spin-modal');
    this.closeModal = document.querySelector('.close-spin-modal');
    this.rewardModal = document.getElementById('reward-modal');
    this.rewardText = document.getElementById('reward-text');
    this.spinCountdown = document.getElementById('spin-countdown');
    this.lastSpinDate = localStorage.getItem('lastSpinDate');
    this.isSpinning = false;
    this.spinTimeout = null;
    
    // Configure canvas size
    this.canvas.width = 400;
    this.canvas.height = 400;
    this.centerX = this.canvas.width / 2;
    this.centerY = this.canvas.height / 2;
    this.radius = Math.min(this.centerX, this.centerY) - 10;
    
    // Define rewards with weights (higher weight = higher probability)
    this.rewards = [
      { text: '25 XP', value: 25, type: 'xp', weight: 30, color: '#FF9AA2' },
      { text: '50 XP', value: 50, type: 'xp', weight: 25, color: '#FFB7B2' },
      { text: '100 XP', value: 100, type: 'xp', weight: 15, color: '#FFDAC1' },
      { text: '150 XP', value: 150, type: 'xp', weight: 5, color: '#E2F0CB' },
      { text: 'Streak Booster', value: 1, type: 'streak', weight: 10, color: '#B5EAD7' },
      { text: '2x XP (1 day)', value: 1, type: 'xpBoost', weight: 10, color: '#C7CEEA' },
      { text: 'Time Warp +6h', value: 1, type: 'timeWarp', weight: 5, color: '#F8C8DC' }
    ];
    
    this.totalWeight = this.rewards.reduce((sum, reward) => sum + reward.weight, 0);
    this.segments = this.rewards.length;
    this.angle = 0;
    
    this.init();
  }
  
  init() {
    this.drawWheel();
    this.setupEventListeners();
    this.checkSpinAvailability();
  }
  
  setupEventListeners() {
    this.spinButton.addEventListener('click', () => this.spin());
    this.closeModal.addEventListener('click', () => this.closeSpinModal());
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
      if (e.target === this.spinModal) {
        this.closeSpinModal();
      }
    });
    
    // Close reward modal
    document.getElementById('close-reward-modal').addEventListener('click', () => {
      this.rewardModal.style.display = 'none';
      this.closeSpinModal();
    });
  }
  
  drawWheel() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw segments
    let startAngle = 0;
    const segmentAngle = (Math.PI * 2) / this.segments;
    
    this.rewards.forEach((reward, index) => {
      const endAngle = startAngle + segmentAngle;
      
      // Draw segment
      this.ctx.beginPath();
      this.ctx.moveTo(this.centerX, this.centerY);
      this.ctx.arc(this.centerX, this.centerY, this.radius, startAngle, endAngle);
      this.ctx.closePath();
      this.ctx.fillStyle = reward.color;
      this.ctx.fill();
      
      // Draw segment border
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      // Draw text
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);
      this.ctx.rotate(startAngle + segmentAngle / 2);
      this.ctx.textAlign = 'right';
      this.ctx.fillStyle = '#333';
      this.ctx.font = 'bold 14px Arial';
      
      // Split text into lines if needed
      const lines = this.getLines(reward.text, 15);
      lines.forEach((line, i) => {
        this.ctx.fillText(line, this.radius - 20, 5 + (i * 16));
      });
      
      this.ctx.restore();
      
      startAngle = endAngle;
    });
    
    // Draw center circle
    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, 20, 0, Math.PI * 2);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#ddd';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    // Draw pointer
    this.ctx.beginPath();
    this.ctx.moveTo(this.centerX - 15, 10);
    this.ctx.lineTo(this.centerX, 0);
    this.ctx.lineTo(this.centerX + 15, 10);
    this.ctx.closePath();
    this.ctx.fillStyle = '#ff6b6b';
    this.ctx.fill();
  }
  
  getLines(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];
    
    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = this.ctx.measureText(currentLine + ' ' + word).width;
      
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    
    lines.push(currentLine);
    return lines;
  }
  
  spin() {
    if (this.isSpinning) return;
    
    if (this.canSpinToday()) {
      this.isSpinning = true;
      this.spinButton.disabled = true;
      
      // Select random reward based on weights
      const selectedReward = this.selectRandomReward();
      const rewardIndex = this.rewards.findIndex(r => r.text === selectedReward.text);
      
      // Calculate rotation (5-10 full rotations + offset to selected segment)
      const segmentAngle = 360 / this.segments;
      const targetAngle = 3600 + (360 - (rewardIndex * segmentAngle)) - (segmentAngle / 2);
      
      // Animate the spin
      this.animateSpin(targetAngle, () => {
        this.handleReward(selectedReward);
        this.isSpinning = false;
      });
      
      // Save spin date
      this.lastSpinDate = new Date().toDateString();
      localStorage.setItem('lastSpinDate', this.lastSpinDate);
      
      // Disable spin for today
      this.checkSpinAvailability();
    }
  }
  
  selectRandomReward() {
    let random = Math.random() * this.totalWeight;
    let weightSum = 0;
    
    for (const reward of this.rewards) {
      weightSum += reward.weight;
      if (random <= weightSum) {
        return { ...reward };
      }
    }
    
    // Fallback to first reward
    return { ...this.rewards[0] };
  }
  
  animateSpin(targetAngle, onComplete) {
    const duration = 4000; // 4 seconds
    const startTime = performance.now();
    const startAngle = this.angle % 360;
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out function
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const easedProgress = easeOut(progress);
      
      // Calculate current angle with easing
      this.angle = startAngle + (targetAngle * easedProgress);
      
      // Rotate canvas and redraw
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);
      this.ctx.rotate((this.angle * Math.PI) / 180);
      this.ctx.translate(-this.centerX, -this.centerY);
      this.drawWheel();
      this.ctx.restore();
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else if (onComplete) {
        onComplete();
      }
    };
    
    requestAnimationFrame(animate);
  }
  
  handleReward(reward) {
    // Show reward modal
    this.rewardText.textContent = `You won: ${reward.text}!`;
    this.rewardModal.style.display = 'flex';
    
    // Apply reward
    switch (reward.type) {
      case 'xp':
        this.addXP(reward.value);
        break;
      case 'streak':
        this.addStreakProtection();
        break;
      case 'xpBoost':
        this.activateXPBoost();
        break;
      case 'timeWarp':
        this.addTimeWarp();
        break;
    }
    
    // Trigger confetti
    this.triggerConfetti();
  }
  
  addXP(amount) {
    // Update XP in the UI (assuming there's an updateXP function)
    if (typeof updateXP === 'function') {
      updateXP(amount);
    }
    
    // Save to localStorage
    const xp = parseInt(localStorage.getItem('xp') || '0') + amount;
    localStorage.setItem('xp', xp.toString());
    
    // Check for level up
    this.checkLevelUp(xp);
  }
  
  addStreakProtection() {
    // Save to localStorage
    localStorage.setItem('streakProtection', 'true');
  }
  
  activateXPBoost() {
    // Set XP boost expiration (24 hours from now)
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 1);
    
    // Save to localStorage
    localStorage.setItem('xpBoost', 'true');
    localStorage.setItem('xpBoostExpiry', expiry.toISOString());
    
    // Update UI if needed
    if (typeof updateXPBonus === 'function') {
      updateXPBonus(2); // 2x multiplier
    }
  }
  
  addTimeWarp() {
    // Add time warp token to inventory
    const timeWarps = parseInt(localStorage.getItem('timeWarps') || '0') + 1;
    localStorage.setItem('timeWarps', timeWarps.toString());
  }
  
  checkLevelUp(currentXP) {
    // Example level up logic (adjust as needed)
    const level = Math.floor(Math.sqrt(currentXP / 100)) + 1;
    const currentLevel = parseInt(localStorage.getItem('level') || '1');
    
    if (level > currentLevel) {
      localStorage.setItem('level', level.toString());
      this.showLevelUp(level);
    }
  }
  
  showLevelUp(level) {
    // You can implement a level up animation or notification here
    console.log(`Level up! You're now level ${level}`);
    // Show a toast or modal
    this.showToast(`🎉 Level Up! You're now Level ${level}`, 'success');
  }
  
  triggerConfetti() {
    // Simple confetti effect
    const confettiSettings = {
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    };
    
    // If you have a confetti library, use it here
    if (typeof confetti === 'function') {
      confetti(confettiSettings);
    } else {
      // Fallback simple confetti
      this.simpleConfetti();
    }
  }
  
  simpleConfetti() {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '1000';
    
    document.body.appendChild(container);
    
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
    
    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'absolute';
      confetti.style.width = '10px';
      confetti.style.height = '10px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = '50%';
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-10px';
      confetti.style.opacity = '0.8';
      
      container.appendChild(confetti);
      
      const animation = confetti.animate(
        [
          { transform: `translate(0, 0) rotate(0deg)`, opacity: 0.8 },
          { transform: `translate(${Math.random() * 200 - 100}px, 100vh) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ],
        {
          duration: 2000 + Math.random() * 3000,
          easing: 'cubic-bezier(0.1, 0.8, 0.8, 1)'
        }
      );
      
      animation.onfinish = () => {
        container.removeChild(confetti);
        if (container.children.length === 0) {
          document.body.removeChild(container);
        }
      };
    }
  }
  
  showToast(message, type = 'info') {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    const toastContainer = document.getElementById('toast-container');
    if (toastContainer) {
      toastContainer.appendChild(toast);
      
      // Auto-remove after delay
      setTimeout(() => {
        toast.classList.add('show');
        
        setTimeout(() => {
          toast.classList.remove('show');
          
          setTimeout(() => {
            toastContainer.removeChild(toast);
          }, 300);
        }, 3000);
      }, 100);
    }
  }
  
  canSpinToday() {
    if (!this.lastSpinDate) return true;
    
    const today = new Date().toDateString();
    return this.lastSpinDate !== today;
  }
  
  checkSpinAvailability() {
    if (this.canSpinToday()) {
      this.spinButton.disabled = false;
      this.spinButton.textContent = 'SPIN';
      this.spinCountdown.textContent = 'Spin available!';
    } else {
      this.spinButton.disabled = true;
      this.spinButton.textContent = 'Come back tomorrow!';
      
      // Calculate time until next spin (next day)
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const timeLeft = tomorrow - now;
      const hours = Math.floor((timeLeft / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((timeLeft / (1000 * 60)) % 60);
      
      this.spinCountdown.textContent = `Next spin in: ${hours}h ${minutes}m`;
      
      // Update countdown every minute
      if (this.spinTimeout) clearTimeout(this.spinTimeout);
      this.spinTimeout = setTimeout(() => this.checkSpinAvailability(), 60000);
    }
  }
  
  openSpinModal() {
    this.spinModal.style.display = 'flex';
    this.checkSpinAvailability();
  }
  
  closeSpinModal() {
    this.spinModal.style.display = 'none';
  }
}

// Initialize spin wheel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Add spin wheel button to dashboard if it doesn't exist
  const dashboard = document.querySelector('.dashboard');
  if (dashboard && !document.getElementById('spin-wheel-container')) {
    const spinButton = document.createElement('button');
    spinButton.id = 'daily-spin-button';
    spinButton.className = 'action-btn';
    spinButton.innerHTML = '🎡 Daily Spin';
    
    // Add to the top of the dashboard
    dashboard.insertBefore(spinButton, dashboard.firstChild);
    
    // Add modal HTML if it doesn't exist
    if (!document.getElementById('spin-modal')) {
      const modalHTML = `
        <div id="spin-modal" class="modal">
          <div class="modal-content">
            <span class="close close-spin-modal">&times;</span>
            <h2>🎡 Daily Spin</h2>
            <p id="spin-countdown">Spin available!</p>
            <canvas id="spin-wheel"></canvas>
            <button id="spin-button" class="btn">SPIN</button>
          </div>
        </div>
        
        <div id="reward-modal" class="modal">
          <div class="modal-content">
            <span class="close" id="close-reward-modal">&times;</span>
            <h2>🎉 Congratulations!</h2>
            <p id="reward-text"></p>
            <button id="close-reward-btn" class="btn">Awesome!</button>
          </div>
        </div>
      `;
      
      document.body.insertAdjacentHTML('beforeend', modalHTML);
      
      // Initialize the spin wheel
      const spinWheel = new SpinWheel();
      
      // Add click handler for the spin button
      document.getElementById('daily-spin-button').addEventListener('click', () => {
        spinWheel.openSpinModal();
      });
      
      // Close button for reward modal
      document.getElementById('close-reward-btn').addEventListener('click', () => {
        document.getElementById('reward-modal').style.display = 'none';
        spinWheel.closeSpinModal();
      });
    }
  }
});
