// משחק פוקימון פשוט

class Pokemon {
    constructor(name, emoji, maxHealth) {
        this.name = name;
        this.emoji = emoji;
        this.maxHealth = maxHealth;
        this.health = maxHealth;
    }

    takeDamage(damage) {
        this.health = Math.max(0, this.health - damage);
        return this.health;
    }

    heal() {
        this.health = this.maxHealth;
    }

    isAlive() {
        return this.health > 0;
    }
}

class Game {
    constructor() {
        this.player = new Pokemon('צב מימי', '🐢', 100);
        this.enemy = new Pokemon('שרך אש', '🔥', 100);
        this.gameOver = false;
        this.message = '';
    }

    getAttackDamage(type) {
        const damages = {
            water: { damage: 25, emoji: '💧' },
            fire: { damage: 20, emoji: '🔥' },
            grass: { damage: 22, emoji: '🌿' },
            electric: { damage: 28, emoji: '⚡' }
        };
        return damages[type] || { damage: 15, emoji: '⚔️' };
    }

    playerAttack(type) {
        if (this.gameOver) return false;

        const { damage, emoji } = this.getAttackDamage(type);
        const actualDamage = damage + Math.floor(Math.random() * 10 - 5); // ±5 וריאציה

        this.enemy.takeDamage(actualDamage);
        this.message = `⚔️ התקפת שחקן: ${emoji} גרמה ${actualDamage} נזק!`;

        if (!this.enemy.isAlive()) {
            this.message += ' 🎉 ניצחת!';
            this.gameOver = true;
            return true;
        }

        // תורת היריב
        this.enemyAttack();
        return true;
    }

    enemyAttack() {
        const types = ['water', 'fire', 'grass', 'electric'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        const { damage, emoji } = this.getAttackDamage(randomType);
        const actualDamage = damage + Math.floor(Math.random() * 10 - 5);

        this.player.takeDamage(actualDamage);
        this.message += ` | התקפת יריב: ${emoji} גרמה ${actualDamage} נזק!`;

        if (!this.player.isAlive()) {
            this.message += ' 💀 הפסדת!';
            this.gameOver = true;
        }
    }

    reset() {
        this.player.heal();
        this.enemy.heal();
        this.gameOver = false;
        this.message = 'משחק חדש התחיל! בחר התקפה';
    }
}

// משתנה גלובלי של המשחק
let game = new Game();

// פונקציות לעדכון הממשק
function updateUI() {
    // עדכון בריאות שחקן
    const playerHealthPercent = (game.player.health / game.player.maxHealth) * 100;
    document.getElementById('player-health').style.width = playerHealthPercent + '%';
    document.getElementById('player-health-text').textContent = 
        `${game.player.health}/${game.player.maxHealth}`;

    // עדכון בריאות יריב
    const enemyHealthPercent = (game.enemy.health / game.enemy.maxHealth) * 100;
    document.getElementById('enemy-health').style.width = enemyHealthPercent + '%';
    document.getElementById('enemy-health-text').textContent = 
        `${game.enemy.health}/${game.enemy.maxHealth}`;

    // עדכון הודעה
    document.getElementById('message').textContent = game.message;

    // עדכון כפתורים
    const buttons = document.querySelectorAll('.action-btn');
    buttons.forEach(btn => btn.disabled = game.gameOver);
}

function playerAttack(type) {
    if (game.gameOver) return;
    
    game.playerAttack(type);
    updateUI();

    // עדכון ממשק כל 300ms כדי לתת חיזוי טוב
    setTimeout(() => updateUI(), 300);
}

function resetGame() {
    game.reset();
    document.getElementById('message').textContent = game.message;
    updateUI();
}

// אתחול משחק בהטעינת עמוד
window.addEventListener('DOMContentLoaded', () => {
    game.message = 'ברוכים הבאים! בחר התקפה';
    updateUI();
});
