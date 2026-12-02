/**
 * Góc Giải Trí Arcade — 3 Mini Games tự code thuần HTML5 Canvas:
 * 1. Flappy Sting (bay vượt ống, skin giọt/lon Sting đỏ)
 * 2. Rắn Săn Mồi (ăn dâu Sting đỏ, tăng điểm)
 * 3. 2048 (ghép ô số kinh điển)
 */

export function initArcade({ canvas, scoreEl, bestEl, overlayEl, overlayTitleEl, overlaySubEl, startBtn, gameTabs, controlsHintEl, touchControlsEl }) {
  const ctx = canvas.getContext("2d");
  const W = 540;
  const H = 380;
  canvas.width = W;
  canvas.height = H;

  let currentGame = "flappy"; // 'flappy' | 'snake' | '2048'
  let isRunning = false;
  let score = 0;
  let animId = null;

  const storageKey = (g) => `sonwei_arcade_best_${g}`;
  const getBest = (g) => Number(localStorage.getItem(storageKey(g)) || 0);
  const saveBest = (g, val) => {
    const prev = getBest(g);
    if (val > prev) localStorage.setItem(storageKey(g), String(val));
    bestEl.textContent = String(Math.max(prev, val));
  };

  function updateScore(val) {
    score = val;
    scoreEl.textContent = String(score);
    saveBest(currentGame, score);
  }

  function showOverlay(title, sub, btnLabel = "Chơi ngay") {
    overlayTitleEl.textContent = title;
    overlaySubEl.textContent = sub;
    startBtn.textContent = btnLabel;
    overlayEl.classList.add("visible");
  }

  function hideOverlay() {
    overlayEl.classList.remove("visible");
  }

  /* ========================================================================
     GAME 1: FLAPPY STING
     ======================================================================== */
  const flappy = {
    birdY: H / 2,
    birdV: 0,
    gravity: 0.42,
    jump: -7.2,
    pipes: [],
    frame: 0,
    reset() {
      this.birdY = H / 2;
      this.birdV = 0;
      this.pipes = [];
      this.frame = 0;
      updateScore(0);
    },
    flap() {
      if (!isRunning) {
        startCurrentGame();
        return;
      }
      this.birdV = this.jump;
    },
    step() {
      this.frame++;
      this.birdV += this.gravity;
      this.birdY += this.birdV;

      if (this.frame % 95 === 1) {
        const gap = 126;
        const topH = 48 + Math.random() * (H - gap - 110);
        this.pipes.push({ x: W + 30, topH, gap, passed: false });
      }

      for (let i = this.pipes.length - 1; i >= 0; i--) {
        const p = this.pipes[i];
        p.x -= 2.8;

        // Va chạm
        const bx = 120;
        const br = 14;
        if (bx + br > p.x && bx - br < p.x + 54) {
          if (this.birdY - br < p.topH || this.birdY + br > p.topH + p.gap) {
            return gameOver("Hết lượt mất rồi!", `Bạn ghi được ${score} điểm`);
          }
        }

        if (!p.passed && p.x + 54 < bx) {
          p.passed = true;
          updateScore(score + 1);
        }

        if (p.x < -70) this.pipes.splice(i, 1);
      }

      if (this.birdY > H - 18 || this.birdY < 14) {
        return gameOver("Chạm biên rồi!", `Bạn ghi được ${score} điểm`);
      }

      this.draw();
    },
    draw() {
      // Nền trời chuyển sắc tươi sáng
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#123859");
      sky.addColorStop(0.65, "#1c627a");
      sky.addColorStop(1, "#2a8b94");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Mây nhẹ
      ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 165 - this.frame * 0.4) % (W + 120) + (W + 120)) % (W + 120) - 60;
        ctx.beginPath();
        ctx.arc(cx, 70 + (i % 2) * 38, 28, 0, Math.PI * 2);
        ctx.arc(cx + 22, 65 + (i % 2) * 38, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cột ống
      for (const p of this.pipes) {
        const pipeGrad = ctx.createLinearGradient(p.x, 0, p.x + 54, 0);
        pipeGrad.addColorStop(0, "#34d399");
        pipeGrad.addColorStop(0.5, "#6ee7b7");
        pipeGrad.addColorStop(1, "#059669");
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(p.x, 0, 54, p.topH);
        ctx.fillRect(p.x - 4, p.topH - 16, 62, 16);

        const botY = p.topH + p.gap;
        ctx.fillRect(p.x, botY, 54, H - botY);
        ctx.fillRect(p.x - 4, botY, 62, 16);
      }

      // Mặt đất cỏ xanh
      ctx.fillStyle = "#0b2e3d";
      ctx.fillRect(0, H - 16, W, 16);

      // Nhân vật: Lon/Chai Sting Đỏ mini có cánh!
      ctx.save();
      ctx.translate(120, this.birdY);
      ctx.rotate(Math.max(-0.45, Math.min(0.6, this.birdV * 0.06)));

      // Cánh trắng vỗ
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-8, Math.sin(this.frame * 0.35) * 4, 11, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Thân Sting đỏ
      ctx.fillStyle = "#e81c28";
      ctx.beginPath();
      ctx.roundRect(-12, -16, 24, 30, 8);
      ctx.fill();
      // Nắp đỏ đậm & nhãn đen
      ctx.fillStyle = "#111111";
      ctx.fillRect(-12, -4, 24, 10);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 8px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("STING", 0, 4);
      ctx.restore();
    },
  };

  /* ========================================================================
     GAME 2: RẮN SĂN MỒI (NEON SNAKE)
     ======================================================================== */
  const snake = {
    grid: 20,
    cols: Math.floor(W / 20), // 27
    rows: Math.floor(H / 20), // 19
    body: [],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 18, y: 9 },
    tickCount: 0,
    reset() {
      this.body = [
        { x: 9, y: 9 },
        { x: 8, y: 9 },
        { x: 7, y: 9 },
      ];
      this.dir = { x: 1, y: 0 };
      this.nextDir = { x: 1, y: 0 };
      this.tickCount = 0;
      this.spawnFood();
      updateScore(0);
    },
    spawnFood() {
      let fx, fy;
      do {
        fx = Math.floor(Math.random() * this.cols);
        fy = Math.floor(Math.random() * this.rows);
      } while (this.body.some((s) => s.x === fx && s.y === fy));
      this.food = { x: fx, y: fy };
    },
    setDir(dx, dy) {
      if (this.dir.x + dx === 0 && this.dir.y + dy === 0) return;
      this.nextDir = { x: dx, y: dy };
    },
    step() {
      this.tickCount++;
      const speed = Math.max(4, 8 - Math.floor(score / 5));
      if (this.tickCount % speed !== 0) {
        this.draw();
        return;
      }

      this.dir = this.nextDir;
      const head = {
        x: this.body[0].x + this.dir.x,
        y: this.body[0].y + this.dir.y,
      };

      if (
        head.x < 0 ||
        head.x >= this.cols ||
        head.y < 0 ||
        head.y >= this.rows ||
        this.body.some((s) => s.x === head.x && s.y === head.y)
      ) {
        return gameOver("Đụng tường / tự cắn đuôi!", `Điểm của bạn: ${score}`);
      }

      this.body.unshift(head);
      if (head.x === this.food.x && head.y === this.food.y) {
        updateScore(score + 1);
        this.spawnFood();
      } else {
        this.body.pop();
      }

      this.draw();
    },
    draw() {
      ctx.fillStyle = "#0e293d";
      ctx.fillRect(0, 0, W, H);

      // Lưới mờ
      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += this.grid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += this.grid) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Mồi dâu Sting đỏ phát sáng
      const fx = this.food.x * this.grid + this.grid / 2;
      const fy = this.food.y * this.grid + this.grid / 2;
      ctx.fillStyle = "rgba(255, 77, 88, 0.28)";
      ctx.beginPath();
      ctx.arc(fx, fy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff3847";
      ctx.beginPath();
      ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      ctx.fill();

      // Thân rắn mint-cyan
      this.body.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? "#fbbf24" : idx % 2 === 0 ? "#34d399" : "#10b981";
        ctx.beginPath();
        ctx.roundRect(seg.x * this.grid + 2, seg.y * this.grid + 2, this.grid - 4, this.grid - 4, 6);
        ctx.fill();
      });
    },
  };

  /* ========================================================================
     GAME 3: 2048 MINI
     ======================================================================== */
  const g2048 = {
    board: [],
    reset() {
      this.board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
      this.addTile();
      this.addTile();
      updateScore(0);
      this.draw();
    },
    addTile() {
      const empties = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (this.board[r][c] === 0) empties.push([r, c]);
        }
      }
      if (!empties.length) return;
      const [r, c] = empties[Math.floor(Math.random() * empties.length)];
      this.board[r][c] = Math.random() < 0.88 ? 2 : 4;
    },
    slideRow(row) {
      let arr = row.filter((v) => v !== 0);
      let gained = 0;
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          gained += arr[i];
          arr[i + 1] = 0;
          i++;
        }
      }
      arr = arr.filter((v) => v !== 0);
      while (arr.length < 4) arr.push(0);
      return { arr, gained };
    },
    move(dir) {
      if (!isRunning) return;
      const prev = JSON.stringify(this.board);
      let totalGain = 0;

      if (dir === "left" || dir === "right") {
        for (let r = 0; r < 4; r++) {
          let row = [...this.board[r]];
          if (dir === "right") row.reverse();
          const res = this.slideRow(row);
          if (dir === "right") res.arr.reverse();
          this.board[r] = res.arr;
          totalGain += res.gained;
        }
      } else {
        for (let c = 0; c < 4; c++) {
          let col = [this.board[0][c], this.board[1][c], this.board[2][c], this.board[3][c]];
          if (dir === "down") col.reverse();
          const res = this.slideRow(col);
          if (dir === "down") res.arr.reverse();
          for (let r = 0; r < 4; r++) this.board[r][c] = res.arr[r];
          totalGain += res.gained;
        }
      }

      if (JSON.stringify(this.board) !== prev) {
        updateScore(score + totalGain);
        this.addTile();
        this.draw();
        if (!this.canMove()) {
          gameOver("Hết nước đi!", `Tổng điểm 2048: ${score}`);
        }
      }
    },
    canMove() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = this.board[r][c];
          if (v === 0) return true;
          if (r < 3 && this.board[r + 1][c] === v) return true;
          if (c < 3 && this.board[r][c + 1] === v) return true;
        }
      }
      return false;
    },
    draw() {
      ctx.fillStyle = "#14314a";
      ctx.fillRect(0, 0, W, H);

      const boardSize = 332;
      const startX = (W - boardSize) / 2;
      const startY = (H - boardSize) / 2;
      const gap = 10;
      const cell = (boardSize - gap * 5) / 4;

      ctx.fillStyle = "#1c4566";
      ctx.beginPath();
      ctx.roundRect(startX, startY, boardSize, boardSize, 18);
      ctx.fill();

      const colors = {
        0: ["rgba(255,255,255,0.08)", "#ffffff"],
        2: ["#fff5e6", "#163854"],
        4: ["#fde6c4", "#163854"],
        8: ["#fca5a5", "#ffffff"],
        16: ["#f87171", "#ffffff"],
        32: ["#ef4444", "#ffffff"],
        64: ["#dc2626", "#ffffff"],
        128: ["#38bdf8", "#0f2942"],
        256: ["#0ea5e9", "#ffffff"],
        512: ["#34d399", "#0f2942"],
        1024: ["#fbbf24", "#0f2942"],
        2048: ["#f43f5e", "#ffffff"],
      };

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = this.board[r][c];
          const [bg, fg] = colors[val] || ["#a855f7", "#ffffff"];
          const x = startX + gap + c * (cell + gap);
          const y = startY + gap + r * (cell + gap);

          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.roundRect(x, y, cell, cell, 12);
          ctx.fill();

          if (val > 0) {
            ctx.fillStyle = fg;
            ctx.font = `800 ${val >= 1024 ? 22 : val >= 128 ? 26 : 30}px 'Plus Jakarta Sans', sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(val), x + cell / 2, y + cell / 2 + 2);
          }
        }
      }
    },
  };

  /* ========================================================================
     ĐIỀU KHIỂN CHUNG
     ======================================================================== */
  function gameOver(title, sub) {
    isRunning = false;
    cancelAnimationFrame(animId);
    showOverlay(title, sub, "Chơi lại");
  }

  function loop() {
    if (!isRunning) return;
    if (currentGame === "flappy") flappy.step();
    else if (currentGame === "snake") snake.step();
    if (isRunning) animId = requestAnimationFrame(loop);
  }

  function startCurrentGame() {
    hideOverlay();
    isRunning = true;
    cancelAnimationFrame(animId);
    if (currentGame === "flappy") {
      flappy.reset();
      loop();
    } else if (currentGame === "snake") {
      snake.reset();
      loop();
    } else {
      g2048.reset();
    }
  }

  function selectGame(gameKey) {
    currentGame = gameKey;
    isRunning = false;
    cancelAnimationFrame(animId);
    bestEl.textContent = String(getBest(gameKey));
    scoreEl.textContent = "0";

    gameTabs.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.game === gameKey);
    });

    if (gameKey === "flappy") {
      controlsHintEl.textContent = "Nhấn Space hoặc chạm vào khung game để vỗ cánh!";
      touchControlsEl.dataset.mode = "tap";
      flappy.reset();
      flappy.draw();
      showOverlay("Flappy Sting", "Né các cột ống xanh để ghi điểm cùng chai Sting Đỏ", "Bắt đầu chơi");
    } else if (gameKey === "snake") {
      controlsHintEl.textContent = "Dùng phím Mũi tên / WASD hoặc cụm nút bên dưới để rẽ hướng.";
      touchControlsEl.dataset.mode = "dpad";
      snake.reset();
      snake.draw();
      showOverlay("Rắn Săn Mồi", "Ăn thật nhiều dâu Sting đỏ và đừng đụng tường nhé!", "Bắt đầu chơi");
    } else {
      controlsHintEl.textContent = "Dùng phím Mũi tên / WASD hoặc nút hướng bên dưới để gộp ô số.";
      touchControlsEl.dataset.mode = "dpad";
      g2048.reset();
      showOverlay("2048 Mini", "Gộp các ô giống nhau để chạm mốc 2048!", "Bắt đầu chơi");
    }
  }

  // Sự kiện nút UI
  startBtn.addEventListener("click", startCurrentGame);
  gameTabs.forEach((btn) => {
    btn.addEventListener("click", () => selectGame(btn.dataset.game));
  });

  canvas.addEventListener("pointerdown", () => {
    if (currentGame === "flappy") flappy.flap();
  });

  // Cụm điều khiển chạm trên màn hình
  touchControlsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const act = btn.dataset.action;
    if (act === "flap") {
      if (currentGame === "flappy") flappy.flap();
      return;
    }
    if (!isRunning) startCurrentGame();
    if (currentGame === "snake") {
      if (act === "up") snake.setDir(0, -1);
      if (act === "down") snake.setDir(0, 1);
      if (act === "left") snake.setDir(-1, 0);
      if (act === "right") snake.setDir(1, 0);
    } else if (currentGame === "2048") {
      g2048.move(act);
    }
  });

  // Bàn phím: chỉ chặn cuộn khi game đang chạy
  window.addEventListener("keydown", (e) => {
    if (!isRunning) return;
    const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", " "];
    if (keys.includes(e.key)) e.preventDefault();

    if (currentGame === "flappy" && (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W")) {
      flappy.flap();
    } else if (currentGame === "snake") {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") snake.setDir(0, -1);
      else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") snake.setDir(0, 1);
      else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") snake.setDir(-1, 0);
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") snake.setDir(1, 0);
    } else if (currentGame === "2048") {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") g2048.move("up");
      else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") g2048.move("down");
      else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") g2048.move("left");
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") g2048.move("right");
    }
  });

  selectGame("flappy");
}
