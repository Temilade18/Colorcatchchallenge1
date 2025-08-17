
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
resizeCanvas();

let score = 0, lives = 10, level = 1;
let balls = [], basket, targetColor, isRunning = false, muted = false;
let lastLevelTime = Date.now();

const baseColors = ["red", "blue", "green", "yellow", "purple", "orange", "cyan"];
let availableColors = baseColors.slice(0, 4);

const bgMusic = document.getElementById("bgMusic");
const catchSound = document.getElementById("catchSound");
const failSound = document.getElementById("failSound");

function resizeCanvas() {
  canvas.width = window.innerWidth * 0.9;
  canvas.height = window.innerHeight * 0.6;
}
window.addEventListener("resize", resizeCanvas);

class Basket {
  constructor() {
    this.width = 100;
    this.height = 20;
    this.x = canvas.width / 2 - this.width / 2;
    this.y = canvas.height - this.height - 10;
    this.speed = 5;
    this.targetX = this.x;
  }
  draw() {
    ctx.fillStyle = "black";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
  update() {
    this.x += (this.targetX - this.x) * 0.1; // smooth movement
    this.x = Math.max(0, Math.min(canvas.width - this.width, this.x));
  }
}

class Ball {
  constructor(color) {
    this.color = color;
    this.radius = 12;
    this.x = Math.random() * (canvas.width - this.radius * 2) + this.radius;
    this.y = -this.radius;
    this.speed = 1 + level * 0.3;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.closePath();
  }
  update() {
    this.y += this.speed;
  }
}

function spawnBall() {
  if (Math.random() < 0.45) {
    balls.push(new Ball(targetColor));
  } else {
    const color = availableColors[Math.floor(Math.random() * availableColors.length)];
    balls.push(new Ball(color));
  }
}

function updateGame() {
  if (!isRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  basket.update();
  basket.draw();

  balls.forEach((ball, index) => {
    ball.update();
    ball.draw();

    if (ball.y + ball.radius >= basket.y &&
        ball.x > basket.x &&
        ball.x < basket.x + basket.width) {
      if (ball.color === targetColor) {
        score++;
        if (!muted) catchSound.play();
      } else {
        lives--;
        if (!muted) failSound.play();
      }
      balls.splice(index, 1);
      updateHUD();
    } else if (ball.y - ball.radius > canvas.height) {
      balls.splice(index, 1);
      lives--;
      updateHUD();
    }
  });

  if (Date.now() - lastLevelTime >= 60000) {
    level++;
    lastLevelTime = Date.now();
    if (level <= baseColors.length) {
      availableColors = baseColors.slice(0, 4 + (level - 1));
    }
    targetColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    document.getElementById("targetColor").textContent = targetColor;
    document.getElementById("targetColor").style.color = targetColor;
  }

  if (lives <= 0) {
    isRunning = false;
    alert("Game Over! Your score: " + score);
  }

  if (Math.random() < 0.02) spawnBall();
  requestAnimationFrame(updateGame);
}

function updateHUD() {
  document.getElementById("score").textContent = score;
  document.getElementById("lives").textContent = lives;
  document.getElementById("level").textContent = level;
}

document.getElementById("startBtn").addEventListener("click", () => {
  if (!isRunning) {
    score = 0; lives = 10; level = 1;
    availableColors = baseColors.slice(0, 4);
    targetColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    document.getElementById("targetColor").textContent = targetColor;
    document.getElementById("targetColor").style.color = targetColor;
    basket = new Basket();
    balls = [];
    updateHUD();
    isRunning = true;
    lastLevelTime = Date.now();
    if (!muted) bgMusic.play();
    updateGame();
  }
});

document.getElementById("pauseBtn").addEventListener("click", () => {
  isRunning = !isRunning;
  if (isRunning) updateGame();
});

document.getElementById("muteBtn").addEventListener("click", () => {
  muted = !muted;
  if (muted) {
    bgMusic.pause();
    document.getElementById("muteBtn").textContent = "Unmute";
  } else {
    bgMusic.play();
    document.getElementById("muteBtn").textContent = "Mute";
  }
});

// Touch controls
document.getElementById("leftBtn").addEventListener("touchstart", () => {
  basket.targetX -= 50;
});
document.getElementById("rightBtn").addEventListener("touchstart", () => {
  basket.targetX += 50;
});
