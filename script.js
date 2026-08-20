// Simple Pong game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const W = canvas.width;
const H = canvas.height;

// Game objects
const paddle = {
  width: 12,
  height: 80,
  x: 20,
  y: H/2 - 40,
  speed: 6
};
const paddleRight = {
  width: 12,
  height: 80,
  x: W - 20 - 12,
  y: H/2 - 40,
  speed: 4.2
};
const ball = {
  radius: 8,
  x: W/2,
  y: H/2,
  speed: 5,
  vx: 5,
  vy: 2
};

let playerScore = 0;
let computerScore = 0;

let upPressed = false;
let downPressed = false;
let useMouse = true;

// Init ball velocity with slight random angle
function resetBall(servingToRight=true){
  ball.x = W/2;
  ball.y = H/2;
  const angle = (Math.random() * Math.PI/4) - (Math.PI/8); // -22.5deg..22.5deg
  const speed = 5;
  ball.vx = (servingToRight ? 1 : -1) * speed * Math.cos(angle);
  ball.vy = speed * Math.sin(angle);
}

// Draw utilities
function drawRect(x,y,w,h,color='#fff'){
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}
function drawCircle(x,y,r,color='#fff'){
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
}
function drawNet(){
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  const step = 16;
  for(let y=0;y<H;y+=step*2){
    ctx.fillRect(W/2-1, y, 2, step);
  }
}

// Game loop
function update(){
  // Player paddle movement (keyboard)
  if (!useMouse) {
    if (upPressed) paddle.y -= paddle.speed;
    if (downPressed) paddle.y += paddle.speed;
  }
  // Clamp paddles
  paddle.y = Math.max(0, Math.min(H - paddle.height, paddle.y));
  // Simple AI for right paddle
  const targetY = ball.y - paddleRight.height/2;
  if (paddleRight.y + paddleRight.height/2 < ball.y - 6) {
    paddleRight.y += paddleRight.speed;
  } else if (paddleRight.y + paddleRight.height/2 > ball.y + 6) {
    paddleRight.y -= paddleRight.speed;
  }
  paddleRight.y = Math.max(0, Math.min(H - paddleRight.height, paddleRight.y));

  // Ball movement
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Wall collisions (top/bottom)
  if (ball.y - ball.radius <= 0) {
    ball.y = ball.radius;
    ball.vy *= -1;
  } else if (ball.y + ball.radius >= H) {
    ball.y = H - ball.radius;
    ball.vy *= -1;
  }

  // Paddle collisions
  // Left paddle
  if (ball.x - ball.radius <= paddle.x + paddle.width) {
    if (ball.y >= paddle.y && ball.y <= paddle.y + paddle.height) {
      ball.x = paddle.x + paddle.width + ball.radius;
      ball.vx *= -1.05; // slightly increase speed on hit
      // change angle depending on hit position
      const hitPos = (ball.y - (paddle.y + paddle.height/2)) / (paddle.height/2);
      ball.vy = hitPos * 6;
    }
  }
  // Right paddle
  if (ball.x + ball.radius >= paddleRight.x) {
    if (ball.y >= paddleRight.y && ball.y <= paddleRight.y + paddleRight.height) {
      ball.x = paddleRight.x - ball.radius;
      ball.vx *= -1.05;
      const hitPos = (ball.y - (paddleRight.y + paddleRight.height/2)) / (paddleRight.height/2);
      ball.vy = hitPos * 6;
    }
  }

  // Scoring
  if (ball.x < 0) {
    // computer scores
    computerScore++;
    updateScoreboard();
    resetBall(true);
  } else if (ball.x > W) {
    playerScore++;
    updateScoreboard();
    resetBall(false);
  }
}

function draw(){
  // Clear
  ctx.clearRect(0,0,W,H);
  // Background subtle
  ctx.fillStyle = '#071428';
  ctx.fillRect(0,0,W,H);

  drawNet();
  // Paddles
  drawRect(paddle.x, paddle.y, paddle.width, paddle.height, '#00e5a8');
  drawRect(paddleRight.x, paddleRight.y, paddleRight.width, paddleRight.height, '#ff6b6b');
  // Ball
  drawCircle(ball.x, ball.y, ball.radius, '#ffffff');
}

function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}

// Input handlers
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  // Center paddle on mouse Y
  paddle.y = mouseY - paddle.height/2;
  paddle.y = Math.max(0, Math.min(H - paddle.height, paddle.y));
  useMouse = true;
});
canvas.addEventListener('mouseenter', () => { useMouse = true; });

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'Up') {
    upPressed = true; useMouse=false;
  } else if (e.key === 'ArrowDown' || e.key === 'Down') {
    downPressed = true; useMouse=false;
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'Up') upPressed = false;
  else if (e.key === 'ArrowDown' || e.key === 'Down') downPressed = false;
});

// Scoreboard
const playerScoreEl = document.getElementById('playerScore');
const computerScoreEl = document.getElementById('computerScore');
function updateScoreboard(){
  playerScoreEl.textContent = playerScore;
  computerScoreEl.textContent = computerScore;
}

// Restart button
document.getElementById('restartBtn').addEventListener('click', () => {
  playerScore = 0;
  computerScore = 0;
  updateScoreboard();
  resetBall(Math.random() > 0.5);
});

// Start
resetBall(Math.random() > 0.5);
updateScoreboard();
requestAnimationFrame(loop);
