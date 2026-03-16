// Estado do Jogo
let gameState = {
    hunger: 100,
    happiness: 100,
    energy: 100,
    coins: 0,
    level: 1,
    xp: 0,
    mealCount: 0,
    playCount: 0,
    lastActionTime: 0,
    items: [],
    collectedItems: new Set() // Para 70 coisas
};

// Carregar estado do jogo
function loadGame() {
    const saved = localStorage.getItem('kittyGameState');
    if (saved) {
        const parsed = JSON.parse(saved);
        gameState = parsed;
        gameState.collectedItems = new Set(parsed.collectedItems || []);
    }
    updateUI();
}

// Salvar estado do jogo
function saveGame() {
    const toSave = { ...gameState, collectedItems: Array.from(gameState.collectedItems) };
    localStorage.setItem('kittyGameState', JSON.stringify(toSave));
}

// Atualizar interface
function updateUI() {
    // Atualizar barras de status
    updateStatusBar('hunger', gameState.hunger);
    updateStatusBar('happiness', gameState.happiness);
    updateStatusBar('energy', gameState.energy);

    // Atualizar moedas
    document.getElementById('coins').textContent = gameState.coins;

    // Atualizar stats
    document.getElementById('level').textContent = gameState.level;
    document.getElementById('xp').textContent = `${gameState.xp}/${gameState.level * 100}`;
    document.getElementById('mealCount').textContent = gameState.mealCount;
    document.getElementById('playCount').textContent = gameState.playCount;

    // Atualizar coleção
    document.getElementById('collectedCount').textContent = gameState.collectedItems.size;
    updateCollectionGrid();

    // Atualizar expressão
    updateExpression();

    saveGame();
}

function updateStatusBar(type, value) {
    const bar = document.getElementById(type + 'Bar');
    const valueSpan = document.getElementById(type + 'Value');
    const percentage = Math.max(0, Math.min(100, value));
    
    bar.style.width = percentage + '%';
    valueSpan.textContent = Math.round(percentage) + '%';
}

// Expressões da Hello Kitty
function updateExpression() {
    const bubble = document.getElementById('thoughtBubble');
    let message = '';

    if (gameState.hunger < 30) {
        message = '😋 Estou com fome!';
    } else if (gameState.happiness < 30) {
        message = '😢 Estou triste...';
    } else if (gameState.energy < 30) {
        message = '😴 Estou cansada...';
    } else if (gameState.hunger < 50) {
        message = '🤔 Um biscoitinho seria bom';
    } else if (gameState.happiness < 50) {
        message = '😐 Vamos brincar?';
    } else if (gameState.energy < 60) {
        message = '😪 Preciso descansar';
    } else {
        const messages = [
            '😊 Olá!',
            '💕 Amo você!',
            '🎀 Que dia lindo!',
            '✨ Estou feliz!',
            '🌟 Vamos brincar?'
        ];
        message = messages[Math.floor(Math.random() * messages.length)];
    }

    bubble.textContent = message;
}

// Alimentar
function feed() {
    if (!canAction()) return;
    
    gameState.hunger = Math.min(100, gameState.hunger + 30);
    gameState.happiness = Math.max(0, gameState.happiness - 5);
    gameState.mealCount++;
    addXP(10);

    animateAction('eating');
    showNotification('Delicioso! 😋');
    updateUI();
}

// Brincar
function play() {
    if (!canAction()) return;
    
    gameState.happiness = Math.min(100, gameState.happiness + 35);
    gameState.hunger = Math.max(0, gameState.hunger - 20);
    gameState.energy = Math.max(0, gameState.energy - 25);
    gameState.playCount++;
    gameState.coins += 15;
    addXP(15);

    animateAction('jumping');
    showNotification('Que diversão! 🎉');
    updateUI();
}

// Dormir
function sleep() {
    if (!canAction()) return;
    
    gameState.energy = Math.min(100, gameState.energy + 50);
    gameState.hunger = Math.max(0, gameState.hunger - 15);
    gameState.happiness = Math.max(0, gameState.happiness - 10);
    addXP(5);

    animateAction('sleeping');
    showNotification('Que sono gostoso! 😴');
    updateUI();
}

// Acariciar
function pet() {
    if (!canAction()) return;
    
    gameState.happiness = Math.min(100, gameState.happiness + 15);
    gameState.coins += 5;
    addXP(5);

    animateAction('petting');
    showNotification('Rooooh! 💕');
    updateUI();
}

// Verificar cooldown
function canAction() {
    const now = Date.now();
    const cooldown = 500; // 500ms entre ações
    
    if (now - gameState.lastActionTime < cooldown) {
        return false;
    }
    
    gameState.lastActionTime = now;
    return true;
}

// Animar ações
function animateAction(action) {
    const character = document.getElementById('character');
    character.classList.remove('jumping', 'eating', 'sleeping', 'petting');
    
    // Reflow para retrigger animação
    void character.offsetWidth;
    
    if (action === 'jumping') {
        character.classList.add('jumping');
    } else if (action === 'eating') {
        character.classList.add('eating');
    } else if (action === 'sleeping') {
        character.classList.add('sleeping');
    } else if (action === 'petting') {
        character.style.transform = 'scaleX(-1)';
        setTimeout(() => {
            character.style.transform = 'scaleX(1)';
        }, 300);
    }
}

// Adicionar XP
function addXP(amount) {
    gameState.xp += amount;
    
    while (gameState.xp >= gameState.level * 100) {
        gameState.xp -= gameState.level * 100;
        gameState.level++;
        showNotification(`⭐ Level ${gameState.level}!`);
    }
}

// Comprar itens
function buyItem(itemType, price) {
    if (gameState.coins >= price) {
        gameState.coins -= price;
        gameState.items.push(itemType);
        
        let itemName = '';
        let message = '';
        
        switch(itemType) {
            case 'treat':
                gameState.hunger = Math.min(100, gameState.hunger + 15);
                itemName = 'Bolo';
                message = `Que delícia! 🧁`;
                break;
            case 'toy':
                gameState.happiness = Math.min(100, gameState.happiness + 25);
                itemName = 'Balão';
                message = `Que legal! 🎈`;
                break;
            case 'dress':
                gameState.happiness = Math.min(100, gameState.happiness + 30);
                itemName = 'Vestido';
                message = `Estou linda! 👗`;
                break;
            case 'accessory':
                gameState.happiness = Math.min(100, gameState.happiness + 35);
                itemName = 'Acessório';
                message = `Que brilho! 💎`;
                break;
        }
        
        showNotification(`Comprou ${itemName}! ${message}`);
        updateUI();
    } else {
        showNotification('💰 Moedas insuficientes!');
    }
}

// Mostrar notificação
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('fadeOut');
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 2000);
}

// Reiniciar jogo
function resetGame() {
    if (confirm('Tem certeza que deseja reiniciar o jogo?')) {
        gameState = {
            hunger: 100,
            happiness: 100,
            energy: 100,
            coins: 0,
            level: 1,
            xp: 0,
            mealCount: 0,
            playCount: 0,
            lastActionTime: 0,
            items: [],
            collectedItems: new Set()
        };
        localStorage.removeItem('kittyGameState');
        updateUI();
        showNotification('Jogo reiniciado! 🎀');
    }
}

// Sistema de decaimento de necessidades
setInterval(() => {
    // Fome aumenta (valor diminui)
    gameState.hunger = Math.max(0, gameState.hunger - 1);
    
    // Felicidade e energia diminuem ao longo do tempo
    gameState.happiness = Math.max(0, gameState.happiness - 0.5);
    gameState.energy = Math.max(0, gameState.energy - 0.8);
    
    // Ganhar moedas passivamente
    if (gameState.happiness > 50) {
        gameState.coins += 1;
    }
    
    updateUI();
}, 2000); // A cada 2 segundos

// Carregar jogo ao iniciar
window.addEventListener('load', loadGame);

// Salvar jogo quando sair
window.addEventListener('beforeunload', saveGame);

// Toque/Clique no personagem
document.addEventListener('DOMContentLoaded', () => {
    const character = document.getElementById('character');
    
    character.addEventListener('click', () => {
        pet();
    });
    
    character.addEventListener('touch', (e) => {
        e.preventDefault();
        pet();
    });
});

// Minigames
function openMinigames() {
    document.querySelector('.main-content').style.display = 'none';
    document.getElementById('minigamesSection').style.display = 'block';
}

function closeMinigames() {
    document.getElementById('minigamesSection').style.display = 'none';
    document.querySelector('.main-content').style.display = 'block';
    document.getElementById('minigameArea').innerHTML = '';
}

function startMemoryGame() {
    const area = document.getElementById('minigameArea');
    area.innerHTML = `
        <h3>🧠 Jogo da Memória</h3>
        <p>Encontre os pares!</p>
        <div id="memoryBoard" class="memory-board"></div>
        <button onclick="closeMinigames()">Voltar</button>
    `;
    createMemoryBoard();
}

function createMemoryBoard() {
    const board = document.getElementById('memoryBoard');
    const emojis = ['🍎', '🍌', '🍇', '🍓', '🍑', '🍒'];
    const cards = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    let flippedCards = [];
    let matchedPairs = 0;

    board.innerHTML = '';
    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.emoji = emoji;
        card.dataset.index = index;
        card.addEventListener('click', () => flipCard(card, cards, flippedCards, matchedPairs));
        board.appendChild(card);
    });
}

function flipCard(card, cards, flippedCards, matchedPairs) {
    if (card.classList.contains('flipped') || flippedCards.length >= 2) return;

    card.classList.add('flipped');
    card.textContent = card.dataset.emoji;
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        setTimeout(() => {
            if (flippedCards[0].dataset.emoji === flippedCards[1].dataset.emoji) {
                flippedCards.forEach(c => c.classList.add('matched'));
                matchedPairs++;
                if (matchedPairs === cards.length / 2) {
                    gameState.coins += 50;
                    addXP(20);
                    showNotification('Vitória! +50 💰 +20 XP');
                    updateUI();
                }
            } else {
                flippedCards.forEach(c => {
                    c.classList.remove('flipped');
                    c.textContent = '';
                });
            }
            flippedCards = [];
        }, 1000);
    }
}

function startClickGame() {
    const area = document.getElementById('minigameArea');
    area.innerHTML = `
        <h3>👆 Jogo de Cliques</h3>
        <p>Clique no alvo o mais rápido possível! Tempo: <span id="clickTime">10</span>s</p>
        <div id="clickTarget" class="click-target">🎯</div>
        <p>Cliques: <span id="clickCount">0</span></p>
        <button onclick="closeMinigames()">Voltar</button>
    `;
    startClickTimer();
}

function startClickTimer() {
    let time = 10;
    let clicks = 0;
    const timeSpan = document.getElementById('clickTime');
    const countSpan = document.getElementById('clickCount');
    const target = document.getElementById('clickTarget');

    target.addEventListener('click', () => clicks++);

    const timer = setInterval(() => {
        time--;
        timeSpan.textContent = time;
        countSpan.textContent = clicks;

        if (time <= 0) {
            clearInterval(timer);
            const reward = Math.floor(clicks / 5) * 10;
            gameState.coins += reward;
            addXP(Math.floor(clicks / 10));
            showNotification(`Fim! Cliques: ${clicks}, +${reward} 💰`);
            updateUI();
        }
    }, 1000);
}

function startGuessGame() {
    const secret = Math.floor(Math.random() * 100) + 1;
    let attempts = 0;
    const area = document.getElementById('minigameArea');
    area.innerHTML = `
        <h3>❓ Adivinhe o Número</h3>
        <p>Adivinhe um número entre 1 e 100!</p>
        <input type="number" id="guessInput" min="1" max="100">
        <button onclick="makeGuess(${secret})">Adivinhar</button>
        <p id="guessFeedback"></p>
        <button onclick="closeMinigames()">Voltar</button>
    `;
}

function makeGuess(secret) {
    const input = document.getElementById('guessInput');
    const feedback = document.getElementById('guessFeedback');
    const guess = parseInt(input.value);
    let attempts = parseInt(feedback.dataset.attempts || 0) + 1;
    feedback.dataset.attempts = attempts;

    if (guess === secret) {
        const reward = Math.max(100 - attempts * 10, 10);
        gameState.coins += reward;
        addXP(15);
        feedback.textContent = `Correto! Era ${secret}. +${reward} 💰`;
        showNotification('Vitória! 🎉');
        updateUI();
    } else if (guess < secret) {
        feedback.textContent = 'Muito baixo! Tentativas: ' + attempts;
    } else {
        feedback.textContent = 'Muito alto! Tentativas: ' + attempts;
    }
}

function startPuzzleGame() {
    const area = document.getElementById('minigameArea');
    const puzzle = ['🐱', '🎀', '🌸', '💖'];
    const shuffled = [...puzzle].sort(() => Math.random() - 0.5);
    let currentIndex = 0;

    area.innerHTML = `
        <h3>🧩 Quebra-Cabeça</h3>
        <p>Arraste os itens para a ordem correta: Gatinho, Laço, Flor, Coração</p>
        <div id="puzzleContainer" class="puzzle-container"></div>
        <p id="puzzleFeedback"></p>
        <button onclick="closeMinigames()">Voltar</button>
    `;

    const container = document.getElementById('puzzleContainer');
    shuffled.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'puzzle-piece';
        div.textContent = item;
        div.draggable = true;
        div.addEventListener('dragstart', (e) => e.dataTransfer.setData('text', index));
        container.appendChild(div);
    });

    const dropZone = document.createElement('div');
    dropZone.className = 'puzzle-dropzone';
    dropZone.textContent = 'Solte aqui';
    dropZone.addEventListener('dragover', (e) => e.preventDefault());
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const draggedIndex = e.dataTransfer.getData('text');
        const draggedItem = shuffled[draggedIndex];
        if (draggedItem === puzzle[currentIndex]) {
            dropZone.textContent = draggedItem;
            currentIndex++;
            if (currentIndex === puzzle.length) {
                gameState.coins += 40;
                addXP(20);
                showNotification('Quebra-cabeça completo! +40 💰');
                updateUI();
            }
        } else {
            document.getElementById('puzzleFeedback').textContent = 'Errado! Tente novamente.';
        }
    });
    container.appendChild(dropZone);
}

function startColorGame() {
    const area = document.getElementById('minigameArea');
    const colors = ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'];
    const targetColor = colors[Math.floor(Math.random() * colors.length)];
    let score = 0;
    let timeLeft = 15;

    area.innerHTML = `
        <h3>🎨 Jogo das Cores</h3>
        <p>Clique na cor correta: ${targetColor}</p>
        <div id="colorBoard" class="color-board"></div>
        <p>Pontos: <span id="colorScore">0</span> | Tempo: <span id="colorTime">15</span></p>
        <button onclick="closeMinigames()">Voltar</button>
    `;

    const board = document.getElementById('colorBoard');
    colors.forEach(color => {
        const btn = document.createElement('button');
        btn.className = 'color-btn';
        btn.textContent = color;
        btn.addEventListener('click', () => {
            if (color === targetColor) {
                score += 10;
                document.getElementById('colorScore').textContent = score;
                const newTarget = colors[Math.floor(Math.random() * colors.length)];
                document.querySelector('#minigameArea p').textContent = `Clique na cor correta: ${newTarget}`;
                targetColor = newTarget;
            }
        });
        board.appendChild(btn);
    });

    const timer = setInterval(() => {
        timeLeft--;
        document.getElementById('colorTime').textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timer);
            gameState.coins += score;
            addXP(Math.floor(score / 10));
            showNotification(`Fim! Pontos: ${score}, +${score} 💰`);
            updateUI();
        }
    }, 1000);
}

function startMathGame() {
    const area = document.getElementById('minigameArea');
    let correct = 0;
    let questionCount = 0;
    const maxQuestions = 5;

    function generateQuestion() {
        const a = Math.floor(Math.random() * 10) + 1;
        const b = Math.floor(Math.random() * 10) + 1;
        const op = ['+', '-', '*'][Math.floor(Math.random() * 3)];
        let answer;
        switch (op) {
            case '+': answer = a + b; break;
            case '-': answer = a - b; break;
            case '*': answer = a * b; break;
        }
        return { question: `${a} ${op} ${b} = ?`, answer };
    }

    let current = generateQuestion();

    area.innerHTML = `
        <h3>➕ Jogo de Matemática</h3>
        <p id="mathQuestion">${current.question}</p>
        <input type="number" id="mathAnswer">
        <button onclick="checkMathAnswer()">Responder</button>
        <p>Corretas: <span id="mathCorrect">0</span>/${maxQuestions}</p>
        <button onclick="closeMinigames()">Voltar</button>
    `;

    window.checkMathAnswer = () => {
        const input = document.getElementById('mathAnswer');
        const userAnswer = parseInt(input.value);
        if (userAnswer === current.answer) {
            correct++;
            document.getElementById('mathCorrect').textContent = correct;
        }
        questionCount++;
        input.value = '';
        if (questionCount < maxQuestions) {
            current = generateQuestion();
            document.getElementById('mathQuestion').textContent = current.question;
        } else {
            const reward = correct * 20;
            gameState.coins += reward;
            addXP(correct * 5);
            showNotification(`Fim! Corretas: ${correct}/${maxQuestions}, +${reward} 💰`);
            updateUI();
        }
    };
}

// 70 Coisas
const collectionItems = [
    '🍎', '🍌', '🍇', '🍓', '🍑', '🍒', '🍍', '🥝', '🍉', '🍊',
    '🍋', '🍈', '🍐', '🍏', '🥭', '🍅', '🥥', '🥑', '🍆', '🥒',
    '🥬', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠',
    '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩',
    '🍗', '🍖', '🌭', '🍔', '🍟', '🍕', '🫓', '🥙', '🌮', '🌯',
    '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱',
    '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢',
    '🍦', '🍧', '🍨', '🍩', '🍪', '🎂', '🍰', '🧁', '🥧', '🍫',
    '🍬', '🍭', '🍮', '🍯', '🍼', '🥛', '☕', '🫖', '🍵', '🧃',
    '🥤', '🧋', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹'
];

function updateCollectionGrid() {
    const grid = document.getElementById('collectionGrid');
    grid.innerHTML = '';
    collectionItems.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'collection-item';
        div.textContent = gameState.collectedItems.has(index) ? item : '❓';
        grid.appendChild(div);
    });
}

function collectRandomItem() {
    if (gameState.coins >= 10) {
        gameState.coins -= 10;
        let available = [];
        collectionItems.forEach((_, index) => {
            if (!gameState.collectedItems.has(index)) available.push(index);
        });
        if (available.length > 0) {
            const randomIndex = available[Math.floor(Math.random() * available.length)];
            gameState.collectedItems.add(randomIndex);
            showNotification(`Coletou ${collectionItems[randomIndex]}!`);
            updateUI();
        } else {
            showNotification('Todas as coisas já foram coletadas!');
            gameState.coins += 10; // Reembolsar
        }
    } else {
        showNotification('💰 Moedas insuficientes!');
    }
}

function collectRareItem() {
    if (gameState.coins >= 50) {
        gameState.coins -= 50;
        let available = [];
        collectionItems.forEach((_, index) => {
            if (!gameState.collectedItems.has(index)) available.push(index);
        });
        if (available.length > 0) {
            // Raro: itens de doces e bebidas (últimos 30)
            const rareItems = available.filter(i => i >= 70);
            const randomIndex = rareItems.length > 0 ? rareItems[Math.floor(Math.random() * rareItems.length)] : available[Math.floor(Math.random() * available.length)];
            gameState.collectedItems.add(randomIndex);
            showNotification(`Coletou item raro ${collectionItems[randomIndex]}! ✨`);
            updateUI();
        } else {
            showNotification('Todas as coisas já foram coletadas!');
            gameState.coins += 50; // Reembolsar
        }
    } else {
        showNotification('💰 Moedas insuficientes!');
    }
}
