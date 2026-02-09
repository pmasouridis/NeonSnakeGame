// GAME CONFIGURATION

const CONFIG = {
    GRID_SIZE: 20,
    TILE_SIZE: 20,
    INITIAL_SPEED: 150,
    SPEED_DECREASE: 10,
    MIN_SPEED: 50,
    FOOD_PER_LEVEL: 5,
    BASE_POINTS: 10,
    LEVEL_BONUS: 5
};

// GAME STATE

const gameState = {
    snake: [],
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    food: { x: 0, y: 0 },
    score: 0,
    highScore: 0,
    level: 1,
    foodCount: 0,
    speed: CONFIG.INITIAL_SPEED,
    isRunning: false,
    isPaused: false,
    gameLoop: null,
    lastRenderTime: 0
};


// DOM ELEMENTS
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const elements = {
    currentScore: document.getElementById('currentScore'),
    highScore: document.getElementById('highScore'),
    level: document.getElementById('level'),
    foodCount: document.getElementById('foodCount'),
    finalScore: document.getElementById('finalScore'),
    finalLevel: document.getElementById('finalLevel'),
    finalFood: document.getElementById('finalFood'),
    startButton: document.getElementById('startButton'),
    restartButton: document.getElementById('restartButton'),
    resumeButton: document.getElementById('resumeButton'),
    gameOverlay: document.getElementById('gameOverlay'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    newHighScore: document.getElementById('newHighScore')
};


// INITIALIZATION

function init() {

    canvas.width = CONFIG.GRID_SIZE * CONFIG.TILE_SIZE;
    canvas.height = CONFIG.GRID_SIZE * CONFIG.TILE_SIZE;
    
    // Load high score from localStorage
    loadHighScore();
    updateDisplay();
    
    // Event listeners
    setupEventListeners();
    
    // Show start overlay
    showOverlay('gameOverlay');
}

function setupEventListeners() {
    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    elements.startButton.addEventListener('click', startGame);
    elements.restartButton.addEventListener('click', restartGame);
    elements.resumeButton.addEventListener('click', resumeGame);
}

// GAME LOGIC

function startGame() {

    gameState.snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    gameState.direction = { x: 1, y: 0 };
    gameState.nextDirection = { x: 1, y: 0 };
    gameState.score = 0;
    gameState.level = 1;
    gameState.foodCount = 0;
    gameState.speed = CONFIG.INITIAL_SPEED;
    gameState.isRunning = true;
    gameState.isPaused = false;
    
    placeFood();
    
    updateDisplay();
    
    hideOverlay('gameOverlay');
    
    gameState.lastRenderTime = 0;
    requestAnimationFrame(gameLoop);
}

function gameLoop(currentTime) {
    if (!gameState.isRunning) return;
    if (gameState.isPaused) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    const timeSinceLastRender = currentTime - gameState.lastRenderTime;
    
    if (timeSinceLastRender < gameState.speed) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    gameState.lastRenderTime = currentTime;
    
    update();
    draw();
    
    requestAnimationFrame(gameLoop);
}

function update() {

    gameState.direction = { ...gameState.nextDirection };
    
    const head = { ...gameState.snake[0] };
    head.x += gameState.direction.x;
    head.y += gameState.direction.y;
    
    if (head.x < 0 || head.x >= CONFIG.GRID_SIZE || 
        head.y < 0 || head.y >= CONFIG.GRID_SIZE) {
        gameOver();
        return;
    }
    
    if (checkSelfCollision(head)) {
        gameOver();
        return;
    }

    gameState.snake.unshift(head);
    
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        eatFood();
    } else {

        gameState.snake.pop();
    }
}

function draw() {

    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawFood();
    drawSnake();
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= CONFIG.GRID_SIZE; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CONFIG.TILE_SIZE, 0);
        ctx.lineTo(x * CONFIG.TILE_SIZE, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y <= CONFIG.GRID_SIZE; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CONFIG.TILE_SIZE);
        ctx.lineTo(canvas.width, y * CONFIG.TILE_SIZE);
        ctx.stroke();
    }
}

function drawSnake() {
    gameState.snake.forEach((segment, index) => {
        const x = segment.x * CONFIG.TILE_SIZE;
        const y = segment.y * CONFIG.TILE_SIZE;
        

        const gradient = ctx.createLinearGradient(
            x, y, 
            x + CONFIG.TILE_SIZE, 
            y + CONFIG.TILE_SIZE
        );
        
        if (index === 0) {
            
            gradient.addColorStop(0, '#00ffff');
            gradient.addColorStop(1, '#00cccc');
        } else {
            
            const opacity = 1 - (index / gameState.snake.length) * 0.5;
            gradient.addColorStop(0, `rgba(0, 255, 255, ${opacity})`);
            gradient.addColorStop(1, `rgba(0, 200, 200, ${opacity})`);
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x + 1, y + 1, CONFIG.TILE_SIZE - 2, CONFIG.TILE_SIZE - 2);
        
        if (index === 0) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00ffff';
            ctx.fillRect(x + 1, y + 1, CONFIG.TILE_SIZE - 2, CONFIG.TILE_SIZE - 2);
            ctx.shadowBlur = 0;
        }
        
        ctx.strokeStyle = '#0affff';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, CONFIG.TILE_SIZE - 2, CONFIG.TILE_SIZE - 2);
    });
}

function drawFood() {
    const x = gameState.food.x * CONFIG.TILE_SIZE;
    const y = gameState.food.y * CONFIG.TILE_SIZE;

    const gradient = ctx.createRadialGradient(
        x + CONFIG.TILE_SIZE / 2,
        y + CONFIG.TILE_SIZE / 2,
        0,
        x + CONFIG.TILE_SIZE / 2,
        y + CONFIG.TILE_SIZE / 2,
        CONFIG.TILE_SIZE / 2
    );
    
    gradient.addColorStop(0, '#ff00ff');
    gradient.addColorStop(0.5, '#ff00aa');
    gradient.addColorStop(1, '#cc0088');
    
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff00ff';
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(
        x + CONFIG.TILE_SIZE / 2,
        y + CONFIG.TILE_SIZE / 2,
        CONFIG.TILE_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    ctx.shadowBlur = 0;
    
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 2;
    ctx.stroke();
}

function placeFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * CONFIG.GRID_SIZE),
            y: Math.floor(Math.random() * CONFIG.GRID_SIZE)
        };
    } while (checkSnakeCollision(newFood));
    
    gameState.food = newFood;
}

function eatFood() {

    gameState.foodCount++;
    
    const points = CONFIG.BASE_POINTS + (gameState.level * CONFIG.LEVEL_BONUS);
    gameState.score += points;
    
    if (gameState.foodCount % CONFIG.FOOD_PER_LEVEL === 0) {
        levelUp();
    }
    

    placeFood();
    updateDisplay();
    playEatSound();
}

function levelUp() {
    gameState.level++;
    
    if (gameState.speed > CONFIG.MIN_SPEED) {
        gameState.speed = Math.max(
            CONFIG.MIN_SPEED,
            gameState.speed - CONFIG.SPEED_DECREASE
        );
    }
    
    updateDisplay();
    flashScreen('#39ff14');
}

function checkSelfCollision(head) {
    return gameState.snake.some(segment => 
        segment.x === head.x && segment.y === head.y
    );
}

function checkSnakeCollision(position) {
    return gameState.snake.some(segment => 
        segment.x === position.x && segment.y === position.y
    );
}

// INPUT HANDLING

function handleKeyPress(e) {
    
    if (e.key.startsWith('Arrow')) {
        e.preventDefault();
    }
    
    // Pause/Resume
    if (e.key === ' ' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (gameState.isRunning && !gameState.isPaused) {
            pauseGame();
        } else if (gameState.isPaused) {
            resumeGame();
        }
        return;
    }
    
    // Direction controls
    const key = e.key.toLowerCase();
    const currentDir = gameState.direction;
    let newDirection = null;
    
    switch (key) {
        case 'arrowup':
        case 'w':
            if (currentDir.y === 0) {
                newDirection = { x: 0, y: -1 };
            }
            break;
        case 'arrowdown':
        case 's':
            if (currentDir.y === 0) {
                newDirection = { x: 0, y: 1 };
            }
            break;
        case 'arrowleft':
        case 'a':
            if (currentDir.x === 0) {
                newDirection = { x: -1, y: 0 };
            }
            break;
        case 'arrowright':
        case 'd':
            if (currentDir.x === 0) {
                newDirection = { x: 1, y: 0 };
            }
            break;
    }
    
    if (newDirection) {
        gameState.nextDirection = newDirection;
    }
}

// GAME STATE MANAGEMENT
function pauseGame() {
    gameState.isPaused = true;
    showOverlay('pauseOverlay');
}

function resumeGame() {
    gameState.isPaused = false;
    hideOverlay('pauseOverlay');
}

function gameOver() {
    gameState.isRunning = false;
    
    // Check for high score
    const isNewHighScore = gameState.score > gameState.highScore;
    if (isNewHighScore) {
        gameState.highScore = gameState.score;
        saveHighScore();
        elements.newHighScore.classList.add('show');
    } else {
        elements.newHighScore.classList.remove('show');
    }
    
    elements.finalScore.textContent = gameState.score;
    elements.finalLevel.textContent = gameState.level;
    elements.finalFood.textContent = gameState.foodCount;
    
    updateDisplay();
    showOverlay('gameOverOverlay');
    flashScreen('#ff006e');
}

function restartGame() {
    hideOverlay('gameOverOverlay');
    startGame();
}

// UI UPDATES
function updateDisplay() {
    elements.currentScore.textContent = gameState.score;
    elements.highScore.textContent = gameState.highScore;
    elements.level.textContent = gameState.level;
    elements.foodCount.textContent = gameState.foodCount;
}

function showOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    overlay.classList.add('active');
}

function hideOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    overlay.classList.remove('active');
}

function flashScreen(color) {
    canvas.style.transition = 'box-shadow 0.2s ease';
    canvas.style.boxShadow = `0 0 50px ${color}, inset 0 0 50px ${color}`;
    
    setTimeout(() => {
        canvas.style.boxShadow = '';
    }, 200);
}

// LOCAL STORAGE
function saveHighScore() {
    try {
        localStorage.setItem('snakeHighScore', gameState.highScore.toString());
    } catch (e) {
        console.warn('Could not save high score:', e);
    }
}

function loadHighScore() {
    try {
        const saved = localStorage.getItem('snakeHighScore');
        if (saved) {
            gameState.highScore = parseInt(saved, 10);
        }
    } catch (e) {
        console.warn('Could not load high score:', e);
    }
}

// SOUND EFFECTS (Web Audio API)
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playEatSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playGameOverSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// MOBILE TOUCH CONTROLS

let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    const minSwipeDistance = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Horizontal swipe
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0 && gameState.direction.x === 0) {
                gameState.nextDirection = { x: 1, y: 0 };
            } else if (deltaX < 0 && gameState.direction.x === 0) {
                gameState.nextDirection = { x: -1, y: 0 };
            }
        }
    } else {
        // Vertical swipe
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0 && gameState.direction.y === 0) {
                gameState.nextDirection = { x: 0, y: 1 };
            } else if (deltaY < 0 && gameState.direction.y === 0) {
                gameState.nextDirection = { x: 0, y: -1 };
            }
        }
    }
}, { passive: true });

// UTILITY FUNCTIONS
function getRandomColor() {
    const colors = ['#00ffff', '#ff00ff', '#ffff00', '#39ff14', '#0080ff', '#ff006e'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// DEBUG MODE
const DEBUG = false;

if (DEBUG) {
    window.gameState = gameState;
    window.placeFood = placeFood;
    window.levelUp = levelUp;
    
    console.log('Debug mode enabled. Access gameState with window.gameState');
}


// INITIALIZE ON LOAD
window.addEventListener('load', init);


// VISIBILITY CHANGE (Auto-pause)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && gameState.isRunning && !gameState.isPaused) {
        pauseGame();
    }
});


// EXPORT FOR MODULE USE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        gameState,
        startGame,
        pauseGame,
        resumeGame,
        restartGame
    };
}

console.log('🐍 NEON SERPENT initialized successfully!');
