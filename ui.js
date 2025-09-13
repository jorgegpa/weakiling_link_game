// ui.js: Módulo para manejar todas las interacciones con el DOM.

const UI = {
    // Referencias a todos los elementos del DOM que necesitamos
    setupScreen: document.getElementById('setup-screen'),
    gameArea: document.getElementById('game-area'),
    votingScreen: document.getElementById('voting-screen'),
    intermissionScreen: document.getElementById('intermission-screen'),
    resultScreen: document.getElementById('result-screen'),
    playerCountSelect: document.getElementById('player-count'),
    playerNamesContainer: document.getElementById('player-names-container'),
    startGameButton: document.getElementById('start-game-button'),
    roundDisplay: document.getElementById('round'),
    timerDisplay: document.getElementById('timer'),
    currentPlayerTurnDisplay: document.getElementById('current-player-turn'),
    currentChainDisplay: document.getElementById('current-chain'),
    bankedMoneyDisplay: document.getElementById('total-banked'),
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    bankButton: document.getElementById('bank-button'),
    restartButton: document.getElementById('restart-button'),
    eliminationMessage: document.getElementById('elimination-message'),
    nextRoundButton: document.getElementById('next-round-button'),
    votingInstructions: document.getElementById('voting-instructions'),
    votingOptions: document.getElementById('voting-options'),
    resultTitle: document.getElementById('result-title'),
    resultMessage: document.getElementById('result-message'),
    moneyChainElement: document.getElementById('money-chain'),

    // --- Métodos para actualizar la interfaz ---

    // Función para generar los campos de nombre de jugador
    generatePlayerInputs() {
        const count = this.playerCountSelect.value;
        this.playerNamesContainer.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = `Nombre Jugador ${i + 1}`;
            input.className = 'player-name-input';
            input.value = `Jugador ${i + 1}`;
            this.playerNamesContainer.appendChild(input);
        }
    },

    showScreen(screen) {
        this.setupScreen.classList.add('hidden');
        this.gameArea.classList.add('hidden');
        this.votingScreen.classList.add('hidden');
        this.intermissionScreen.classList.add('hidden');
        this.resultScreen.classList.add('hidden');
        screen.classList.remove('hidden');
    },

    updateTimer(timeLeft) {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        this.timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    },

    updateRound(roundNumber) {
        this.roundDisplay.textContent = `Ronda ${roundNumber}`;
    },

    updateBank(totalBanked) {
        this.bankedMoneyDisplay.textContent = totalBanked;
    },

    updateChain(chainValue) {
        this.currentChainDisplay.textContent = chainValue;
    },

    displayQuestion(question, playerName) {
        this.currentPlayerTurnDisplay.textContent = `Turno de: ${playerName}`;
        this.questionText.textContent = question.question;
        this.optionsContainer.innerHTML = '';
        return question.options;
    },
    
    displayFinalQuestion(question, playerName, questionCounter, incorrectAnswers) {
        this.currentPlayerTurnDisplay.textContent = `Pregunta ${questionCounter}/10 para ${playerName} (Fallos: ${incorrectAnswers})`;
        this.questionText.textContent = question.question;
        this.optionsContainer.innerHTML = '';
        return question.options;
    },

    createOptionButton(optionText, onClick) {
        const button = document.createElement('button');
        button.textContent = optionText;
        button.addEventListener('click', onClick);
        this.optionsContainer.appendChild(button);
    },
    
    createVoteButton(player, isSelf, onClick) {
        const voteButton = document.createElement('button');
        voteButton.textContent = player.name;
        if (isSelf) voteButton.disabled = true;
        voteButton.onclick = () => onClick(player);
        this.votingOptions.appendChild(voteButton);
    },

    prepareForFinalRound() {
        this.timerDisplay.style.display = 'none';
        this.bankButton.style.display = 'none';
        this.moneyChainElement.style.display = 'none';
        this.bankedMoneyDisplay.parentElement.style.display = 'none';
    }
};