const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const restartBtn = document.getElementById("restart-btn");
const dirBtns = document.querySelectorAll(".mobile-controls button");

const box = 18;
const gridCount = canvas.width / box;

let snake = [];
let direction = "RIGHT";
let nextDirection = "RIGHT";
let food = {};
let score = 0;
let bestScore = Number(localStorage.getItem("neonsnake_best")) || 0;
let gameLoop = null;
let isGameOver = false;

bestScoreEl.textContent = bestScore;

function spawnFood() {
  food = {
    x: Math.floor(Math.random() * gridCount) * box,
    y: Math.floor(Math.random() * gridCount) * box
  };
  if (snake.some((seg) => seg.x === food.x && seg.y === food.y)) {
    spawnFood();
  }
}

function initGame() {
  clearInterval(gameLoop);
  snake = [
    { x: 5 * box, y: 10 * box },
    { x: 4 * box, y: 10 * box },
    { x: 3 * box, y: 10 * box }
  ];
  direction = "RIGHT";
  nextDirection = "RIGHT";
  score = 0;
  isGameOver = false;
  scoreEl.textContent = score;
  spawnFood();
  gameLoop = setInterval(draw, 110);
}

function setDirection(newDir) {
  if (newDir === "LEFT" && direction !== "RIGHT") nextDirection = "LEFT";
  if (newDir === "UP" && direction !== "DOWN") nextDirection = "UP";
  if (newDir === "RIGHT" && direction !== "LEFT") nextDirection = "RIGHT";
  if (newDir === "DOWN" && direction !== "UP") nextDirection = "DOWN";
}

document.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
  }
  if (e.key === "ArrowLeft") setDirection("LEFT");
  if (e.key === "ArrowUp") setDirection("UP");
  if (e.key === "ArrowRight") setDirection("RIGHT");
  if (e.key === "ArrowDown") setDirection("DOWN");
});

dirBtns.forEach((btn) => {
  btn.addEventListener("click", () => setDirection(btn.dataset.dir));
});

function draw() {
  direction = nextDirection;

  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw food
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(food.x + box / 2, food.y + box / 2, box / 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Draw snake
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#4ade80" : "#16a34a";
    ctx.fillRect(segment.x + 1, segment.y + 1, box - 2, box - 2);
  });

  let headX = snake[0].x;
  let headY = snake[0].y;

  if (direction === "LEFT") headX -= box;
  if (direction === "UP") headY -= box;
  if (direction === "RIGHT") headX += box;
  if (direction === "DOWN") headY += box;

  // Check collisions
  const hitWall = headX < 0 || headX >= canvas.width || headY < 0 || headY >= canvas.height;
  const hitSelf = snake.some((seg) => seg.x === headX && seg.y === headY);

  if (hitWall || hitSelf) {
    clearInterval(gameLoop);
    isGameOver = true;
    ctx.fillStyle = "rgba(2, 6, 23, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 24px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Game Over!", canvas.width / 2, canvas.height / 2);
    return;
  }

  const newHead = { x: headX, y: headY };

  if (headX === food.x && headY === food.y) {
    score++;
    scoreEl.textContent = score;
    if (score > bestScore) {
      bestScore = score;
      bestScoreEl.textContent = bestScore;
      localStorage.setItem("neonsnake_best", bestScore);
    }
    spawnFood();
  } else {
    snake.pop();
  }

  snake.unshift(newHead);
}

restartBtn.addEventListener("click", initGame);

initGame();
