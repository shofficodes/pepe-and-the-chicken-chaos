/** Chapter bonus in the dialog: start after the pop-up, speed and step of the count (ms, ms, coins). */
const BONUS_COUNT_DELAY = 600;
const BONUS_COUNT_INTERVAL = 30;
const BONUS_COUNT_STEP = 2;


/** Shows the game over screen. Pepe calls this in every animation step, but the sound only starts the first time. */
function gameOver() {
  if (isScreenVisible('gameOverScreen')) return;
  soundManager.playAfter('gameOver', 'dead');
  document.getElementById('gameOverScreen').classList.remove('d-none');
}


/**
 * Shows the you win screen. When a chapter is completed for the first time, the chapter dialog comes first.
 * @param {boolean} [isFirstWin] - True if the level is completed for the first time.
 */
function youWin(isFirstWin = false) {
  const chapterIndex = getCompletedChapterIndex(currentLevelNumber);
  soundManager.stop('music');
  soundManager.stop('snore');
  soundManager.playAfter('win', 'endbossDead');
  if (isFirstWin && chapterIndex !== null) {
    showChapterDialog(chapterIndex);
  } else {
    showYouWinScreen();
  }
}


/** Shows the you win screen. */
function showYouWinScreen() {
  document.getElementById('youWinScreen').classList.remove('d-none');
}


/**
 * Shows the dialog of the completed chapter.
 * @param {number} chapterIndex - The chapter from 0.
 */
function showChapterDialog(chapterIndex) {
  const chapter = CHAPTERS[chapterIndex];
  document.getElementById('chapterDialogText').textContent =
    `${t('chapter')} ${chapterIndex + 1}: ${t(chapter.titleKey)} ${t('chapterCompleted')}`;
  document.getElementById('chapterDialog').classList.remove('d-none');
  showChapterBonus(chapterIndex);
}


/**
 * Credits the chapter bonus once and counts it up from 0 in the dialog as soon as it has popped up.
 * @param {number} chapterIndex - The chapter from 0.
 */
function showChapterBonus(chapterIndex) {
  const chapterId = `chapter${chapterIndex + 1}`;
  const bonus = document.getElementById('chapterBonus');
  const count = document.getElementById('chapterBonusCount');
  bonus.classList.add('d-none');
  if (hasChapterBonus(chapterId)) return;
  saveChapterBonus(chapterId, CHAPTER_BONUS_COINS);
  bonus.classList.remove('d-none');
  count.textContent = '+0';
  setTimeout(() => countUpBonus(count, CHAPTER_BONUS_COINS), BONUS_COUNT_DELAY);
}


/**
 * Counts up a value step by step.
 * @param {HTMLElement} element - The element that shows the value.
 * @param {number} target - The final value.
 */
function countUpBonus(element, target) {
  let current = 0;
  element.textContent = '+0';
  const intervalId = setInterval(function () {
    current = Math.min(current + BONUS_COUNT_STEP, target);
    element.textContent = `+${current}`;
    if (current === target) clearInterval(intervalId);
  }, BONUS_COUNT_INTERVAL);
}


/** Closes the chapter dialog and shows the you win screen. */
function closeChapterDialog() {
  document.getElementById('chapterDialog').classList.add('d-none');
  showYouWinScreen();
}
