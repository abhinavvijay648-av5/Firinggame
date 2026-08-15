const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const healthText = document.getElementById("health");
const scoreText = document.getElementById("score");
const gameOverScreen = document.getElementById("gameOver");
const finalScore = document.getElementById("finalScore");

let player;
let bullets = [];
let enemies = [];

let score = 0;
let health = 100;

let keys = {};
let mouse = {
    x: 0,
    y: 0
};

let gameRunning = true;


// ============================
// CANVAS SIZE
// ============================

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    if (player) {
        player.x = canvas.width / 2;
        player.y = canvas.height / 2;
    }
}

window.addEventListener("resize", resizeCanvas);


// ============================
// PLAYER
// ============================

player = {
    x: 0,
    y: 0,
    size: 25,
    speed: 5
};


// ============================
// KEYBOARD
// ============================

document.addEventListener("keydown", function(event) {
    keys[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});


// ============================
// MOUSE
// ============================

canvas.addEventListener("mousemove", function(event) {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});

canvas.addEventListener("mousedown", function() {
    if (gameRunning) {
        shoot();
    }
});


// ============================
// SHOOT
// ============================

function shoot() {

    const dx = mouse.x - player.x;
    const dy = mouse.y - player.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    const speed = 12;

    bullets.push({
        x: player.x,
        y: player.y,

        vx: (dx / distance) * speed,
        vy: (dy / distance) * speed,

        size: 5
    });
}


// ============================
// CREATE ENEMY
// ============================

function createEnemy() {

    let side = Math.floor(Math.random() * 4);

    let x;
    let y;

    if (side === 0) {
        x = Math.random() * canvas.width;
        y = -30;
    }

    else if (side === 1) {
        x = canvas.width + 30;
        y = Math.random() * canvas.height;
    }

    else if (side === 2) {
        x = Math.random() * canvas.width;
        y = canvas.height + 30;
    }

    else {
        x = -30;
        y = Math.random() * canvas.height;
    }

    enemies.push({
        x: x,
        y: y,

        size: 25,

        speed: 1.5 + Math.random() * 1.5,

        health: 1
    });
}


// ============================
// UPDATE PLAYER
// ============================

function updatePlayer() {

    if (keys["w"] || keys["arrowup"]) {
        player.y -= player.speed;
    }

    if (keys["s"] || keys["arrowdown"]) {
        player.y += player.speed;
    }

    if (keys["a"] || keys["arrowleft"]) {
        player.x -= player.speed;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.x += player.speed;
    }

    // Keep player inside screen

    if (player.x < player.size) {
        player.x = player.size;
    }

    if (player.x > canvas.width - player.size) {
        player.x = canvas.width - player.size;
    }

    if (player.y < player.size) {
        player.y = player.size;
    }

    if (player.y > canvas.height - player.size) {
        player.y = canvas.height - player.size;
    }
}


// ============================
// UPDATE BULLETS
// ============================

function updateBullets() {

    for (let i = bullets.length - 1; i >= 0; i--) {

        const bullet = bullets[i];

        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        if (
            bullet.x < 0 ||
            bullet.x > canvas.width ||
            bullet.y < 0 ||
            bullet.y > canvas.height
        ) {
            bullets.splice(i, 1);
        }
    }
}


// ============================
// UPDATE ENEMIES
// ============================

function updateEnemies() {

    enemies.forEach((enemy, enemyIndex) => {

        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        enemy.x += (dx / distance) * enemy.speed;
        enemy.y += (dy / distance) * enemy.speed;


        // Enemy hits player

        if (distance < player.size + enemy.size) {

            health -= 10;

            healthText.textContent = health;

            enemies.splice(enemyIndex, 1);

            if (health <= 0) {
                endGame();
            }
        }
    });
}


// ============================
// BULLET COLLISION
// ============================

function checkBulletCollisions() {

    for (let i = bullets.length - 1; i >= 0; i--) {

        const bullet = bullets[i];

        for (let j = enemies.length - 1; j >= 0; j--) {

            const enemy = enemies[j];

            const dx = bullet.x - enemy.x;
            const dy = bullet.y - enemy.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < bullet.size + enemy.size) {

                bullets.splice(i, 1);
                enemies.splice(j, 1);

                score += 10;

                scoreText.textContent = score;

                break;
            }
        }
    }
}


// ============================
// DRAW PLAYER
// ============================

function drawPlayer() {

    // Body

    ctx.beginPath();

    ctx.arc(
        player.x,
        player.y,
        player.size,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#00ff88";
    ctx.fill();


    // Aim direction

    const dx = mouse.x - player.x;
    const dy = mouse.y - player.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    const aimX = player.x + (dx / distance) * 45;
    const aimY = player.y + (dy / distance) * 45;

    ctx.beginPath();

    ctx.moveTo(player.x, player.y);

    ctx.lineTo(aimX, aimY);

    ctx.strokeStyle = "white";
    ctx.lineWidth = 8;

    ctx.stroke();
}


// ============================
// DRAW BULLETS
// ============================

function drawBullets() {

    bullets.forEach(bullet => {

        ctx.beginPath();

        ctx.arc(
            bullet.x,
            bullet.y,
            bullet.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "yellow";

        ctx.fill();
    });
}


// ============================
// DRAW ENEMIES
// ============================

function drawEnemies() {

    enemies.forEach(enemy => {

        ctx.beginPath();

        ctx.arc(
            enemy.x,
            enemy.y,
            enemy.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ff3333";

        ctx.fill();


        // Enemy eyes

        ctx.fillStyle = "white";

        ctx.beginPath();

        ctx.arc(
            enemy.x - 8,
            enemy.y - 5,
            4,
            0,
            Math.PI * 2
        );

        ctx.arc(
            enemy.x + 8,
            enemy.y - 5,
            4,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });
}


// ============================
// DRAW BACKGROUND
// ============================

function drawBackground() {

    ctx.fillStyle = "#202020";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Grid

    ctx.strokeStyle = "#292929";
    ctx.lineWidth = 1;

    const gridSize = 50;

    for (let x = 0; x < canvas.width; x += gridSize) {

        ctx.beginPath();

        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);

        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += gridSize) {

        ctx.beginPath();

        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);

        ctx.stroke();
    }
}


// ============================
// GAME LOOP
// ============================

function gameLoop() {

    if (!gameRunning) {
        return;
    }

    drawBackground();

    updatePlayer();
    updateBullets();
    updateEnemies();

    checkBulletCollisions();

    drawBullets();
    drawEnemies();
    drawPlayer();

    requestAnimationFrame(gameLoop);
}


// ============================
// ENEMY SPAWN
// ============================

setInterval(function() {

    if (gameRunning) {
        createEnemy();
    }

}, 1000);


// ============================
// GAME OVER
// ============================

function endGame() {

    gameRunning = false;

    finalScore.textContent = score;

    gameOverScreen.style.display = "block";
}


// ============================
// RESTART
// ============================

function restartGame() {

    health = 100;
    score = 0;

    bullets = [];
    enemies = [];

    healthText.textContent = health;
    scoreText.textContent = score;

    gameOverScreen.style.display = "none";

    gameRunning = true;

    gameLoop();
}


// ============================
// START
// ============================

resizeCanvas();

player.x = canvas.width / 2;
player.y = canvas.height / 2;

mouse.x = player.x;
mouse.y = player.y;

gameLoop();