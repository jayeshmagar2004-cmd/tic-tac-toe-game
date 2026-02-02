// Game state
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let gameMode = null; // 'pvp' or 'pva'
let gameOver = false;

// Winning conditions
const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Set game mode
function setGameMode(mode) {
    gameMode = mode;
    document.querySelector('.mode-selector').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';
    
    const modeText = mode === 'pvp' ? 'Player vs Player' : 'Player (X) vs AI (O)';
    document.getElementById('gameMode').textContent = 'Mode: ' + modeText;
    
    resetGame();
}

// Change game mode
function changeMode() {
    gameMode = null;
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    gameOver = false;
    
    document.querySelector('.mode-selector').style.display = 'block';
    document.getElementById('gameContainer').style.display = 'none';
    document.getElementById('result').classList.remove('show', 'draw', 'ai-win');
    document.getElementById('result').textContent = '';
    
    renderBoard();
}

// Handle cell click
function handleCellClick(index) {
    // Check if cell is already filled or game is over
    if (board[index] !== '' || !gameActive || gameOver) {
        return;
    }

    // Check if it's AI's turn in PvA mode
    if (gameMode === 'pva' && currentPlayer === 'O') {
        return;
    }

    // Place player's move
    board[index] = currentPlayer;
    renderBoard();

    // Check win/draw
    if (checkWin(currentPlayer)) {
        endGame(currentPlayer === 'X' ? 'You Win! 🎉' : 'AI Wins! 🤖');
        return;
    }

    if (isBoardFull()) {
        endGame("It's a Draw! 🤝");
        return;
    }

    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();

    // AI's turn in PvA mode
    if (gameMode === 'pva' && currentPlayer === 'O') {
        setTimeout(aiMove, 500);
    }
}

// AI move
function aiMove() {
    // Get available moves
    const availableMoves = board
        .map((cell, index) => cell === '' ? index : null)
        .filter(val => val !== null);

    if (availableMoves.length === 0) {
        return;
    }

    // Use minimax algorithm for best move
    let bestScore = -Infinity;
    let bestMove = availableMoves[0];

    for (let move of availableMoves) {
        board[move] = 'O';
        let score = minimax(board, 0, false);
        board[move] = '';

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    // Make AI move
    board[bestMove] = 'O';
    renderBoard();

    // Check win/draw
    if (checkWin('O')) {
        endGame('AI Wins! 🤖');
        return;
    }

    if (isBoardFull()) {
        endGame("It's a Draw! 🤝");
        return;
    }

    // Switch to player
    currentPlayer = 'X';
    updateStatus();
}

// Minimax algorithm for AI
function minimax(boardState, depth, isMaximizing) {
    const score = evaluateBoard(boardState);

    // Terminal states
    if (score === 10) {
        return score - depth; // Prefer faster wins
    }
    if (score === -10) {
        return score + depth; // Prefer slower losses
    }
    if (isBoardFullState(boardState)) {
        return 0; // Draw
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'O';
                let score = minimax(boardState, depth + 1, false);
                boardState[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'X';
                let score = minimax(boardState, depth + 1, true);
                boardState[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Evaluate board state for minimax
function evaluateBoard(boardState) {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (boardState[a] === boardState[b] && 
            boardState[b] === boardState[c]) {
            if (boardState[a] === 'O') {
                return 10;
            }
            if (boardState[a] === 'X') {
                return -10;
            }
        }
    }
    return 0;
}

// Check if board is full (for minimax)
function isBoardFullState(boardState) {
    return boardState.every(cell => cell !== '');
}

// Check for win condition
function checkWin(player) {
    return winningConditions.some(condition => {
        return condition.every(index => board[index] === player);
    });
}

// Check if board is full
function isBoardFull() {
    return board.every(cell => cell !== '');
}

// End game
function endGame(message) {
    gameActive = false;
    gameOver = true;
    const resultElement = document.getElementById('result');
    resultElement.textContent = message;
    resultElement.classList.add('show');
    
    if (message.includes('Draw')) {
        resultElement.classList.add('draw');
    } else if (message.includes('AI Wins')) {
        resultElement.classList.add('ai-win');
    }
    
    // Disable all cells
    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.add('disabled');
    });
}

// Update status display
function updateStatus() {
    document.getElementById('currentPlayer').textContent = currentPlayer;
}

// Render board
function renderBoard() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach((cell, index) => {
        cell.textContent = board[index];
        cell.className = 'cell';
        if (board[index] === 'X') {
            cell.classList.add('x');
        } else if (board[index] === 'O') {
            cell.classList.add('o');
        }
    });
}

// Reset game
function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    gameOver = false;
    
    document.getElementById('result').classList.remove('show', 'draw', 'ai-win');
    document.getElementById('result').textContent = '';
    
    updateStatus();
    renderBoard();
}

// Initialize
renderBoard();
