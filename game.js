// Pokemon Definitions
const pokemonTypes = {
    electric: {
        name: 'חשמלביב',
        emoji: '⚡',
        baseStats: { hp: 35, attack: 55, defense: 40, spAtk: 50, speed: 90 },
        type: 'Electric',
        description: 'פוקימון חשמל מהיר וזריז'
    },
    fire: {
        name: 'אשמנדר',
        emoji: '🔥',
        baseStats: { hp: 39, attack: 52, defense: 43, spAtk: 60, speed: 65 },
        type: 'Fire',
        description: 'פוקימון אש חזק ותיגרי'
    },
    water: {
        name: 'צבילוני',
        emoji: '💧',
        baseStats: { hp: 44, attack: 48, defense: 65, spAtk: 50, speed: 43 },
        type: 'Water',
        description: 'פוקימון מים טוב בהגנה'
    },
    grass: {
        name: 'בולבדור',
        emoji: '🌿',
        baseStats: { hp: 45, attack: 49, defense: 49, spAtk: 65, speed: 45 },
        type: 'Grass',
        description: 'פוקימון צמח מאוזן'
    },
    dragon: {
        name: 'דרגי',
        emoji: '🐉',
        baseStats: { hp: 52, attack: 64, defense: 45, spAtk: 72, speed: 56 },
        type: 'Dragon',
        description: 'פוקימון דרקון אגדי'
    }
};

const pokemonKeys = Object.keys(pokemonTypes);

// Game State
const gameState = {
    currentLevel: 1,
    playerName: 'אתה',
    playerPokemon: null,
    enemyPokemon: null,
    playerHP: 0,
    enemyHP: 0,
    playerMaxHP: 0,
    enemyMaxHP: 0,
    playerLevel: 1,
    enemyLevel: 1,
    wins: 0,
    caughtPokemon: [],
    playerExp: 0,
    playerExpNeeded: 100,
    defending: false,
    enemyDefending: false
};

// Initialize Game
function startGame() {
    const nameInput = document.getElementById('playerNameInput').value.trim();
    gameState.playerName = nameInput || 'אתה';
    gameState.currentLevel = 1;
    gameState.wins = 0;
    gameState.caughtPokemon = [];
    gameState.playerLevel = 1;
    gameState.playerExp = 0;
    gameState.playerExpNeeded = 100;

    startBattle();
}

function startBattle() {
    // Select random player pokemon
    const playerKey = pokemonKeys[Math.floor(Math.random() * pokemonKeys.length)];
    gameState.playerPokemon = { ...pokemonTypes[playerKey] };

    // Select random enemy pokemon (can be same)
    const enemyKey = pokemonKeys[Math.floor(Math.random() * pokemonKeys.length)];
    gameState.enemyPokemon = { ...pokemonTypes[enemyKey] };

    // Calculate level based on current level
    gameState.playerLevel = gameState.currentLevel;
    gameState.enemyLevel = Math.min(gameState.currentLevel + 1, 5);

    // Calculate HP
    gameState.playerMaxHP = calculateHP(gameState.playerPokemon.baseStats.hp, gameState.playerLevel);
    gameState.enemyMaxHP = calculateHP(gameState.enemyPokemon.baseStats.hp, gameState.enemyLevel);
    gameState.playerHP = gameState.playerMaxHP;
    gameState.enemyHP = gameState.enemyMaxHP;

    gameState.defending = false;
    gameState.enemyDefending = false;

    updateBattleUI();
    showScreen('battleScreen');
    addBattleMessage(`קרב התחיל! אתה קיבלת ${gameState.playerPokemon.name} נגד ${gameState.enemyPokemon.name} של היריב!`);
}

function calculateHP(baseStat, level) {
    return Math.floor(((2 * baseStat + 31) * level) / 100 + level + 10);
}

function calculateDamage(attacker, defender, isSpecial = false) {
    const attackStat = isSpecial ? attacker.baseStats.spAtk : attacker.baseStats.attack;
    const defenseStat = isSpecial ? defender.baseStats.spAtk : defender.baseStats.defense;
    const baseDamage = Math.floor(((2 * attackStat * attacker.level) / 5 + 2) / defender.level + 2);
    const randomFactor = Math.random() * 0.3 + 0.85;
    const defense = gameState.enemyDefending || gameState.defending ? 1.5 : 1;
    return Math.floor(baseDamage * randomFactor / defense);
}

// Battle Actions
function playerAttack() {
    if (!gameState.enemyPokemon) return;

    gameState.defending = false;
    const damage = calculateDamage(gameState.playerPokemon, gameState.enemyPokemon, false);
    gameState.enemyHP = Math.max(0, gameState.enemyHP - damage);

    addBattleMessage(`🎯 ${gameState.playerName} התקיף! ${gameState.enemyPokemon.name} קיבל ${damage} נזק!`);
    flashEmoji('playerEmoji');

    if (gameState.enemyHP <= 0) {
        endBattle(true);
        return;
    }

    setTimeout(enemyAction, 800);
}

function playerSpecial() {
    if (!gameState.enemyPokemon) return;

    gameState.defending = false;
    const damage = Math.floor(calculateDamage(gameState.playerPokemon, gameState.enemyPokemon, true) * 1.5);
    gameState.enemyHP = Math.max(0, gameState.enemyHP - damage);

    addBattleMessage(`💫 ${gameState.playerName} השתמש בהתקפה מיוחדת! ${gameState.enemyPokemon.name} קיבל ${damage} נזק!`);
    flashEmoji('playerEmoji');

    if (gameState.enemyHP <= 0) {
        endBattle(true);
        return;
    }

    setTimeout(enemyAction, 800);
}

function playerDefend() {
    gameState.defending = true;
    addBattleMessage(`🛡️ ${gameState.playerName} התגונן בחוזקה!`);

    setTimeout(enemyAction, 800);
}

function playerCatch() {
    gameState.defending = false;

    // Catch chance based on enemy HP percentage and level difference
    const hpPercent = gameState.enemyHP / gameState.enemyMaxHP;
    const levelDiff = gameState.enemyLevel - gameState.playerLevel;
    let catchChance = 0.3 + (1 - hpPercent) * 0.5 - (levelDiff * 0.1);
    catchChance = Math.max(0.05, Math.min(0.95, catchChance));

    if (Math.random() < catchChance && gameState.caughtPokemon.length < 5) {
        addBattleMessage(`🔴 התפיסה הצליחה! ${gameState.enemyPokemon.name} תפוס!`);
        const pokemonKey = pokemonKeys.find(k => pokemonTypes[k].name === gameState.enemyPokemon.name);
        if (!gameState.caughtPokemon.includes(pokemonKey)) {
            gameState.caughtPokemon.push(pokemonKey);
        }
        endBattle(true);
        return;
    } else if (gameState.caughtPokemon.length >= 5) {
        addBattleMessage(`🔴 כבר תפסת 5 פוקימון! לא יכול לתפוס יותר.`);
    } else {
        const failChance = Math.floor(Math.random() * 3) + 1;
        addBattleMessage(`❌ התפיסה נכשלה... ${gameState.enemyPokemon.name} התחמק! (${failChance}/3 ניסיונות)`);
        gameState.enemyHP = Math.max(0, gameState.enemyHP - 5);
    }

    setTimeout(enemyAction, 800);
}

function enemyAction() {
    const actions = ['attack', 'special', 'defend'];
    const action = actions[Math.floor(Math.random() * actions.length)];

    gameState.enemyDefending = false;

    if (action === 'attack') {
        const damage = calculateDamage(gameState.enemyPokemon, gameState.playerPokemon, false);
        gameState.playerHP = Math.max(0, gameState.playerHP - damage);
        addBattleMessage(`⚔️ ${gameState.enemyPokemon.name} התקיף! קיבלת ${damage} נזק!`);
        flashEmoji('enemyEmoji');
    } else if (action === 'special') {
        const damage = Math.floor(calculateDamage(gameState.enemyPokemon, gameState.playerPokemon, true) * 1.3);
        gameState.playerHP = Math.max(0, gameState.playerHP - damage);
        addBattleMessage(`💫 ${gameState.enemyPokemon.name} השתמש בהתקפה מיוחדת! קיבלת ${damage} נזק!`);
        flashEmoji('enemyEmoji');
    } else {
        gameState.enemyDefending = true;
        addBattleMessage(`🛡️ ${gameState.enemyPokemon.name} התגונן!`);
    }

    updateBattleUI();
    if (gameState.playerHP <= 0) {
        endBattle(false);
    }
}

function endBattle(playerWon) {
    gameState.defending = false;
    gameState.enemyDefending = false;

    if (playerWon) {
        gameState.wins++;
        const exp = Math.floor((gameState.enemyLevel * 10) * (1 + gameState.currentLevel * 0.1));
        gameState.playerExp += exp;

        let levelUp = false;
        while (gameState.playerExp >= gameState.playerExpNeeded) {
            gameState.playerExp -= gameState.playerExpNeeded;
            gameState.playerLevel++;
            gameState.playerExpNeeded = Math.floor(gameState.playerExpNeeded * 1.1);
            levelUp = true;
        }

        const caught = gameState.caughtPokemon.length;
        showLevelComplete(true, exp, levelUp, caught);
    } else {
        showLevelComplete(false, 0, false, 0);
    }
}

function showLevelComplete(playerWon, exp, levelUp, caughtCount) {
    showScreen('levelCompleteScreen');

    const resultTitle = document.getElementById('resultTitle');
    const resultMessage = document.getElementById('resultMessage');
    const rewardInfo = document.getElementById('rewardInfo');
    const nextButton = document.querySelector('#levelCompleteScreen .btn-primary');

    if (playerWon) {
        resultTitle.textContent = '🎉 ניצחת את השלב!';
        resultMessage.textContent = `הצלחת להביס את ${gameState.enemyPokemon.name}!`;

        let rewardHTML = `<p>⭐ קיבלת ${exp} נקודות ניסיון</p>`;
        if (levelUp) {
            rewardHTML += `<p>📈 עלית לרמה ${gameState.playerLevel}!</p>`;
        }
        if (caughtCount === gameState.caughtPokemon.length && caughtCount > 0) {
            rewardHTML += `<p>🎯 תפסת ${gameState.caughtPokemon.length}/5 פוקימון!</p>`;
        }

        rewardInfo.innerHTML = rewardHTML;
        nextButton.onclick = nextLevel;
    } else {
        resultTitle.textContent = '💔 הפרעת!';
        resultMessage.textContent = `${gameState.playerPokemon.name} שלך נפל בקרב...`;
        rewardInfo.innerHTML = `<p>השלב ${gameState.currentLevel} נכשל. נסה שוב!</p>`;
        nextButton.onclick = startBattle;
        nextButton.textContent = '🔄 נסה שוב';
    }
}

function nextLevel() {
    if (gameState.currentLevel >= 5 && gameState.caughtPokemon.length >= 3) {
        showScreen('victoryScreen');
        document.getElementById('totalWins').textContent = gameState.wins;
        document.getElementById('totalCaught').textContent = gameState.caughtPokemon.length;
    } else if (gameState.currentLevel < 5) {
        gameState.currentLevel++;
        startBattle();
    } else {
        showScreen('gameOverScreen');
        document.getElementById('finalLevel').textContent = gameState.currentLevel;
        document.getElementById('finalWins').textContent = gameState.wins;
        document.getElementById('finalCaught').textContent = gameState.caughtPokemon.length;
    }
}

// UI Updates
function updateBattleUI() {
    // Player Pokemon
    document.getElementById('playerEmoji').textContent = gameState.playerPokemon.emoji;
    document.getElementById('playerPokemonName').textContent = gameState.playerPokemon.name;
    document.getElementById('playerHP').textContent = `HP: ${gameState.playerHP}/${gameState.playerMaxHP}`;
    document.getElementById('playerLevel').textContent = `Level: ${gameState.playerLevel}`;
    const playerHPPercent = (gameState.playerHP / gameState.playerMaxHP) * 100;
    document.getElementById('playerHPBar').style.width = playerHPPercent + '%';

    // Enemy Pokemon
    document.getElementById('enemyEmoji').textContent = gameState.enemyPokemon.emoji;
    document.getElementById('enemyName').textContent = gameState.enemyPokemon.name;
    document.getElementById('enemyHP').textContent = `HP: ${gameState.enemyHP}/${gameState.enemyMaxHP}`;
    document.getElementById('enemyLevel').textContent = `Level: ${gameState.enemyLevel}`;
    const enemyHPPercent = (gameState.enemyHP / gameState.enemyMaxHP) * 100;
    document.getElementById('enemyHPBar').style.width = enemyHPPercent + '%';

    // Top Stats
    document.getElementById('levelDisplay').textContent = gameState.currentLevel;
    document.getElementById('playerName').textContent = gameState.playerName;
    document.getElementById('wins').textContent = gameState.wins;
    document.getElementById('caught').textContent = gameState.caughtPokemon.length;
}

function addBattleMessage(message) {
    const messagesDiv = document.getElementById('battleMessages');
    const entry = document.createElement('p');
    entry.className = 'log-entry';

    if (message.includes('התקפה') || message.includes('נזק')) {
        entry.classList.add('damage');
    } else if (message.includes('תפוס')) {
        entry.classList.add('catch');
    }

    entry.textContent = message;
    messagesDiv.insertBefore(entry, messagesDiv.firstChild);

    // Keep only last 10 messages
    while (messagesDiv.children.length > 10) {
        messagesDiv.removeChild(messagesDiv.lastChild);
    }
}

function flashEmoji(elementId) {
    const emoji = document.getElementById(elementId).querySelector('.emoji') || document.getElementById(elementId);
    emoji.classList.add('hit');
    setTimeout(() => emoji.classList.remove('hit'), 300);
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function goToStart() {
    showScreen('startScreen');
    gameState.currentLevel = 1;
    gameState.wins = 0;
    gameState.caughtPokemon = [];
    gameState.playerLevel = 1;
    gameState.playerExp = 0;
    gameState.playerExpNeeded = 100;
}

// Initialize
showScreen('startScreen');
