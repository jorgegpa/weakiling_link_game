// game.js: Módulo para la lógica principal y el estado del juego.

document.addEventListener('DOMContentLoaded', () => {
    // --- Estado del Juego (Variables) ---
    let allQuestions = [];
    let questionsForCurrentGame = [];
    const moneyChainValues = [0, 10, 25, 50, 100, 200, 400, 800, 1000];
    let players = [];
    let activePlayerIndexes = [];
    let turnIndex = 0;
    let currentQuestionIndex = 0;
    let currentRound = 1;
    let totalBanked = 0;
    let currentChainIndex = 0;
    let timeLeft = 120;
    let timerInterval;

    // --- Lógica de Carga de Preguntas ---
    async function loadQuestions() {
        try {
            const response = await fetch('questions.json');
            if (!response.ok) throw new Error(`Error al cargar: ${response.statusText}`);
            allQuestions = await response.json();
            UI.startGameButton.textContent = 'Empezar a Jugar';
            UI.startGameButton.disabled = false;
        } catch (error) {
            UI.startGameButton.textContent = 'Error al Cargar Preguntas';
            alert('No se pudo cargar "questions.json".');
            console.error(error);
        }
    }

    // --- Lógica de Configuración e Inicio ---
    function setupGame() {
        const nameInputs = document.querySelectorAll('.player-name-input');
        const tempPlayers = [];
        nameInputs.forEach(input => {
            if (input.value.trim() !== '') {
                tempPlayers.push({ name: input.value.trim(), isEliminated: false });
            }
        });

        if (tempPlayers.length !== parseInt(UI.playerCountSelect.value)) {
            alert('Por favor, introduce un nombre para cada jugador.');
            return;
        }

        players = tempPlayers;
        questionsForCurrentGame = [...allQuestions];
        shuffleArray(questionsForCurrentGame);
        currentQuestionIndex = 0;
        
        startRound();
    }

    function startRound() {
        UI.showScreen(UI.gameArea);

        activePlayerIndexes = players.map((p, i) => p.isEliminated ? -1 : i).filter(i => i !== -1);
        turnIndex = 0;
        
        players.forEach(p => {
            p.roundStats = { correct: 0, incorrect: 0, banked: 0 };
            p.votes = 0;
        });

        UI.updateRound(currentRound);
        timeLeft = 130 - (currentRound * 10);
        UI.updateTimer(timeLeft);
        
        currentChainIndex = 0;
        UI.updateChain(moneyChainValues[currentChainIndex]);

        showQuestion();
        timerInterval = setInterval(updateTimer, 1000);
    }

    // --- Lógica de Juego (Rondas Normales) ---
    function showQuestion() {
        if (currentQuestionIndex >= questionsForCurrentGame.length) {
            alert("Se han agotado las preguntas del banco para esta partida.");
            endRound();
            return;
        }

        const currentPlayer = players[activePlayerIndexes[turnIndex]];
        const question = questionsForCurrentGame[currentQuestionIndex];
        
        const shuffledOptions = shuffleArray([...question.options]);
        UI.displayQuestion(question, currentPlayer.name);
        
        shuffledOptions.forEach(option => {
            UI.createOptionButton(option, () => checkAnswer(option, question.answer));
        });

        UI.bankButton.onclick = () => bankMoney(true);
    }

    function checkAnswer(selectedOption, correctAnswer) {
        document.querySelectorAll('#options-container button').forEach(btn => {
            btn.disabled = true;
            if (btn.textContent === correctAnswer) btn.classList.add('correct');
            else if (btn.textContent === selectedOption) btn.classList.add('incorrect');
        });
        UI.bankButton.disabled = true;

        const currentPlayer = players[activePlayerIndexes[turnIndex]];

        if (selectedOption === correctAnswer) {
            if (currentChainIndex < moneyChainValues.length - 1) currentChainIndex++;
            currentPlayer.roundStats.correct++;
            UI.updateChain(moneyChainValues[currentChainIndex]);

            if (moneyChainValues[currentChainIndex] === 1000) {
                setTimeout(() => {
                    alert("¡CADENA MÁXIMA! Han acumulado 1000€ para el banco.");
                    endRound();
                }, 1500);
            } else {
                setTimeout(nextTurn, 1500);
            }
        } else {
            currentChainIndex = 0;
            currentPlayer.roundStats.incorrect++;
            UI.updateChain(moneyChainValues[currentChainIndex]);
            setTimeout(nextTurn, 1500);
        }
    }

    function nextTurn() {
        currentQuestionIndex++;
        turnIndex = (turnIndex + 1) % activePlayerIndexes.length;
        document.querySelectorAll('#options-container button').forEach(btn => btn.disabled = false);
        UI.bankButton.disabled = false;
        if (timeLeft > 0) {
            showQuestion();
        }
    }
    
    function updateTimer() {
        timeLeft--;
        UI.updateTimer(timeLeft);
        if (timeLeft <= 0) endRound();
    }
    
    function endRound() {
        clearInterval(timerInterval);
        bankMoney(false);
        initiateVoting();
    }

    function bankMoney(isPlayerAction) {
        const bankedAmount = moneyChainValues[currentChainIndex];
        if (bankedAmount > 0) {
            totalBanked += bankedAmount;
            UI.updateBank(totalBanked);
            if (isPlayerAction) {
                players[activePlayerIndexes[turnIndex]].roundStats.banked += bankedAmount;
            }
        }
        currentChainIndex = 0;
        UI.updateChain(moneyChainValues[currentChainIndex]);
    }

    // --- Lógica de Votación ---
    let voterIndex = 0;
    function initiateVoting() {
        voterIndex = 0;
        UI.showScreen(UI.votingScreen);
        setupVotingTurn();
    }

    function setupVotingTurn() {
        const currentVoter = players[activePlayerIndexes[voterIndex]];
        UI.votingInstructions.textContent = `Vota ${currentVoter.name}: ¿Quién es el Rival Más Débil?`;
        UI.votingOptions.innerHTML = '';

        activePlayerIndexes.forEach(playerIdx => {
            const isSelf = playerIdx === activePlayerIndexes[voterIndex];
            UI.createVoteButton(players[playerIdx], isSelf, (votedPlayer) => {
                votedPlayer.votes++;
                voterIndex++;
                if (voterIndex < activePlayerIndexes.length) {
                    setupVotingTurn();
                } else {
                    tallyVotes();
                }
            });
        });
    }

    function tallyVotes() {
        let maxVotes = -1;
        players.forEach(p => { if (!p.isEliminated && p.votes > maxVotes) maxVotes = p.votes; });
        const playersWithMaxVotes = players.filter(p => !p.isEliminated && p.votes === maxVotes);

        let eliminatedPlayer;
        if (playersWithMaxVotes.length === 1) {
            eliminatedPlayer = playersWithMaxVotes[0];
        } else {
            let strongestLink = { banked: -1, player: null };
            activePlayerIndexes.forEach(idx => {
                if (players[idx].roundStats.banked > strongestLink.banked) {
                    strongestLink = { banked: players[idx].roundStats.banked, player: players[idx] };
                }
            });
            alert(`¡Hay un empate! ${strongestLink.player.name}, como el rival más fuerte, tu voto decide.`);
            const tieBreakerOptions = playersWithMaxVotes.map(p => p.name).join(' / ');
            let decision;
            do {
                decision = prompt(`¿A quién eliminas, ${strongestLink.player.name}? Opciones: ${tieBreakerOptions}`);
            } while (!playersWithMaxVotes.find(p => p.name.toLowerCase() === decision?.toLowerCase().trim()));
            eliminatedPlayer = playersWithMaxVotes.find(p => p.name.toLowerCase() === decision.toLowerCase().trim());
        }

        eliminatedPlayer.isEliminated = true;
        const remainingPlayers = players.filter(p => !p.isEliminated);
        
        if (remainingPlayers.length < 2) {
            endGame(false, null, "No hay suficientes jugadores para continuar.");
        } else if (remainingPlayers.length === 2) {
            finalRound(remainingPlayers);
        } else {
            UI.eliminationMessage.textContent = `${eliminatedPlayer.name} ha sido eliminado. Quedan ${remainingPlayers.length} jugadores.`;
            UI.showScreen(UI.intermissionScreen);
            currentRound++;
        }
    }
    
    // --- Lógica de Ronda Final ---
    let finalFinalists = [], finalScores = {}, finalistTurnIndex = 0, finalQuestionCounter = 1;
    function finalRound(finalists) {
        finalFinalists = finalists;
        finalistTurnIndex = 0;
        finalQuestionCounter = 1;
        finalScores = {
            [finalists[0].name]: { correct: 0, incorrect: 0 },
            [finalists[1].name]: { correct: 0, incorrect: 0 }
        };

        UI.prepareForFinalRound();
        UI.showScreen(UI.gameArea);
        UI.updateRound("¡Ronda Final!");

        alert(`Empieza la ronda final para ${finalists[0].name}. ¡Con 3 fallos, pierdes!`);
        askFinalQuestion();
    }
    
    function askFinalQuestion() {
        const currentPlayer = finalFinalists[finalistTurnIndex];

        if (finalScores[currentPlayer.name].incorrect >= 3) {
            alert(`${currentPlayer.name} ha acumulado 3 fallos y pierde la ronda.`);
            const winner = finalFinalists[1 - finalistTurnIndex];
            endGame(true, winner, `${currentPlayer.name} ha sido eliminado.`);
            return;
        }
        if (finalQuestionCounter > 10) {
            finalistTurnIndex++;
            finalQuestionCounter = 1;
            if (finalistTurnIndex < finalFinalists.length) {
                alert(`Turno de ${finalFinalists[finalistTurnIndex].name}.`);
                askFinalQuestion();
            } else {
                tallyFinalScores();
            }
            return;
        }
        
        const question = questionsForCurrentGame[currentQuestionIndex++];
        if (!question) {
            alert("Se han acabado las preguntas del banco.");
            tallyFinalScores();
            return;
        }

        const shuffledOptions = shuffleArray([...question.options]);
        UI.displayFinalQuestion(question, currentPlayer.name, finalQuestionCounter, finalScores[currentPlayer.name].incorrect);

        shuffledOptions.forEach(option => {
            UI.createOptionButton(option, () => checkFinalAnswer(option, question.answer));
        });
    }

    function checkFinalAnswer(selectedOption, correctAnswer) {
        document.querySelectorAll('#options-container button').forEach(btn => {
            btn.disabled = true;
            if (btn.textContent === correctAnswer) btn.classList.add('correct');
            else if (btn.textContent === selectedOption) btn.classList.add('incorrect');
        });
        
        const currentPlayer = finalFinalists[finalistTurnIndex];
        if (selectedOption === correctAnswer) {
            finalScores[currentPlayer.name].correct++;
        } else {
            finalScores[currentPlayer.name].incorrect++;
        }

        setTimeout(() => {
            finalQuestionCounter++;
            askFinalQuestion();
        }, 1500);
    }

    function tallyFinalScores() {
        const p1 = finalFinalists[0];
        const p2 = finalFinalists[1];
        const score1 = finalScores[p1.name].correct;
        const score2 = finalScores[p2.name].correct;
        let message = `Marcador Final:\n${p1.name}: ${score1} aciertos\n${p2.name}: ${score2} aciertos`;
        if (score1 > score2) endGame(true, p1, message);
        else if (score2 > score1) endGame(true, p2, message);
        else endGame(false, null, message + "\n\n¡Es un empate! Nadie se lleva el dinero.");
    }
    
    function endGame(isWinner, winner = null, message = "") {
        UI.showScreen(UI.resultScreen);
        if (isWinner && winner) {
            UI.resultTitle.textContent = `¡Felicidades ${winner.name}! Eres el Rival Más Fuerte.`;
            UI.resultMessage.textContent = `${message}\n¡Has ganado un total de ${totalBanked}€!`;
        } else {
            UI.resultTitle.textContent = "El juego ha terminado.";
            UI.resultMessage.textContent = message;
        }
    }

    // --- Funciones Utilitarias ---
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // --- Inicialización del Juego ---
    function init() {
        UI.playerCountSelect.addEventListener('change', () => UI.generatePlayerInputs());
        UI.startGameButton.addEventListener('click', setupGame);
        UI.nextRoundButton.addEventListener('click', startRound);
        UI.restartButton.addEventListener('click', () => location.reload());
        
        UI.generatePlayerInputs();
        loadQuestions();
    }
    
    init();
});