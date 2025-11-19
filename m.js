// 记忆翻牌游戏类
class MemoryGame {
    constructor() {
        this.currentLevel = 1;
        this.gameBoard = document.getElementById('gameBoard');
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.totalPairs = 0;
        this.moves = 0;
        this.isGameActive = false;
        this.isProcessing = false;
        this.timer = null;
        this.timeElapsed = 0;
        this.timerEnabled = false;
        
        this.init();
    }

    init() {
        // 绑定事件
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('enableTimer').addEventListener('change', (e) => {
            this.timerEnabled = e.target.checked;
        });
    }

    // 计算关卡参数
    getLevelConfig(level) {
        const pairs = level * 2; // 第1关2对，第2关4对，第3关6对...
        const cards = pairs * 2; // 每对2张牌
        
        return { pairs, cards };
    }

    // 生成卡牌数据
    generateCards(level) {
        const config = this.getLevelConfig(level);
        this.totalPairs = config.pairs;
        
        // 创建配对数组
        const pairs = [];
        for (let i = 1; i <= config.pairs; i++) {
            pairs.push(i, i); // 每对两张相同的牌
        }
        
        // 打乱顺序
        this.shuffleArray(pairs);
        
        return pairs;
    }

    // 打乱数组（Fisher-Yates洗牌算法）
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // 创建卡牌元素
    createCardElement(value, index) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.value = value;
        card.dataset.index = index;
        
        const front = document.createElement('div');
        front.className = 'card-front';
        front.textContent = '?';
        
        const back = document.createElement('div');
        back.className = 'card-back';
        back.textContent = value;
        
        card.appendChild(front);
        card.appendChild(back);
        
        card.addEventListener('click', () => this.handleCardClick(card));
        
        return card;
    }

    // 渲染游戏板
    renderBoard() {
        this.gameBoard.innerHTML = '';
        this.cards = [];
        
        const cardValues = this.generateCards(this.currentLevel);
        const config = this.getLevelConfig(this.currentLevel);
        
        // 计算网格布局（尽量接近正方形）
        const cols = Math.ceil(Math.sqrt(config.cards));
        const rows = Math.ceil(config.cards / cols);
        
        this.gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        this.gameBoard.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        
        cardValues.forEach((value, index) => {
            const cardElement = this.createCardElement(value, index);
            this.gameBoard.appendChild(cardElement);
            this.cards.push(cardElement);
        });
    }

    // 处理卡牌点击
    handleCardClick(card) {
        if (!this.isGameActive || this.isProcessing) return;
        if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
        if (this.flippedCards.length >= 2) return;

        // 翻牌
        card.classList.add('flipped');
        this.flippedCards.push(card);
        this.moves++;
        this.updateUI();

        // 检查是否翻了两张牌
        if (this.flippedCards.length === 2) {
            this.checkMatch();
        }
    }

    // 检查配对
    checkMatch() {
        this.isProcessing = true;
        const [card1, card2] = this.flippedCards;

        if (card1.dataset.value === card2.dataset.value) {
            // 配对成功
            setTimeout(() => {
                if (!this.isGameActive) return; // 如果游戏已结束，不执行
                card1.classList.add('matched');
                card2.classList.add('matched');
                this.flippedCards = [];
                this.matchedPairs++;
                this.isProcessing = false;
                this.updateUI();
                this.checkWin();
            }, 500);
        } else {
            // 配对失败
            setTimeout(() => {
                if (!this.isGameActive) return; // 如果游戏已结束，不执行
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                this.flippedCards = [];
                this.isProcessing = false;
            }, 1000);
        }
    }

    // 检查是否胜利
    checkWin() {
        if (this.matchedPairs === this.totalPairs) {
            this.isGameActive = false;
            this.stopTimer();
            this.showStatus('恭喜！通关成功！', 'success');
            
            setTimeout(() => {
                this.nextLevel();
            }, 2000);
        }
    }

    // 进入下一关
    nextLevel() {
        this.currentLevel++;
        this.startGame();
    }

    // 开始游戏
    startGame() {
        this.isGameActive = true;
        this.matchedPairs = 0;
        this.moves = 0;
        this.flippedCards = [];
        this.timeElapsed = 0;
        this.isProcessing = false;
        
        document.getElementById('startBtn').style.display = 'none';
        this.hideStatus();
        
        this.renderBoard();
        this.updateUI();
        this.startTimer();
    }

    // 更新UI
    updateUI() {
        document.getElementById('currentLevel').textContent = this.currentLevel;
        document.getElementById('totalMoves').textContent = this.moves;
        document.getElementById('matchedPairs').textContent = `${this.matchedPairs} / ${this.totalPairs}`;
    }

    // 开始计时器
    startTimer() {
        if (this.timerEnabled) {
            this.timer = setInterval(() => {
                this.timeElapsed++;
                this.updateTimer();
            }, 1000);
        }
    }

    // 停止计时器
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    // 更新计时器显示
    updateTimer() {
        const minutes = Math.floor(this.timeElapsed / 60);
        const seconds = this.timeElapsed % 60;
        const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.getElementById('timer').textContent = timeString;
    }

    // 显示状态消息
    showStatus(message, type = 'info') {
        const statusEl = document.getElementById('gameStatus');
        statusEl.textContent = message;
        statusEl.className = `game-status ${type}`;
        statusEl.style.display = 'block';
    }

    // 隐藏状态消息
    hideStatus() {
        document.getElementById('gameStatus').style.display = 'none';
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});
