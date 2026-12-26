/* ========================================================
   GAMES MODULE:
   1. Balloon Pop Game (Bóng bay kì diệu)
   2. Animal Memory Card Game (Lật thẻ trí nhớ)
   3. Whack-a-Mole Game (Đập Chuột Nhanh)
   4. Fruit Catch Game (Hứng Quả Vui)
   ======================================================== */

// ---------------- 1. BALLOON POP GAME ----------------
class BalloonGame {
  constructor() {
    this.sky = document.getElementById('balloonSky');
    this.targetSymbolEl = document.getElementById('balloonTargetSymbol');
    this.scoreEl = document.getElementById('balloonScore');
    this.timerEl = document.getElementById('balloonTimer');
    this.livesEl = document.getElementById('balloonLives');
    this.startOverlay = document.getElementById('balloonStartOverlay');
    this.btnStart = document.getElementById('btnStartBalloonGame');
    this.btnSpeak = document.getElementById('btnBalloonSpeakTarget');

    this.isPlaying = false;
    this.score = 0;
    this.timeLeft = 30;
    this.lives = 3;
    this.target = null;
    this.balloons = [];
    this.spawnTimer = null;
    this.gameTimer = null;
    this.mode = 'numbers'; // 'numbers' or 'letters'

    this.colors = ['#ff477e', '#ff70a6', '#ff9770', '#ffd166', '#06d6a0', '#118ab2', '#7209b7', '#f72585', '#fb8500'];

    this.initEvents();
  }

  initEvents() {
    if (this.btnStart) {
      this.btnStart.addEventListener('click', () => {
        const modeRadio = document.querySelector('input[name="balloonMode"]:checked');
        this.mode = modeRadio ? modeRadio.value : 'numbers';
        this.startGame();
      });
    }

    if (this.btnSpeak) {
      this.btnSpeak.addEventListener('click', () => {
        this.speakTarget();
      });
    }
  }

  startGame() {
    this.isPlaying = true;
    this.score = 0;
    this.timeLeft = 30;
    this.lives = 3;
    this.scoreEl.textContent = '0';
    this.timerEl.textContent = '30s';
    this.updateLivesDisplay();
    this.startOverlay.style.display = 'none';

    // Clear existing balloons
    this.clearAllBalloons();

    this.pickNewTarget();
    this.speakTarget();

    // Spawn balloon loop
    this.spawnTimer = setInterval(() => {
      if (this.isPlaying && this.balloons.length < 8) {
        this.spawnBalloon();
      }
    }, 1100);

    // Initial batch of 3 balloons
    for (let i = 0; i < 3; i++) {
      setTimeout(() => { if (this.isPlaying) this.spawnBalloon(); }, i * 350);
    }

    // Countdown loop
    this.gameTimer = setInterval(() => {
      this.timeLeft--;
      this.timerEl.textContent = `${this.timeLeft}s`;
      if (this.timeLeft <= 0) {
        this.endGame("Hết giờ rồi!");
      }
    }, 1000);
  }

  stopGame() {
    this.isPlaying = false;
    this.animLoopRunning = false;
    if (this.spawnTimer) { clearInterval(this.spawnTimer); this.spawnTimer = null; }
    if (this.gameTimer) { clearInterval(this.gameTimer); this.gameTimer = null; }
    this.clearAllBalloons();
    if (this.startOverlay) this.startOverlay.style.display = 'flex';
  }

  updateLivesDisplay() {
    this.livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
  }

  pickNewTarget() {
    if (this.mode === 'numbers') {
      this.target = String(Math.floor(Math.random() * 10) + 1); // 1-10
      this.targetDisplay = this.target;
      this.targetPrompt = `Bé hãy bấm vào bóng số ${this.target} nhé!`;
    } else if (this.mode === 'math') {
      const a = Math.floor(Math.random() * 6) + 1; // 1-6
      const maxB = Math.max(1, 10 - a);
      const b = Math.floor(Math.random() * maxB) + 1;
      const sum = a + b;
      this.target = String(sum);
      this.targetDisplay = `${a} + ${b} = ?`;
      this.targetPrompt = `Bé hãy bắn bóng có kết quả của phép tính ${a} cộng ${b} nhé!`;
    } else {
      const letters = ['A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Ô', 'Ơ', 'P', 'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y'];
      this.target = letters[Math.floor(Math.random() * letters.length)];
      this.targetDisplay = this.target;
      this.targetPrompt = `Bé hãy bấm vào bóng chữ ${this.getPhonicName(this.target)} nhé!`;
    }
    this.targetSymbolEl.textContent = this.targetDisplay;

    // Preload target prompt audio for 0ms instant playback
    if (window.soundSys && typeof window.soundSys.preloadAudio === 'function') {
      window.soundSys.preloadAudio(this.targetPrompt);
    }
  }

  getPhonicName(char) {
    const map = {
      'A': 'A', 'Ă': 'Ă', 'Â': 'Â',
      'B': 'Bờ', 'C': 'Cờ', 'D': 'Dờ', 'Đ': 'Đờ',
      'E': 'E', 'Ê': 'Ê', 'G': 'Gờ', 'H': 'Hờ',
      'I': 'I', 'K': 'Ca', 'L': 'Lờ', 'M': 'Mờ',
      'N': 'Nờ', 'O': 'O', 'Ô': 'Ô', 'Ơ': 'Ơ',
      'P': 'Pờ', 'Q': 'Quờ', 'R': 'Rờ', 'S': 'Sờ',
      'T': 'Tờ', 'U': 'U', 'Ư': 'Ư', 'V': 'Vờ',
      'X': 'Xờ', 'Y': 'I dài'
    };
    return map[char] || char;
  }

  speakTarget() {
    if (!this.target) return;
    const txt = this.targetPrompt || (
      (this.mode === 'numbers')
        ? `Bé hãy bấm vào bóng số ${this.target} nhé!`
        : `Bé hãy bấm vào bóng chữ ${this.getPhonicName(this.target)} nhé!`
    );
    window.soundSys.speak(txt);
  }

  spawnBalloon() {
    if (!this.sky || !this.isPlaying) return;

    // Decide whether to spawn the target or a distractor
    let symbol = this.target;
    // 35% chance to guarantee current target, 65% random
    if (Math.random() > 0.35) {
      if (this.mode === 'numbers' || this.mode === 'math') {
        symbol = String(Math.floor(Math.random() * 10) + 1);
      } else {
        const letters = ['A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Ô', 'Ơ', 'P', 'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y'];
        symbol = letters[Math.floor(Math.random() * letters.length)];
      }
    }

    const balloon = document.createElement('div');
    balloon.className = 'flying-balloon';
    balloon.textContent = symbol;
    balloon.dataset.symbol = symbol;

    const color = this.colors[Math.floor(Math.random() * this.colors.length)];
    balloon.style.backgroundColor = color;

    // Random X position inside sky
    const skyWidth = this.sky.clientWidth;
    const posX = Math.max(20, Math.floor(Math.random() * (skyWidth - 100)));
    balloon.style.left = `${posX}px`;
    balloon.style.bottom = `-120px`;

    // Speed
    const speed = Math.random() * 1.5 + 1.8; // px per tick
    const floatObj = {
      el: balloon,
      y: -120,
      x: posX,
      speed: speed,
      symbol: symbol,
      wiggleOffset: Math.random() * 100
    };

    balloon.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handleBalloonClick(floatObj);
    });

    this.sky.appendChild(balloon);
    this.balloons.push(floatObj);

    if (!this.animLoopRunning) {
      this.animLoopRunning = true;
      this.animateBalloons();
    }
  }

  animateBalloons() {
    if (!this.isPlaying) {
      this.animLoopRunning = false;
      return;
    }

    const skyHeight = this.sky.clientHeight;
    for (let i = this.balloons.length - 1; i >= 0; i--) {
      const b = this.balloons[i];
      b.y += b.speed;
      b.wiggleOffset += 0.04;
      const sway = Math.sin(b.wiggleOffset) * 12;

      b.el.style.bottom = `${b.y}px`;
      b.el.style.transform = `translateX(${sway}px)`;

      // If balloon flew beyond top
      if (b.y > skyHeight + 100) {
        if (b.el.parentNode) b.el.parentNode.removeChild(b.el);
        this.balloons.splice(i, 1);
      }
    }

    requestAnimationFrame(() => this.animateBalloons());
  }

  handleBalloonClick(floatObj) {
    if (!this.isPlaying || floatObj.popped) return;
    floatObj.popped = true;

    window.soundSys.playPop();

    if (floatObj.symbol === this.target) {
      // Correct!
      floatObj.el.classList.add('popping');
      this.score += 1;
      this.scoreEl.textContent = this.score;

      window.rewards.addStars(1, `Nổ bóng ${this.target} thành công!`);
      this.pickNewTarget();
      this.speakTarget();

      setTimeout(() => {
        if (floatObj.el.parentNode) floatObj.el.parentNode.removeChild(floatObj.el);
        this.balloons = this.balloons.filter(b => b !== floatObj);
      }, 250);
    } else {
      // Wrong balloon
      window.soundSys.playWrong();
      floatObj.el.style.transform += ' scale(0.85)';
      this.lives--;
      this.updateLivesDisplay();

      if (this.lives <= 0) {
        this.endGame("Bé hết lượt rồi, cùng chơi lại nhé!");
      }
    }
  }

  clearAllBalloons() {
    this.balloons.forEach(b => {
      if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
    });
    this.balloons = [];
  }

  endGame(message) {
    this.isPlaying = false;
    clearInterval(this.spawnTimer);
    clearInterval(this.gameTimer);

    window.rewards.setHighScore('balloonHighScore', this.score);

    this.startOverlay.style.display = 'flex';
    this.startOverlay.innerHTML = `
      <h3>🎉 Trò chơi kết thúc!</h3>
      <p style="font-size: 1.4rem; color: #b45309; font-weight:800;">Bé đã nổ được <strong>${this.score}</strong> quả bóng!</p>
      <p>${message}</p>
      <div class="mode-select">
        <label><input type="radio" name="balloonMode" value="numbers" ${this.mode === 'numbers' ? 'checked' : ''}> Học Đếm Số (1 - 10)</label>
        <label><input type="radio" name="balloonMode" value="letters" ${this.mode === 'letters' ? 'checked' : ''}> Bảng Chữ Cái (A - Z)</label>
        <label><input type="radio" name="balloonMode" value="math" ${this.mode === 'math' ? 'checked' : ''}> Phép Cộng Nhanh (1 - 10)</label>
      </div>
      <button class="btn-primary" id="btnPlayAgainBalloon">🔄 Chơi lại ngay!</button>
    `;

    const btnAgain = document.getElementById('btnPlayAgainBalloon');
    if (btnAgain) {
      btnAgain.addEventListener('click', () => {
        const modeRadio = document.querySelector('input[name="balloonMode"]:checked');
        this.mode = modeRadio ? modeRadio.value : 'numbers';
        this.startGame();
      });
    }

    if (this.score >= 5) {
      window.rewards.triggerConfetti(50);
      window.soundSys.playFanfare();
    }
  }
}

// ---------------- 2. MEMORY CARD MATCH GAME ----------------
class MemoryGame {
  constructor() {
    this.grid = document.getElementById('memoryGrid');
    this.pairsEl = document.getElementById('memoryPairsFound');
    this.movesEl = document.getElementById('memoryMoves');
    this.btnReset = document.getElementById('btnResetMemory');
    this.themeSelect = document.getElementById('memoryThemeSelect');
    this.pairsSelect = document.getElementById('memoryPairsSelect');

    this.themes = {
      animals: [
        { name: 'Mèo con', icon: '🐱' },
        { name: 'Cún con', icon: '🐶' },
        { name: 'Thỏ trắng', icon: '🐰' },
        { name: 'Gấu trúc', icon: '🐼' },
        { name: 'Sư tử', icon: '🦁' },
        { name: 'Chú voi', icon: '🐘' },
        { name: 'Khỉ nhỏ', icon: '🐵' },
        { name: 'Chú ếch', icon: '🐸' }
      ],
      fruits: [
        { name: 'Quả táo', icon: '🍎' },
        { name: 'Quả chuối', icon: '🍌' },
        { name: 'Quả cam', icon: '🍊' },
        { name: 'Dưa hấu', icon: '🍉' },
        { name: 'Dâu tây', icon: '🍓' },
        { name: 'Quả nho', icon: '🍇' },
        { name: 'Quả xoài', icon: '🥭' },
        { name: 'Quả dứa', icon: '🍍' }
      ],
      vehicles: [
        { name: 'Ô tô', icon: '🚗' },
        { name: 'Xe buýt', icon: '🚌' },
        { name: 'Tàu hỏa', icon: '🚂' },
        { name: 'Máy bay', icon: '✈️' },
        { name: 'Tàu thủy', icon: '🚢' },
        { name: 'Xe đạp', icon: '🚲' },
        { name: 'Tên lửa', icon: '🚀' },
        { name: 'Xe tải', icon: '🚚' }
      ]
    };

    this.currentTheme = 'animals';
    this.pairCount = 6;
    this.animals = this.themes.animals.slice(0, this.pairCount);

    this.cards = [];
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.moves = 0;
    this.isLocked = false;

    this.init();
  }

  init() {
    if (this.btnReset) {
      this.btnReset.addEventListener('click', () => {
        window.soundSys.playPop();
        this.resetGame();
      });
    }

    if (this.themeSelect) {
      this.themeSelect.addEventListener('change', (e) => {
        this.currentTheme = e.target.value || 'animals';
        window.soundSys.playPop();
        this.resetGame();
      });
    }

    if (this.pairsSelect) {
      this.pairsSelect.addEventListener('change', (e) => {
        this.pairCount = parseInt(e.target.value, 10) || 6;
        window.soundSys.playPop();
        this.resetGame();
      });
    }

    // Preload match praises for instant 0ms playback
    if (window.soundSys && typeof window.soundSys.preloadAudio === 'function') {
      Object.values(this.themes).flat().forEach(a => {
        window.soundSys.preloadAudio(`Tìm thấy một cặp ${a.name} rồi nè bé ơi!`);
      });
      window.soundSys.preloadAudio(`Hoan hô! Bé đã tìm đủ hết tất cả các cặp rồi nè! Bé giỏi quá chừng luôn!`);
    }

    this.resetGame();
  }

  resetGame() {
    if (!this.grid) return;
    const pool = this.themes[this.currentTheme] || this.themes.animals;
    this.animals = pool.slice(0, Math.min(this.pairCount, pool.length));

    this.grid.innerHTML = '';
    this.grid.classList.toggle('grid-8-pairs', this.animals.length === 8);
    this.matchedPairs = 0;
    this.moves = 0;
    this.flippedCards = [];
    this.isLocked = false;

    if (this.pairsEl) this.pairsEl.textContent = `0 / ${this.animals.length}`;
    if (this.movesEl) this.movesEl.textContent = '0';

    // Duplicate cards to form pairs
    const deck = [...this.animals, ...this.animals]
      .map((item, index) => ({ ...item, id: index }))
      .sort(() => Math.random() - 0.5);

    this.cards = deck;

    deck.forEach(item => {
      const card = document.createElement('div');
      card.className = 'memory-card-item';
      card.dataset.name = item.name;

      card.innerHTML = `
        <div class="card-inner">
          <div class="card-front">
            <span class="card-front-icon">❓</span>
          </div>
          <div class="card-back">
            <span class="card-back-icon">${item.icon}</span>
            <span class="card-back-name">${item.name}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => this.handleFlip(card, item));
      this.grid.appendChild(card);
    });
  }

  handleFlip(cardEl, item) {
    if (this.isLocked) return;
    if (cardEl.classList.contains('flipped') || cardEl.classList.contains('matched')) return;

    window.soundSys.playCardFlip();
    cardEl.classList.add('flipped');
    this.flippedCards.push({ el: cardEl, item: item });

    if (this.flippedCards.length === 2) {
      this.moves++;
      this.movesEl.textContent = this.moves;
      this.checkMatch();
    }
  }

  checkMatch() {
    this.isLocked = true;
    const [c1, c2] = this.flippedCards;

    if (c1.item.name === c2.item.name) {
      // Match!
      setTimeout(() => {
        window.soundSys.playCorrect();
        c1.el.classList.add('matched');
        c2.el.classList.add('matched');
        this.matchedPairs++;
        this.pairsEl.textContent = `${this.matchedPairs} / ${this.animals.length}`;

        window.soundSys.speak(`Tìm thấy một cặp ${c1.item.name} rồi nè bé ơi!`);

        this.flippedCards = [];
        this.isLocked = false;

        if (this.matchedPairs === this.animals.length) {
          this.handleWin();
        }
      }, 500);
    } else {
      // Not match
      setTimeout(() => {
        window.soundSys.playWrong();
        c1.el.classList.remove('flipped');
        c2.el.classList.remove('flipped');
        this.flippedCards = [];
        this.isLocked = false;
      }, 1000);
    }
  }

  handleWin() {
    setTimeout(() => {
      window.soundSys.playFanfare();
      window.rewards.triggerConfetti(70);
      window.rewards.addStars(3, "Bé hoàn thành trò chơi lật thẻ trí nhớ!");
      window.rewards.recordActivity('memoryWon', 1);

      window.soundSys.speak(`Hoan hô! Bé đã tìm đủ hết tất cả các cặp con vật rồi nè! Bé giỏi quá chừng luôn!`);
    }, 600);
  }
}

// ---------------- 3. WHACK-A-MOLE GAME (ĐẬP CHUỘT NHANH) ----------------
class WhackGame {
  constructor() {
    this.grid = document.getElementById('whackGrid');
    this.scoreEl = document.getElementById('whackScore');
    this.timerEl = document.getElementById('whackTimer');
    this.livesEl = document.getElementById('whackLives');
    this.targetEl = document.getElementById('whackTargetText');
    this.btnSpeak = document.getElementById('btnWhackSpeak');
    this.startOverlay = document.getElementById('whackStartOverlay');
    this.btnStart = document.getElementById('btnStartWhackGame');

    this.isPlaying = false;
    this.score = 0;
    this.timeLeft = 45;
    this.lives = 3;
    this.mode = 'math';
    this.target = null;
    this.targetDisplay = '';
    this.targetPrompt = '';
    this.spawnTimer = null;
    this.gameTimer = null;
    this.hideTimers = [];
    this.holes = [];
    this.cycleCount = 0;

    this.letters = ['A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Ô', 'Ơ', 'P', 'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y'];

    this.init();
  }

  init() {
    if (this.grid) {
      this.holes = Array.from(this.grid.querySelectorAll('.mole-hole'));
      this.holes.forEach(hole => {
        hole.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.handleWhack(hole);
        });
      });
    }

    if (this.btnStart) {
      this.btnStart.addEventListener('click', () => {
        const modeRadio = document.querySelector('input[name="whackMode"]:checked');
        this.mode = modeRadio ? modeRadio.value : 'math';
        this.startGame();
      });
    }

    if (this.btnSpeak) {
      this.btnSpeak.addEventListener('click', () => {
        if (this.targetPrompt) window.soundSys.speak(this.targetPrompt);
      });
    }
  }

  startGame() {
    this.stopGame(false);
    this.isPlaying = true;
    this.score = 0;
    this.timeLeft = 45;
    this.lives = 3;
    this.cycleCount = 0;

    if (this.scoreEl) this.scoreEl.textContent = '0';
    if (this.timerEl) this.timerEl.textContent = '45s';
    this.updateLivesDisplay();
    if (this.startOverlay) this.startOverlay.style.display = 'none';

    this.pickNewTarget();
    window.soundSys.speak(this.targetPrompt);

    this.spawnWave();
    this.spawnTimer = setInterval(() => {
      if (this.isPlaying) this.spawnWave();
    }, 2600);

    this.gameTimer = setInterval(() => {
      this.timeLeft--;
      if (this.timerEl) this.timerEl.textContent = `${this.timeLeft}s`;
      if (this.timeLeft <= 0) {
        this.endGame('Hết giờ rồi!');
      }
    }, 1000);
  }

  stopGame(showOverlay = true) {
    this.isPlaying = false;
    if (this.spawnTimer) { clearInterval(this.spawnTimer); this.spawnTimer = null; }
    if (this.gameTimer) { clearInterval(this.gameTimer); this.gameTimer = null; }
    this.hideTimers.forEach(id => clearTimeout(id));
    this.hideTimers = [];
    this.holes.forEach(h => {
      h.classList.remove('up', 'whacked', 'wrong-whack');
      h.dataset.value = '';
      h.dataset.hit = '';
    });
    if (showOverlay && this.startOverlay) {
      this.startOverlay.style.display = 'flex';
    }
  }

  updateLivesDisplay() {
    if (this.livesEl) this.livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
  }

  getPhonicName(char) {
    const map = {
      'A': 'A', 'Ă': 'Ă', 'Â': 'Â', 'B': 'Bờ', 'C': 'Cờ', 'D': 'Dờ', 'Đ': 'Đờ',
      'E': 'E', 'Ê': 'Ê', 'G': 'Gờ', 'H': 'Hờ', 'I': 'I', 'K': 'Ca', 'L': 'Lờ',
      'M': 'Mờ', 'N': 'Nờ', 'O': 'O', 'Ô': 'Ô', 'Ơ': 'Ơ', 'P': 'Pờ', 'Q': 'Quờ',
      'R': 'Rờ', 'S': 'Sờ', 'T': 'Tờ', 'U': 'U', 'Ư': 'Ư', 'V': 'Vờ', 'X': 'Xờ', 'Y': 'I dài'
    };
    return map[char] || char;
  }

  pickNewTarget() {
    if (this.mode === 'math') {
      const a = Math.floor(Math.random() * 6) + 1;
      const b = Math.floor(Math.random() * (10 - a)) + 1;
      const sum = a + b;
      this.target = String(sum);
      this.targetDisplay = `${a} + ${b} = ?`;
      this.targetPrompt = `Đập chú chuột mang kết quả của ${a} cộng ${b} nhé!`;
    } else {
      const ch = this.letters[Math.floor(Math.random() * this.letters.length)];
      this.target = ch;
      this.targetDisplay = ch;
      this.targetPrompt = `Đập chú chuột mang chữ ${this.getPhonicName(ch)} nhé!`;
    }
    if (this.targetEl) this.targetEl.textContent = this.targetDisplay;
  }

  spawnWave() {
    if (!this.isPlaying || this.holes.length === 0) return;

    this.holes.forEach(h => {
      h.classList.remove('up', 'whacked', 'wrong-whack');
      h.dataset.value = '';
      h.dataset.hit = '';
    });

    const indices = [...Array(this.holes.length).keys()].sort(() => Math.random() - 0.5);
    const count = Math.random() < 0.5 ? 2 : 3;
    const chosen = indices.slice(0, count);

    // Guarantee target mole appears every wave
    const values = [this.target];
    while (values.length < count) {
      let d;
      if (this.mode === 'math') {
        d = String(Math.floor(Math.random() * 10) + 1);
      } else {
        d = this.letters[Math.floor(Math.random() * this.letters.length)];
      }
      if (!values.includes(d)) values.push(d);
    }
    values.sort(() => Math.random() - 0.5);

    chosen.forEach((holeIdx, i) => {
      const hole = this.holes[holeIdx];
      const sign = hole.querySelector('.mole-sign');
      if (sign) sign.textContent = values[i];
      hole.dataset.value = values[i];
      hole.classList.add('up');

      const hideId = setTimeout(() => {
        hole.classList.remove('up');
      }, 2350);
      this.hideTimers.push(hideId);
    });
  }

  handleWhack(hole) {
    if (!this.isPlaying || !hole.classList.contains('up') || hole.dataset.hit === '1') return;
    hole.dataset.hit = '1';

    if (hole.dataset.value === this.target) {
      hole.classList.add('whacked');
      hole.classList.remove('up');
      this.score += 1;
      if (this.scoreEl) this.scoreEl.textContent = this.score;
      window.soundSys.playCorrect();
      window.rewards.addStars(1, `Đập trúng chú chuột mang đáp án ${this.target}!`);

      this.pickNewTarget();
      window.soundSys.speak(this.targetPrompt);
    } else {
      hole.classList.add('wrong-whack');
      window.soundSys.playWrong();
      this.lives--;
      this.updateLivesDisplay();
      setTimeout(() => hole.classList.remove('wrong-whack'), 450);

      if (this.lives <= 0) {
        this.endGame('Bé hết lượt rồi, cùng chơi lại nhé!');
      }
    }
  }

  endGame(message) {
    this.stopGame(false);
    window.rewards.setHighScore('whackHighScore', this.score);

    if (this.startOverlay) {
      this.startOverlay.style.display = 'flex';
      this.startOverlay.innerHTML = `
        <h3>🎉 Trò chơi kết thúc!</h3>
        <p style="font-size: 1.4rem; color: #b45309; font-weight:800;">Bé đã đập đúng <strong>${this.score}</strong> chú chuột!</p>
        <p>${message}</p>
        <div class="mode-select">
          <label><input type="radio" name="whackMode" value="math" ${this.mode === 'math' ? 'checked' : ''}> ➕ Tính nhẩm nhanh (1 - 10)</label>
          <label><input type="radio" name="whackMode" value="letters" ${this.mode === 'letters' ? 'checked' : ''}> 🔤 Tìm chữ cái (A - Y)</label>
        </div>
        <button class="btn-primary" id="btnPlayAgainWhack">🔄 Chơi lại ngay!</button>
      `;
      const btnAgain = document.getElementById('btnPlayAgainWhack');
      if (btnAgain) {
        btnAgain.addEventListener('click', () => {
          const modeRadio = document.querySelector('input[name="whackMode"]:checked');
          this.mode = modeRadio ? modeRadio.value : 'math';
          this.startGame();
        });
      }
    }

    if (this.score >= 5) {
      window.rewards.triggerConfetti(50);
      window.soundSys.playFanfare();
    }
  }
}

// ---------------- 4. FRUIT CATCH GAME (HỨNG QUẢ VUI) ----------------
class CatchGame {
  constructor() {
    this.stage = document.getElementById('catchStage');
    this.basket = document.getElementById('catchBasket');
    this.scoreEl = document.getElementById('catchScore');
    this.timerEl = document.getElementById('catchTimer');
    this.livesEl = document.getElementById('catchLives');
    this.targetEl = document.getElementById('catchTargetText');
    this.btnSpeak = document.getElementById('btnCatchSpeak');
    this.startOverlay = document.getElementById('catchStartOverlay');
    this.btnStart = document.getElementById('btnStartCatchGame');
    this.btnLeft = document.getElementById('btnCatchLeft');
    this.btnRight = document.getElementById('btnCatchRight');

    this.isPlaying = false;
    this.score = 0;
    this.timeLeft = 45;
    this.lives = 3;
    this.mode = 'math';
    this.target = null;
    this.targetDisplay = '';
    this.targetPrompt = '';
    this.basketPercent = 50;
    this.items = [];
    this.spawnTimer = null;
    this.gameTimer = null;
    this.rafId = null;

    this.fruitIcons = ['🍎', '🍊', '🍐', '🍑', '🍓', '🥭', '🍒', '🍇'];
    this.englishPool = [
      { word: 'Apple', vn: 'Quả táo', icon: '🍎' },
      { word: 'Banana', vn: 'Quả chuối', icon: '🍌' },
      { word: 'Cat', vn: 'Con mèo', icon: '🐱' },
      { word: 'Dog', vn: 'Con chó', icon: '🐶' },
      { word: 'Star', vn: 'Ngôi sao', icon: '⭐' },
      { word: 'Sun', vn: 'Mặt trời', icon: '☀️' },
      { word: 'Car', vn: 'Xe ô tô', icon: '🚗' },
      { word: 'Fish', vn: 'Con cá', icon: '🐟' },
      { word: 'Book', vn: 'Quyển sách', icon: '📖' },
      { word: 'Flower', vn: 'Bông hoa', icon: '🌸' }
    ];

    this.init();
  }

  init() {
    if (this.btnStart) {
      this.btnStart.addEventListener('click', () => {
        const modeRadio = document.querySelector('input[name="catchMode"]:checked');
        this.mode = modeRadio ? modeRadio.value : 'math';
        this.startGame();
      });
    }

    if (this.btnSpeak) {
      this.btnSpeak.addEventListener('click', () => {
        if (!this.targetPrompt) return;
        if (this.mode === 'english') {
          window.soundSys.speakEnglish(this.target);
        } else {
          window.soundSys.speak(this.targetPrompt);
        }
      });
    }

    // Move basket with pointer inside stage
    if (this.stage) {
      const moveFromEvent = (e) => {
        if (!this.isPlaying) return;
        const rect = this.stage.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = Math.max(8, Math.min(92, (x / rect.width) * 100));
        this.setBasketPosition(pct);
      };
      this.stage.addEventListener('pointermove', (e) => {
        if (e.buttons === 1 || e.pointerType === 'mouse' || e.pointerType === 'touch') {
          moveFromEvent(e);
        }
      });
      this.stage.addEventListener('pointerdown', moveFromEvent);
    }

    // Mobile arrow buttons
    if (this.btnLeft) {
      this.btnLeft.addEventListener('click', () => this.moveBasket(-12));
    }
    if (this.btnRight) {
      this.btnRight.addEventListener('click', () => this.moveBasket(12));
    }

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (!this.isPlaying) return;
      const catchTab = document.getElementById('tab-catch');
      if (!catchTab || !catchTab.classList.contains('active')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.moveBasket(-10); }
      if (e.key === 'ArrowRight') { e.preventDefault(); this.moveBasket(10); }
    });
  }

  moveBasket(deltaPct) {
    this.setBasketPosition(Math.max(8, Math.min(92, this.basketPercent + deltaPct)));
  }

  setBasketPosition(pct) {
    this.basketPercent = pct;
    if (this.basket) {
      this.basket.style.left = `${pct}%`;
    }
  }

  startGame() {
    this.stopGame(false);
    this.isPlaying = true;
    this.score = 0;
    this.timeLeft = 45;
    this.lives = 3;
    this.setBasketPosition(50);

    if (this.scoreEl) this.scoreEl.textContent = '0';
    if (this.timerEl) this.timerEl.textContent = '45s';
    this.updateLivesDisplay();
    if (this.startOverlay) this.startOverlay.style.display = 'none';

    this.pickNewTarget();
    this.spawnItem(true);

    this.spawnTimer = setInterval(() => {
      if (this.isPlaying && this.items.length < 6) {
        this.spawnItem(Math.random() < 0.45);
      }
    }, 1450);

    this.gameTimer = setInterval(() => {
      this.timeLeft--;
      if (this.timerEl) this.timerEl.textContent = `${this.timeLeft}s`;
      if (this.timeLeft <= 0) {
        this.endGame('Hết giờ rồi!');
      }
    }, 1000);

    this.rafId = requestAnimationFrame(() => this.loop());
  }

  stopGame(showOverlay = true) {
    this.isPlaying = false;
    if (this.spawnTimer) { clearInterval(this.spawnTimer); this.spawnTimer = null; }
    if (this.gameTimer) { clearInterval(this.gameTimer); this.gameTimer = null; }
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    this.items.forEach(it => { if (it.el && it.el.parentNode) it.el.parentNode.removeChild(it.el); });
    this.items = [];
    if (showOverlay && this.startOverlay) {
      this.startOverlay.style.display = 'flex';
    }
  }

  updateLivesDisplay() {
    if (this.livesEl) this.livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
  }

  pickNewTarget() {
    if (this.mode === 'math') {
      const a = Math.floor(Math.random() * 6) + 1;
      const b = Math.floor(Math.random() * (10 - a)) + 1;
      const sum = a + b;
      this.target = String(sum);
      this.targetDisplay = `${a} + ${b} = ?`;
      this.targetPrompt = `Hứng quả có kết quả ${a} cộng ${b} nhé!`;
      if (this.targetEl) this.targetEl.textContent = this.targetDisplay;
      window.soundSys.speak(this.targetPrompt);
    } else {
      const chosen = this.englishPool[Math.floor(Math.random() * this.englishPool.length)];
      this.target = chosen.word;
      this.targetDisplay = `${chosen.vn}`;
      this.targetPrompt = chosen.word;
      if (this.targetEl) this.targetEl.textContent = this.targetDisplay;
      window.soundSys.speakEnglish(chosen.word);
    }
  }

  spawnItem(forceTarget = false) {
    if (!this.stage || !this.isPlaying) return;

    let label = this.target;
    let icon = this.fruitIcons[Math.floor(Math.random() * this.fruitIcons.length)];

    if (this.mode === 'math') {
      if (!forceTarget) {
        label = String(Math.floor(Math.random() * 10) + 1);
      }
    } else {
      const pickObj = forceTarget
        ? (this.englishPool.find(x => x.word === this.target) || this.englishPool[0])
        : this.englishPool[Math.floor(Math.random() * this.englishPool.length)];
      label = pickObj.word;
      icon = pickObj.icon;
    }

    const el = document.createElement('div');
    el.className = 'falling-item';
    el.innerHTML = `<span class="falling-icon">${icon}</span><span class="falling-label">${label}</span>`;

    const leftPct = 8 + Math.random() * 82;
    el.style.left = `${leftPct}%`;
    el.style.top = '-70px';

    this.stage.appendChild(el);
    this.items.push({
      el,
      value: label,
      leftPct,
      y: -70,
      speed: 1.8 + Math.random() * 1.1
    });
  }

  loop() {
    if (!this.isPlaying || !this.stage) return;

    const stageH = this.stage.clientHeight;
    const basketRect = this.basket ? this.basket.getBoundingClientRect() : null;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.y += it.speed;
      it.el.style.top = `${it.y}px`;

      // Check collision with basket
      if (basketRect) {
        const ir = it.el.getBoundingClientRect();
        const hit = !(
          ir.right < basketRect.left + 8 ||
          ir.left > basketRect.right - 8 ||
          ir.bottom < basketRect.top + 8 ||
          ir.top > basketRect.bottom - 8
        );
        if (hit) {
          if (it.el.parentNode) it.el.parentNode.removeChild(it.el);
          this.items.splice(i, 1);

          if (it.value === this.target) {
            this.score += 1;
            if (this.scoreEl) this.scoreEl.textContent = this.score;
            window.soundSys.playCorrect();
            window.rewards.addStars(1, `Hứng đúng ${it.value} rồi!`);
            if (this.basket) {
              this.basket.classList.add('catch-pop');
              setTimeout(() => this.basket.classList.remove('catch-pop'), 260);
            }
            this.pickNewTarget();
          } else {
            window.soundSys.playWrong();
            this.lives--;
            this.updateLivesDisplay();
            if (this.basket) {
              this.basket.classList.add('catch-shake');
              setTimeout(() => this.basket.classList.remove('catch-shake'), 350);
            }
            if (this.lives <= 0) {
              this.endGame('Bé hết lượt rồi, cùng chơi lại nhé!');
              return;
            }
          }
          continue;
        }
      }

      if (it.y > stageH + 40) {
        if (it.el.parentNode) it.el.parentNode.removeChild(it.el);
        this.items.splice(i, 1);
      }
    }

    this.rafId = requestAnimationFrame(() => this.loop());
  }

  endGame(message) {
    this.stopGame(false);
    window.rewards.setHighScore('catchHighScore', this.score);

    if (this.startOverlay) {
      this.startOverlay.style.display = 'flex';
      this.startOverlay.innerHTML = `
        <h3>🎉 Trò chơi kết thúc!</h3>
        <p style="font-size: 1.4rem; color: #b45309; font-weight:800;">Bé đã hứng đúng <strong>${this.score}</strong> quả thông minh!</p>
        <p>${message}</p>
        <div class="mode-select">
          <label><input type="radio" name="catchMode" value="math" ${this.mode === 'math' ? 'checked' : ''}> 🔢 Hứng kết quả phép tính</label>
          <label><input type="radio" name="catchMode" value="english" ${this.mode === 'english' ? 'checked' : ''}> 🇬🇧 Hứng từ Tiếng Anh đúng</label>
        </div>
        <button class="btn-primary" id="btnPlayAgainCatch">🔄 Chơi lại ngay!</button>
      `;
      const btnAgain = document.getElementById('btnPlayAgainCatch');
      if (btnAgain) {
        btnAgain.addEventListener('click', () => {
          const modeRadio = document.querySelector('input[name="catchMode"]:checked');
          this.mode = modeRadio ? modeRadio.value : 'math';
          this.startGame();
        });
      }
    }

    if (this.score >= 5) {
      window.rewards.triggerConfetti(50);
      window.soundSys.playFanfare();
    }
  }
}

// Global instances
window.balloonGame = null;
window.memoryGame = null;
window.whackGame = null;
window.catchGame = null;
