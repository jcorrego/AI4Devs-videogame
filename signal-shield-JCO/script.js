const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const comboEl = document.getElementById("combo");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const player = {
  x: WIDTH / 2,
  y: HEIGHT - 54,
  width: 138,
  height: 22,
  speed: 560,
  targetX: WIDTH / 2
};

const state = {
  running: false,
  paused: false,
  gameOver: false,
  score: 0,
  combo: 0,
  lives: 3,
  elapsed: 0,
  spawnTimer: 0,
  spawnEvery: 0.82,
  objects: [],
  particles: [],
  keys: new Set(),
  lastTime: 0
};

const types = {
  packet: {
    label: "Encrypted packet",
    color: "#45f0b4",
    radius: 17,
    points: 120,
    text: "TLS"
  },
  leak: {
    label: "Data leak",
    color: "#ff5d73",
    radius: 19,
    points: 180,
    text: "PII"
  },
  injection: {
    label: "Prompt injection",
    color: "#ffd166",
    radius: 21,
    points: 0,
    text: "!!"
  }
};

function resetGame() {
  state.running = true;
  state.paused = false;
  state.gameOver = false;
  state.score = 0;
  state.combo = 0;
  state.lives = 3;
  state.elapsed = 0;
  state.spawnTimer = 0;
  state.spawnEvery = 0.82;
  state.objects = [];
  state.particles = [];
  state.keys.clear();

  player.x = WIDTH / 2;
  player.targetX = WIDTH / 2;

  overlay.classList.add("hidden");
  updateHud();
  spawnObject();
}

function updateHud() {
  scoreEl.textContent = state.score;
  comboEl.textContent = state.combo;
  livesEl.textContent = state.lives;
}

function chooseType() {
  const roll = Math.random();
  if (roll < 0.55) return "packet";
  if (roll < 0.84) return "leak";
  return "injection";
}

function spawnObject() {
  const type = chooseType();
  const config = types[type];
  const margin = 52;

  state.objects.push({
    type,
    x: margin + Math.random() * (WIDTH - margin * 2),
    y: -32,
    radius: config.radius,
    speed: 155 + Math.random() * 105 + state.elapsed * 4,
    wobble: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI
  });
}

function addParticles(x, y, color, amount = 12) {
  for (let i = 0; i < amount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 190;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.25,
      color
    });
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updatePlayer(dt) {
  let direction = 0;

  if (state.keys.has("ArrowLeft") || state.keys.has("a")) direction -= 1;
  if (state.keys.has("ArrowRight") || state.keys.has("d")) direction += 1;

  if (direction !== 0) {
    player.targetX = player.x + direction * player.speed * dt;
  }

  player.x += (player.targetX - player.x) * Math.min(1, dt * 14);
  player.x = clamp(player.x, player.width / 2 + 18, WIDTH - player.width / 2 - 18);
  player.targetX = clamp(player.targetX, player.width / 2 + 18, WIDTH - player.width / 2 - 18);
}

function handleCollision(item) {
  const config = types[item.type];

  if (item.type === "packet") {
    state.combo += 1;
    state.score += config.points + state.combo * 15;
    addParticles(item.x, item.y, config.color, 14);
    return true;
  }

  if (item.type === "leak") {
    state.combo += 1;
    state.score += config.points + state.combo * 20;
    addParticles(item.x, item.y, config.color, 18);
    return true;
  }

  state.combo = 0;
  state.lives -= 1;
  addParticles(item.x, item.y, config.color, 22);
  return true;
}

function missObject(item) {
  if (item.type === "leak") {
    state.lives -= 1;
    state.combo = 0;
    addParticles(item.x, HEIGHT - 24, types.leak.color, 20);
  }
}

function updateObjects(dt) {
  const playerLeft = player.x - player.width / 2;
  const playerRight = player.x + player.width / 2;
  const playerTop = player.y - player.height / 2;

  state.objects = state.objects.filter((item) => {
    item.y += item.speed * dt;
    item.wobble += dt * 3;
    item.rotation += dt * 2;
    item.x += Math.sin(item.wobble) * 24 * dt;

    const touchesShield =
      item.y + item.radius >= playerTop &&
      item.y - item.radius <= player.y + player.height / 2 &&
      item.x >= playerLeft - item.radius &&
      item.x <= playerRight + item.radius;

    if (touchesShield) {
      handleCollision(item);
      return false;
    }

    if (item.y - item.radius > HEIGHT + 24) {
      missObject(item);
      return false;
    }

    return true;
  });
}

function updateParticles(dt) {
  state.particles = state.particles.filter((particle) => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 280 * dt;
    particle.life -= dt;
    return particle.life > 0;
  });
}

function update(dt) {
  state.elapsed += dt;
  state.spawnTimer += dt;
  state.spawnEvery = Math.max(0.38, 0.82 - state.elapsed * 0.012);

  updatePlayer(dt);

  if (state.spawnTimer >= state.spawnEvery) {
    state.spawnTimer = 0;
    spawnObject();
  }

  updateObjects(dt);
  updateParticles(dt);
  updateHud();

  if (state.lives <= 0) {
    endGame();
  }
}

function drawGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(114, 167, 255, 0.08)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= WIDTH; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= HEIGHT; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPlayer() {
  const gradient = ctx.createLinearGradient(player.x - player.width / 2, 0, player.x + player.width / 2, 0);
  gradient.addColorStop(0, "#72a7ff");
  gradient.addColorStop(0.5, "#45f0b4");
  gradient.addColorStop(1, "#72a7ff");

  ctx.save();
  ctx.shadowColor = "#45f0b4";
  ctx.shadowBlur = 22;
  ctx.fillStyle = gradient;
  roundRect(player.x - player.width / 2, player.y - player.height / 2, player.width, player.height, 12);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "rgba(237, 247, 255, 0.88)";
  ctx.font = "700 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PRIVACY SHIELD", player.x, player.y + 5);
}

function drawObject(item) {
  const config = types[item.type];

  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  ctx.shadowColor = config.color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = config.color;

  if (item.type === "packet") {
    roundRect(-24, -15, 48, 30, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(4, 16, 29, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-17, -7);
    ctx.lineTo(0, 5);
    ctx.lineTo(17, -7);
    ctx.stroke();
  } else if (item.type === "leak") {
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(22, -4, 22, 19, 0, 25);
    ctx.bezierCurveTo(-22, 19, -22, -4, 0, -24);
    ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8;
      const radius = i % 2 === 0 ? 26 : 13;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#04101d";
  ctx.font = "900 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(config.text, 0, 1);
  ctx.restore();
}

function drawParticles() {
  state.particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life / 0.7);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function drawBackground() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const bg = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  bg.addColorStop(0, "#081725");
  bg.addColorStop(1, "#050a12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawGrid();

  ctx.fillStyle = "rgba(69, 240, 180, 0.08)";
  ctx.fillRect(0, HEIGHT - 88, WIDTH, 88);

  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Zero trust lane", 20, HEIGHT - 24);
}

function draw() {
  drawBackground();
  state.objects.forEach(drawObject);
  drawParticles();
  drawPlayer();
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function endGame() {
  state.running = false;
  state.gameOver = true;
  overlayTitle.textContent = "Incident report";
  overlayText.textContent = `Final score: ${state.score}. Review the logs, reduce data exposure, and try again.`;
  startBtn.textContent = "Restart";
  overlay.classList.remove("hidden");
}

function togglePause() {
  if (!state.running || state.gameOver) return;

  state.paused = !state.paused;

  if (state.paused) {
    overlayTitle.textContent = "Paused";
    overlayText.textContent = "Security review in progress. Press P or Resume to continue.";
    startBtn.textContent = "Resume";
    overlay.classList.remove("hidden");
  } else {
    overlay.classList.add("hidden");
    state.lastTime = performance.now();
  }
}

function gameLoop(time) {
  const dt = Math.min(0.033, (time - state.lastTime) / 1000 || 0);
  state.lastTime = time;

  if (state.running && !state.paused) {
    update(dt);
  }

  draw();
  requestAnimationFrame(gameLoop);
}

function setPointerTarget(clientX) {
  const rect = canvas.getBoundingClientRect();
  const ratio = WIDTH / rect.width;
  player.targetX = (clientX - rect.left) * ratio;
}

startBtn.addEventListener("click", () => {
  if (state.paused && state.running) {
    togglePause();
    return;
  }

  resetGame();
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (["arrowleft", "arrowright", "a", "d", " "].includes(key)) {
    event.preventDefault();
  }

  if (key === " " || key === "enter") {
    if (!state.running || state.gameOver) resetGame();
  }

  if (key === "p" || key === "escape") {
    togglePause();
  }

  state.keys.add(key === "arrowleft" ? "ArrowLeft" : key === "arrowright" ? "ArrowRight" : key);
});

document.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  state.keys.delete(key === "arrowleft" ? "ArrowLeft" : key === "arrowright" ? "ArrowRight" : key);
});

canvas.addEventListener("pointermove", (event) => {
  setPointerTarget(event.clientX);
});

canvas.addEventListener("pointerdown", (event) => {
  setPointerTarget(event.clientX);
});

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("pointerdown", () => {
    state.keys.add(button.dataset.dir === "left" ? "ArrowLeft" : "ArrowRight");
  });

  button.addEventListener("pointerup", () => {
    state.keys.delete(button.dataset.dir === "left" ? "ArrowLeft" : "ArrowRight");
  });

  button.addEventListener("pointerleave", () => {
    state.keys.delete(button.dataset.dir === "left" ? "ArrowLeft" : "ArrowRight");
  });
});

document.querySelector("[data-action='pause']").addEventListener("click", togglePause);

draw();
requestAnimationFrame(gameLoop);
