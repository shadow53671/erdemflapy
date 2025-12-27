/**
 * Flappy Bird - Erdem Baba Özel Versiyon
 * Sonsuz Kayan Arka Plan ve Harici Resim Desteği
 * Mobil + Masaüstü Uyumluluk Güncellemesi
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreText = document.getElementById('final-score-text');

// Ekran boyutuna göre canvas ayarı
function resizeCanvas() {
    const maxWidth = 400;
    const maxHeight = 600;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    // Mobil cihazlarda ekranı kapla, masaüstünde sabit boyutta kal
    if (windowWidth < maxWidth || windowHeight < maxHeight) {
        canvas.width = windowWidth;
        canvas.height = windowHeight;
    } else {
        canvas.width = maxWidth;
        canvas.height = maxHeight;
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Resim Nesnelerini Hazırla
const birdImg = new Image();
birdImg.src = 'bird.png'; 

const bgImg = new Image();
bgImg.src = 'bg.jpg'; 

const pipeImg = new Image();
pipeImg.src = 'pipe.png';

// Oyun Değişkenleri
let bird;
let pipes = [];
let frameCount = 0;
let score = 0;
let gameActive = false;
let bgX = 0; 
const bgSpeed = 1.2; 
const gravity = 0.26;
const jumpStrength = -5.8;

class Bird {
    constructor() {
        this.x = canvas.width * 0.2; // Dinamik konum
        this.y = canvas.height / 2;
        this.velocity = 0;
        this.width = 50;  
        this.height = 38; 
        this.angle = 0;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle * Math.PI / 180);
        
        if (birdImg.complete && birdImg.naturalWidth !== 0) {
            ctx.drawImage(birdImg, -this.width/2, -this.height/2, this.width, this.height);
        } else {
            ctx.fillStyle = "#3498db";
            ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        }
        ctx.restore();
    }

    update() {
        this.velocity += gravity;
        this.y += this.velocity;
        
        this.angle = Math.min(Math.max(this.velocity * 4, -25), 90);

        if (this.y + this.height/2 >= canvas.height) {
            endGame();
        }
        
        if (this.y - this.height/2 <= 0) {
            this.y = this.height/2;
            this.velocity = 0;
        }
    }

    jump() {
        if (gameActive) this.velocity = jumpStrength;
    }
}

class Pipe {
    constructor() {
        this.spacing = 180; 
        this.width = 75;
        this.x = canvas.width;
        this.top = Math.random() * (canvas.height / 2.5) + 60;
        this.bottom = canvas.height - (this.top + this.spacing);
        this.passed = false;
    }

    draw() {
        if (pipeImg.complete && pipeImg.naturalWidth !== 0) {
            ctx.drawImage(pipeImg, this.x, 0, this.width, this.top);
            ctx.drawImage(pipeImg, this.x, canvas.height - this.bottom, this.width, this.bottom);
        } else {
            ctx.fillStyle = "#2ecc71";
            ctx.strokeStyle = "#1b5e20";
            ctx.lineWidth = 3;
            ctx.fillRect(this.x, 0, this.width, this.top);
            ctx.strokeRect(this.x, 0, this.width, this.top);
            ctx.fillRect(this.x, canvas.height - this.bottom, this.width, this.bottom);
            ctx.strokeRect(this.x, canvas.height - this.bottom, this.width, this.bottom);
        }
    }

    update() {
        this.x -= 3.2; 
    }

    hits(bird) {
        const hitPadding = 6;
        if (bird.x + bird.width/2 - hitPadding > this.x && bird.x - bird.width/2 + hitPadding < this.x + this.width) {
            if (bird.y - bird.height/2 + hitPadding < this.top || bird.y + bird.height/2 - hitPadding > canvas.height - this.bottom) {
                return true;
            }
        }
        return false;
    }
}

function startGame() {
    resizeCanvas(); // Oyun başlarken boyutu tekrar kontrol et
    bird = new Bird();
    pipes = [];
    score = 0;
    frameCount = 0;
    bgX = 0;
    gameActive = true;
    scoreElement.innerText = "0";
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    loop();
}

function endGame() {
    gameActive = false;
    gameOverScreen.classList.remove('hidden');
    finalScoreText.innerText = "Skorun: " + score;
}

function drawBackground() {
    if (bgImg.complete && bgImg.naturalWidth !== 0) {
        bgX -= bgSpeed;
        if (bgX <= -canvas.width) bgX = 0;

        ctx.drawImage(bgImg, bgX, 0, canvas.width, canvas.height);
        ctx.drawImage(bgImg, bgX + canvas.width, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#70c5ce";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
}

function loop() {
    if (!gameActive) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();

    bird.update();
    bird.draw();

    if (frameCount % 90 === 0) {
        pipes.push(new Pipe());
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].update();
        pipes[i].draw();

        if (pipes[i].hits(bird)) {
            endGame();
        }

        if (!pipes[i].passed && pipes[i].x + pipes[i].width < bird.x) {
            score++;
            pipes[i].passed = true;
            scoreElement.innerText = score;
        }

        if (pipes[i].x + pipes[i].width < -100) {
            pipes.splice(i, 1);
        }
    }

    frameCount++;
    requestAnimationFrame(loop);
}

// Kontroller
window.addEventListener('keydown', (e) => { 
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        bird.jump();
    }
});

// Fare tıklaması ve dokunmatik ekran desteği
const handleInput = (e) => {
    if (gameActive) {
        bird.jump();
    }
    // Eğer butonlara tıklanmıyorsa default davranışı engelle
    if (e.target.tagName !== 'BUTTON') {
        e.preventDefault();
    }
};

canvas.addEventListener('mousedown', handleInput);
canvas.addEventListener('touchstart', handleInput, {passive: false});