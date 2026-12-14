document.addEventListener('DOMContentLoaded', () => {
  const arena = document.getElementById('game-arena');
  if (!arena) return;

  const target = document.getElementById('game-target');
  const startButton = document.getElementById('game-start');
  const resetButton = document.getElementById('game-reset');
  const scoreOutput = document.getElementById('game-score');
  const timeOutput = document.getElementById('game-time');
  const bestOutput = document.getElementById('game-best');
  const message = document.getElementById('arena-message');
  const status = document.getElementById('game-status');

  const ROUND_SECONDS = 20;
  const BEST_KEY = 'ogannes-neon-reflex-best';
  let score = 0;
  let timeLeft = ROUND_SECONDS;
  let timerId = null;
  let isRunning = false;
  let best = readBest();

  function readBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; }
    catch (error) { return 0; }
  }

  function saveBest(value) {
    try { localStorage.setItem(BEST_KEY, String(value)); }
    catch (error) { /* Игра продолжает работать, даже если хранилище недоступно. */ }
  }

  function updateStats() {
    scoreOutput.textContent = String(score);
    timeOutput.textContent = String(timeLeft);
    bestOutput.textContent = String(best);
  }

  function moveTarget() {
    const padding = 30;
    const maxX = Math.max(padding, arena.clientWidth - padding);
    const maxY = Math.max(padding, arena.clientHeight - padding);
    const x = padding + Math.random() * (maxX - padding);
    const y = padding + Math.random() * (maxY - padding);
    target.style.left = `${x}px`;
    target.style.top = `${y}px`;
  }

  function finishGame() {
    isRunning = false;
    window.clearInterval(timerId);
    timerId = null;
    target.hidden = true;
    message.hidden = false;
    message.innerHTML = `<span class="arena-icon">${score > best ? '🏆' : '✦'}</span><strong>Раунд завершён!</strong><span>Твой результат: ${score} ${score === 1 ? 'очко' : 'очков'}. Нажми «Начать игру», чтобы попробовать ещё раз.</span>`;
    if (score > best) {
      best = score;
      saveBest(best);
      status.textContent = 'Новый рекорд! Отличный результат!';
    } else {
      status.textContent = `Игра окончена. Результат: ${score}.`;
    }
    updateStats();
    startButton.textContent = 'Играть ещё раз';
  }

  function startGame() {
    window.clearInterval(timerId);
    score = 0;
    timeLeft = ROUND_SECONDS;
    isRunning = true;
    message.hidden = true;
    target.hidden = false;
    startButton.textContent = 'Игра идёт…';
    status.textContent = 'Раунд начался! Лови цель.';
    updateStats();
    moveTarget();
    timerId = window.setInterval(() => {
      timeLeft -= 1;
      updateStats();
      if (timeLeft <= 0) finishGame();
    }, 1000);
  }

  function resetGame() {
    window.clearInterval(timerId);
    timerId = null;
    isRunning = false;
    score = 0;
    timeLeft = ROUND_SECONDS;
    target.hidden = true;
    message.hidden = false;
    message.innerHTML = '<span class="arena-icon">✦</span><strong>Готов проверить реакцию?</strong><span>Нажми «Начать игру», чтобы запустить таймер</span>';
    startButton.textContent = 'Начать игру';
    status.textContent = 'Игра сброшена. Можно начинать заново.';
    updateStats();
  }

  target.addEventListener('click', () => {
    if (!isRunning) return;
    score += 1;
    if (score > best) bestOutput.textContent = String(score);
    updateStats();
    moveTarget();
  });

  startButton.addEventListener('click', () => {
    if (!isRunning) startGame();
  });
  resetButton.addEventListener('click', resetGame);
  updateStats();
});
