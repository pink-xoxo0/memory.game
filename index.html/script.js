const emojis = ['🍭', '🥞', '🍩', '🧁', '🍦', '🍥', '🍰', '🫐', '🍓', '🍒', '🍪', '🧇'];

let gameState = {
    mode: '',
    timer: 0,
    timerInterval: null,
    moves: 0,
    pairsMatched: 0,
    totalPairs: 0,
    flippedCards: [],
    canFlip: true,
    cards: []
};

const modeConfig = {
    easy: { rows: 3, cols: 4, time: 15 },
    medium: { rows: 4, cols: 4, time: 20 },
    hard: { rows: 4, cols: 5, time: 30 }
};

function startGame(mode) {
    gameState.mode = mode;
    const config = modeConfig[mode];
    gameState.totalPairs = (config.rows * config.cols) / 2;
    gameState.timer = config.time;
    gameState.moves = 0;
    gameState.pairsMatched = 0;
    gameState.flippedCards = [];
    gameState.canFlip = true;

    document.getElementById('modeSelection').classList.add('hidden');
    document.getElementById('gameScreen').classList.remove('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');

    createGameBoard(config);
    updateUI();
    startTimer();
}

function createGameBoard(config) {
    const gameBoard = document.getElementById('gameBoard');
    gameBoard.innerHTML = '';
    gameBoard.className = `game-board ${gameState.mode}`;

    const totalCards = config.rows * config.cols;
    const pairsNeeded = totalCards / 2;
    
    const selectedEmojis = emojis.slice(0, pairsNeeded);
    const cardEmojis = [...selectedEmojis, ...selectedEmojis];
    
    shuffleArray(cardEmojis);

    gameState.cards = cardEmojis.map((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.dataset.emoji = emoji;
        
        const cardBack = document.createElement('div');
        cardBack.className = 'card-back';
        cardBack.textContent = '?';
        
        const cardFront = document.createElement('div');
        cardFront.className = 'card-front';
        cardFront.textContent = emoji;
        
        card.appendChild(cardBack);
        card.appendChild(cardFront);
        
        card.addEventListener('click', () => flipCard(card));
        
        gameBoard.appendChild(card);
        return card;
    });
}

function flipCard(card) {
    if (!gameState.canFlip) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;
    if (gameState.flippedCards.length >= 2) return;

    card.classList.add('flipped');
    gameState.flippedCards.push(card);

    if (gameState.flippedCards.length === 2) {
        gameState.moves++;
        updateUI();
        checkMatch();
    }
}

function checkMatch() {
    gameState.canFlip = false;
    const [card1, card2] = gameState.flippedCards;
    const emoji1 = card1.dataset.emoji;
    const emoji2 = card2.dataset.emoji;

    if (emoji1 === emoji2) {
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            gameState.pairsMatched++;
            updateUI();
            gameState.flippedCards = [];
            gameState.canFlip = true;

            if (gameState.pairsMatched === gameState.totalPairs) {
                endGame(true);
            }
        }, 500);
    } else {
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            gameState.flippedCards = [];
            gameState.canFlip = true;
        }, 1000);
    }
}

function startTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }

    gameState.timerInterval = setInterval(() => {
        gameState.timer--;
        updateUI();

        if (gameState.timer <= 0) {
            endGame(false);
        }
    }, 1000);
}

function endGame(won) {
    clearInterval(gameState.timerInterval);
    gameState.canFlip = false;

    setTimeout(() => {
        document.getElementById('gameScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.remove('hidden');

        const title = document.getElementById('gameOverTitle');
        const message = document.getElementById('gameOverMessage');
        
        if (won) {
            title.textContent = 'Congratulations! You Won! 🎉';
            title.style.color = '#90ee90';
            message.textContent = 'You matched all pairs in time!';
        } else {
            title.textContent = 'Time\'s Up! 😢';
            title.style.color = '#ff6b6b';
            message.textContent = 'Better luck next time!';
        }

        document.getElementById('finalMoves').textContent = gameState.moves;
        document.getElementById('finalPairs').textContent = `${gameState.pairsMatched}/${gameState.totalPairs}`;
    }, 500);
}

function updateUI() {
    document.getElementById('timer').textContent = gameState.timer;
    document.getElementById('moves').textContent = gameState.moves;
    document.getElementById('pairs').textContent = gameState.pairsMatched;
    document.getElementById('totalPairs').textContent = gameState.totalPairs;
}

function resetGame() {
    clearInterval(gameState.timerInterval);
    startGame(gameState.mode);
}

function backToMenu() {
    clearInterval(gameState.timerInterval);
    document.getElementById('gameScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('modeSelection').classList.remove('hidden');
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
