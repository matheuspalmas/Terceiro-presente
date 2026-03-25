const TARGET_SCORE = 14;
const GAME_TIME = 20;
const TOTAL_PAIRS = 6;
const TOTAL_QUESTIONS = 5;
const TIMING_TOTAL_ROUNDS = 5;
const TIMING_REQUIRED_HITS = 3;
const REVEAL_WORDS = ['O', 'melhor', 'ainda', 'está', 'por', 'vir'];

const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const retryBtn = document.getElementById('retryBtn');
const phase2Btn = document.getElementById('phase2Btn');

const introCard = document.getElementById('introCard');
const countdownCard = document.getElementById('countdownCard');
const countdownLabel = document.getElementById('countdownLabel');
const countdownSub = document.getElementById('countdownSub');
const countdownNumber = document.getElementById('countdownNumber');

const heartsCard = document.getElementById('heartsCard');
const transitionCard = document.getElementById('transitionCard');
const memoryCard = document.getElementById('memoryCard');
const quizCard = document.getElementById('quizCard');
const timingCard = document.getElementById('timingCard');
const revealCard = document.getElementById('revealCard');
const resultCard = document.getElementById('resultCard');
const failCard = document.getElementById('failCard');

const playground = document.getElementById('playground');
const scoreValue = document.getElementById('scoreValue');
const timerValue = document.getElementById('timerValue');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const timerBox = document.getElementById('timerBox');

const pairsValue = document.getElementById('pairsValue');
const movesValue = document.getElementById('movesValue');
const memoryGrid = document.getElementById('memoryGrid');

const quizStepValue = document.getElementById('quizStepValue');
const quizScoreValue = document.getElementById('quizScoreValue');
const quizQuestion = document.getElementById('quizQuestion');
const quizOptions = document.getElementById('quizOptions');
const quizFeedback = document.getElementById('quizFeedback');
const nextQuestionBtn = document.getElementById('nextQuestionBtn');
const timingHitsValue = document.getElementById('timingHitsValue');
const timingRoundValue = document.getElementById('timingRoundValue');
const timingFeedback = document.getElementById('timingFeedback');
const timingActionBtn = document.getElementById('timingActionBtn');
const timingMarker = document.getElementById('timingMarker');
const timingTarget = document.getElementById('timingTarget');
const revealStepValue = document.getElementById('revealStepValue');
const revealBuiltValue = document.getElementById('revealBuiltValue');
const revealSlots = document.getElementById('revealSlots');
const revealWords = document.getElementById('revealWords');
const revealFeedback = document.getElementById('revealFeedback');
const revealRetryBtn = document.getElementById('revealRetryBtn');
const copyLetterBtn = document.getElementById('copyLetterBtn');
const loveLetterInput = document.getElementById('loveLetter');

let score = 0;
let timeLeft = GAME_TIME;
let heartSpawner = null;
let gameTimer = null;
let heartsActive = false;

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let foundPairs = 0;
let moves = 0;
let quizIndex = 0;
let quizScore = 0;
let quizLocked = false;
let timingRound = 1;
let timingHits = 0;
let timingPosition = 0;
let timingDirection = 1;
let timingAnimationId = null;
let timingActive = false;
let revealIndex = 0;

const heartSymbols = ['💖', '💗', '💘', '💕', '💝'];
const clickTexts = ['+1', 'amor!', '💞', 'foi!', 'mais um!'];

const quizQuestions = [
  { question: 'Qual dessas coisas eu mais amo te ver usando', options: ['Pijaminhas', 'Salto sexy', 'Vestido', 'Saia'], answer: 0, ok: 'Meu Deus como eu amo te ver só de pijaminha sem maquiagem toda linda gostosa perfeita' },
  { question: 'Qual foi o primeiro filme que assistimos juntos', options: ['Cinquenta tons', 'Querido Jhon', 'É assim que acaba', 'Como eu era antes de você'], answer: 2, ok: 'No começo eu ficava meu Deussss filme de romance, agora eu até gosto deles' },
  { question: 'Qual das suas "amigas" eu mais gosto', options: ['Renata', 'NENHUMA', 'Amanda', 'Camila'], answer: 1, ok: 'Se eu pudesse queria que todas se explodissem (a camila até que é legal)' },
  { question: 'Qual palavra define o meu amor por você', options: ['Enorme', 'Infinito', 'Gigantesco', 'Mais ou menos'], answer: 1, ok: 'Não tem nada nesse mundo que se compare ao nível que eu te amo.' },
  { question: 'Se um gênio me concedesse um desejo de uma coisa para eu fazer todo o dia, o que eu escolheria?', options: ['Comer pudim', 'Jogar meus joguinhos', 'Assistir meu vídeos sem ninguem reclamar', 'Pegar no seu PEITINHO'], answer: 3, ok: 'Meu dia seria tão mais feliz, eu ia ser a pessoa mais alegre desse mundo.' }
];

const memoryItems = [
  { symbol: '💌', label: 'Cartinhas' },
  { symbol: '🥖', label: 'Pão' },
  { symbol: '🩵', label: 'Nosso coração' },
  { symbol: '🥴', label: 'Meio blééé' },
  { symbol: '🤣', label: 'Risadas' },
  { symbol: '🆒', label: 'É... kkkk' }
];

function setHidden(el, hidden) {
  el.classList.toggle('hidden', hidden);
}

function showOnly(section) {
  [introCard, countdownCard, heartsCard, transitionCard, memoryCard, quizCard, timingCard, revealCard, resultCard, failCard]
    .forEach(card => setHidden(card, card !== section));
}

function updateScore(animated = false) {
  scoreValue.textContent = score;
  const percent = Math.min(100, Math.round((score / TARGET_SCORE) * 100));
  progressFill.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;

  if (animated) {
    scoreValue.animate(
      [
        { transform: 'scale(1)', offset: 0 },
        { transform: 'scale(1.28)', offset: 0.5 },
        { transform: 'scale(1)', offset: 1 }
      ],
      { duration: 220, easing: 'ease-out' }
    );
  }
}

function updateTimer() {
  timerValue.textContent = timeLeft;
  timerBox.classList.toggle('timer-warning', timeLeft <= 6);
}

function clearHeartsGame() {
  clearInterval(heartSpawner);
  clearInterval(gameTimer);
  heartSpawner = null;
  gameTimer = null;
  heartsActive = false;
  playground.innerHTML = '';
}

function createFloatText(x, y, text) {
  const el = document.createElement('div');
  el.className = 'float-text';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

function createHeart() {
  if (!heartsActive) return;

  const heart = document.createElement('div');
  heart.className = 'heart';
  heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];

  const size = (1.8 + Math.random() * 1.2).toFixed(2);
  const duration = (3 + Math.random() * 1.8).toFixed(2);
  const maxLeft = Math.max(10, playground.clientWidth - 60);
  const left = Math.random() * maxLeft;

  heart.style.left = `${left}px`;
  heart.style.bottom = '-18px';
  heart.style.fontSize = `${size}rem`;
  heart.style.animationDuration = `${duration}s`;

  heart.addEventListener('click', (event) => {
    if (!heartsActive) return;

    score += 1;
    updateScore(true);
    createFloatText(event.clientX, event.clientY, clickTexts[Math.floor(Math.random() * clickTexts.length)]);
    heart.remove();

    if (score >= TARGET_SCORE) {
      endHeartsGame(true);
    }
  });

  heart.addEventListener('animationend', () => heart.remove());
  playground.appendChild(heart);
}

function startHeartsSpawner() {
  createHeart();
  heartSpawner = setInterval(createHeart, 520);
}

function startHeartsTimer() {
  gameTimer = setInterval(() => {
    timeLeft -= 1;
    updateTimer();

    if (timeLeft <= 0) {
      endHeartsGame(score >= TARGET_SCORE);
    }
  }, 1000);
}

function endHeartsGame(win) {
  if (!heartsActive) return;
  clearHeartsGame();

  if (win) {
    showOnly(transitionCard);
  } else {
    showOnly(failCard);
  }
}

function beginHeartsPhase() {
  score = 0;
  timeLeft = GAME_TIME;
  updateScore();
  updateTimer();
  heartsActive = true;
  showOnly(heartsCard);
  startHeartsSpawner();
  startHeartsTimer();
}

function startCountdown(mode) {
  showOnly(countdownCard);

  if (mode === 'phase1') {
    countdownLabel.textContent = 'Preparando a fase 1...';
    countdownSub.textContent = 'Sua fase vai começar 🩵';
  } else {
    countdownLabel.textContent = 'Preparando a fase 2...';
    countdownSub.textContent = 'Agora é hora de testar a sua memória do amor 🥰';
  }

  let current = 3;
  countdownNumber.textContent = current;

  const interval = setInterval(() => {
    current -= 1;

    if (current > 0) {
      countdownNumber.textContent = current;
    } else {
      countdownNumber.textContent = '💖';
      clearInterval(interval);
      setTimeout(() => {
        if (mode === 'phase1') {
          beginHeartsPhase();
        } else {
          beginMemoryPhase();
        }
      }, 650);
    }
  }, 900);
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function updateMemoryHud() {
  pairsValue.textContent = foundPairs;
  movesValue.textContent = moves;
}

function resetMemoryState() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  foundPairs = 0;
  moves = 0;
  updateMemoryHud();
  memoryGrid.innerHTML = '';
}

function createMemoryCard(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'memory-card-item';
  button.dataset.symbol = item.symbol;
  button.setAttribute('aria-label', item.label);

  button.innerHTML = `
    <div class="memory-inner">
      <div class="memory-face memory-front">💗</div>
      <div class="memory-face memory-back">
        <div class="symbol">${item.symbol}</div>
        <div class="label">${item.label}</div>
      </div>
    </div>
  `;

  button.addEventListener('click', () => handleCardFlip(button));
  return button;
}

function handleCardFlip(card) {
  if (lockBoard || card === firstCard || card.classList.contains('matched')) return;

  card.classList.add('flipped');

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves += 1;
  updateMemoryHud();

  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    firstCard.disabled = true;
    secondCard.disabled = true;
    foundPairs += 1;
    updateMemoryHud();

    const matchedOne = firstCard;
    const matchedTwo = secondCard;
    firstCard = null;
    secondCard = null;

    matchedOne.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 240 });
    matchedTwo.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 240 });

    if (foundPairs === TOTAL_PAIRS) {
      setTimeout(() => beginQuizPhase(), 500);
    }
    return;
  }

  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove('flipped');
    secondCard.classList.remove('flipped');
    firstCard = null;
    secondCard = null;
    lockBoard = false;
  }, 850);
}

function beginMemoryPhase() {
  resetMemoryState();
  showOnly(memoryCard);

  const deck = shuffle([...memoryItems, ...memoryItems]);
  deck.forEach(item => memoryGrid.appendChild(createMemoryCard(item)));
}


function updateQuizHud() {
  quizStepValue.textContent = Math.min(quizIndex + 1, TOTAL_QUESTIONS);
  quizScoreValue.textContent = quizScore;
}

function resetQuizState() {
  quizIndex = 0;
  quizScore = 0;
  quizLocked = false;
  quizFeedback.textContent = '';
  quizFeedback.classList.add('hidden');
  nextQuestionBtn.classList.add('hidden');
  updateQuizHud();
}

function renderQuizQuestion() {
  const current = quizQuestions[quizIndex];
  updateQuizHud();
  quizQuestion.textContent = current.question;
  quizOptions.innerHTML = '';
  quizFeedback.textContent = '';
  quizFeedback.classList.add('hidden');
  nextQuestionBtn.classList.add('hidden');
  quizLocked = false;

  current.options.forEach((option, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option';
    btn.textContent = option;
    btn.addEventListener('click', () => answerQuiz(index, btn));
    quizOptions.appendChild(btn);
  });
}

function answerQuiz(index, button) {
  if (quizLocked) return;
  const current = quizQuestions[quizIndex];
  const buttons = [...quizOptions.querySelectorAll('.quiz-option')];

  if (index === current.answer) {
    quizLocked = true;
    quizScore += 1;
    quizScoreValue.textContent = quizScore;

    buttons.forEach((btn, i) => {
      if (i === current.answer) btn.classList.add('correct');
      btn.disabled = true;
    });

    quizFeedback.textContent = current.ok;
    quizFeedback.classList.remove('hidden');
    nextQuestionBtn.classList.remove('hidden');
    return;
  }

  button.classList.add('wrong');
  button.disabled = true;
  quizFeedback.textContent = 'Essa não 😘 tenta mais uma vez até encontrar a certa.';
  quizFeedback.classList.remove('hidden');
}

function beginQuizPhase() {
  resetQuizState();
  resetTimingState();
  showOnly(quizCard);
  renderQuizQuestion();
}

function advanceQuiz() {
  if (quizIndex >= TOTAL_QUESTIONS - 1) {
    beginTimingPhase();
    return;
  }
  quizIndex += 1;
  renderQuizQuestion();
}


function stopTimingAnimation() {
  if (timingAnimationId) cancelAnimationFrame(timingAnimationId);
  timingAnimationId = null;
  timingActive = false;
}

function updateTimingHud() {
  timingHitsValue.textContent = timingHits;
  timingRoundValue.textContent = timingRound;
}

function resetTimingState() {
  stopTimingAnimation();
  timingRound = 1;
  timingHits = 0;
  timingPosition = 0;
  timingDirection = 1;
  timingFeedback.textContent = 'Espere o marcador entrar no polvo e clique.';
  timingActionBtn.disabled = false;
  timingMarker.classList.remove('miss', 'hit');
  updateTimingHud();
}

function animateTiming() {
  if (!timingActive) return;
  const trackWidth = timingMarker.parentElement.clientWidth - timingMarker.clientWidth;
  timingPosition += 6 * timingDirection;
  if (timingPosition <= 0) {
    timingPosition = 0;
    timingDirection = 1;
  }
  if (timingPosition >= trackWidth) {
    timingPosition = trackWidth;
    timingDirection = -1;
  }
  timingMarker.style.left = `${timingPosition}px`;
  timingAnimationId = requestAnimationFrame(animateTiming);
}

function beginTimingRound() {
  stopTimingAnimation();
  timingActive = true;
  timingMarker.classList.remove('miss', 'hit');
  timingPosition = 0;
  timingDirection = 1;
  timingMarker.style.left = '0px';
  timingFeedback.textContent = `Rodada ${timingRound}: acerte o polvo no momento certo.`;
  timingActionBtn.disabled = false;
  updateTimingHud();
  animateTiming();
}

function handleTimingAttempt() {
  if (!timingActive) return;

  const markerRect = timingMarker.getBoundingClientRect();
  const targetRect = timingTarget.getBoundingClientRect();
  const markerCenter = markerRect.left + markerRect.width / 2;
  const targetLeft = targetRect.left + 8;
  const targetRight = targetRect.right - 8;
  const hit = markerCenter >= targetLeft && markerCenter <= targetRight;

  if (hit) {
    timingHits += 1;
    timingFeedback.textContent = 'Acertou 🐙 você pegou o momento certinho.';
    timingMarker.classList.remove('miss');
    timingMarker.classList.add('hit');
  } else {
    timingFeedback.textContent = 'Quase! Respira e tenta acertar melhor a próxima rodada.';
    timingMarker.classList.remove('hit');
    timingMarker.classList.add('miss');
  }

  timingActionBtn.disabled = true;
  stopTimingAnimation();
  updateTimingHud();

  if (timingRound >= TIMING_TOTAL_ROUNDS) {
    setTimeout(() => {
      if (timingHits >= TIMING_REQUIRED_HITS) {
        beginRevealPhase();
      } else {
        showOnly(failCard);
      }
    }, 700);
    return;
  }

  setTimeout(() => {
    timingRound += 1;
    beginTimingRound();
  }, 850);
}

function updateRevealHud() {
  revealStepValue.textContent = Math.min(revealIndex + 1, REVEAL_WORDS.length);
  revealBuiltValue.textContent = revealIndex;
}

function renderRevealSlots() {
  revealSlots.innerHTML = '';
  REVEAL_WORDS.forEach((word, index) => {
    const slot = document.createElement('div');
    slot.className = `reveal-slot ${index < revealIndex ? 'filled' : ''}`;
    slot.textContent = index < revealIndex ? REVEAL_WORDS[index] : `Peça ${index + 1}`;
    revealSlots.appendChild(slot);
  });
}

function buildRevealWordButton(word) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'reveal-word';
  btn.textContent = word;
  btn.addEventListener('click', () => handleRevealChoice(word, btn));
  return btn;
}

function resetRevealState() {
  revealIndex = 0;
  revealFeedback.textContent = 'Comece escolhendo a primeira palavra da frase.';
  revealRetryBtn.classList.add('hidden');
  revealRetryBtn.disabled = false;
  updateRevealHud();
  renderRevealSlots();
  revealWords.innerHTML = '';
  shuffle(REVEAL_WORDS).forEach(word => revealWords.appendChild(buildRevealWordButton(word)));
}

function handleRevealChoice(word, button) {
  const expected = REVEAL_WORDS[revealIndex];

  if (word === expected) {
    button.disabled = true;
    button.classList.add('used');
    revealIndex += 1;
    updateRevealHud();
    renderRevealSlots();

    if (revealIndex >= REVEAL_WORDS.length) {
      revealFeedback.textContent = 'Você montou a frase certinha ✨ agora a revelação está completa.';
      setTimeout(() => showOnly(resultCard), 850);
      return;
    }

    revealFeedback.textContent = `Isso 💖 agora encontre a próxima palavra.`;
    return;
  }

  revealFeedback.textContent = 'Essa peça não entra agora 😘 tenta outra até a frase encaixar.';
  button.classList.add('shake');
  setTimeout(() => button.classList.remove('shake'), 300);
}

function beginRevealPhase() {
  resetRevealState();
  showOnly(revealCard);
}

function beginTimingPhase() {
  resetTimingState();
  showOnly(timingCard);
  beginTimingRound();
}

function restartFullFlow() {
  clearHeartsGame();
  resetMemoryState();
  resetQuizState();
  resetTimingState();
  resetRevealState();
  showOnly(introCard);
}

startBtn.addEventListener('click', () => startCountdown('phase1'));
phase2Btn.addEventListener('click', () => startCountdown('phase2'));
restartBtn.addEventListener('click', restartFullFlow);
retryBtn.addEventListener('click', () => startCountdown('phase1'));

nextQuestionBtn.addEventListener('click', advanceQuiz);

timingActionBtn.addEventListener('click', handleTimingAttempt);

revealRetryBtn.addEventListener('click', resetRevealState);


if (copyLetterBtn && loveLetterInput) {
  copyLetterBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(loveLetterInput.value || '');
      const oldText = copyLetterBtn.textContent;
      copyLetterBtn.textContent = 'Cartinha copiada 💖';
      setTimeout(() => {
        copyLetterBtn.textContent = oldText;
      }, 1800);
    } catch (error) {
      const oldText = copyLetterBtn.textContent;
      copyLetterBtn.textContent = 'Não deu para copiar';
      setTimeout(() => {
        copyLetterBtn.textContent = oldText;
      }, 1800);
    }
  });
}
