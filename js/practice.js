// =============================================
// practice.js - Flashcard, Quiz, Writing modes
// =============================================

let PracticeState = {
  mode: null,
  words: [],
  currentIndex: 0,
  score: 0,
  total: 0,
  flipped: false,
};

// ===== FLASHCARD =====
function startFlashcard() {
  const unlearned = AppData.vocabulary.filter(w => w.learned !== 'true' && w.learned !== true);
  const allWords = unlearned.length > 0 ? unlearned : AppData.vocabulary;
  if (allWords.length === 0) { showToast('Chưa có từ nào để luyện tập'); return; }
  PracticeState = { mode: 'flashcard', words: shuffle([...allWords]), currentIndex: 0, score: 0, total: allWords.length, flipped: false };
  document.getElementById('practice-area').classList.remove('hidden');
  renderFlashcard();
}

function renderFlashcard() {
  const w = PracticeState.words[PracticeState.currentIndex];
  if (!w) { endPractice(); return; }
  const container = document.getElementById('practice-content');
  container.innerHTML = `
    <div class="flashcard" onclick="flipFlashcard()">
      <div class="hint-text">Chạm để lật thẻ</div>
      <div class="front">
        <h3 style="font-size:2.5rem;font-weight:800;color:#FF85A2;font-family:'Nunito','Baloo 2',sans-serif;margin-bottom:0.5rem">${esc(w.word)}</h3>
        ${w.example ? `<p style="color:var(--mute);font-size:0.85rem;font-style:italic;margin-top:0.5rem;display:flex;align-items:center;justify-content:center;gap:0.25rem">${S('chat','icon icon-sm')} ${esc(w.example)}</p>` : ''}
      </div>
      <div class="back hidden">
        <p style="font-size:0.75rem;color:var(--mute);font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.5rem">Nghĩa</p>
        <h3 style="font-size:2rem;font-weight:800;color:var(--ink);font-family:'Nunito','Baloo 2',sans-serif">${esc(w.meaning)}</h3>
      </div>
    </div>
    <div class="flex gap-3 justify-center mt-4">
      <button onclick="flashcardResult(false)" class="btn btn-danger flex items-center gap-1.5">${S('frown','icon icon-sm')} Chưa thuộc</button>
      <button onclick="flashcardResult(true)" class="btn btn-success flex items-center gap-1.5">${S('smile','icon icon-sm')} Đã thuộc!</button>
    </div>
    <div class="text-center mt-3 text-sm text-mute font-bold">${PracticeState.currentIndex + 1} / ${PracticeState.total}</div>
  `;
  PracticeState.flipped = false;
}

function flipFlashcard() {
  PracticeState.flipped = !PracticeState.flipped;
  const card = document.querySelector('.flashcard');
  if (!card) return;
  card.querySelector('.front').classList.toggle('hidden');
  card.querySelector('.back').classList.toggle('hidden');
}

function flashcardResult(known) {
  if (known) { PracticeState.score++; API.updateVocabulary(PracticeState.words[PracticeState.currentIndex].id, { learned: 'true' }); }
  PracticeState.currentIndex++;
  renderFlashcard();
}

// ===== QUIZ =====
function startQuiz() {
  const allWords = AppData.vocabulary;
  if (allWords.length < 4) { showToast('Cần ít nhất 4 từ để làm trắc nghiệm'); return; }
  PracticeState = { mode: 'quiz', words: shuffle([...allWords]), currentIndex: 0, score: 0, total: Math.min(allWords.length, 15), flipped: false };
  document.getElementById('practice-area').classList.remove('hidden');
  renderQuizQuestion();
}

function renderQuizQuestion() {
  if (PracticeState.currentIndex >= PracticeState.total || PracticeState.currentIndex >= PracticeState.words.length) { endPractice(); return; }
  const correct = PracticeState.words[PracticeState.currentIndex];
  const others = AppData.vocabulary.filter(w => w.id !== correct.id);
  const wrongOptions = shuffle(others).slice(0, 3);
  const options = shuffle([correct, ...wrongOptions]);

  document.getElementById('practice-content').innerHTML = `
    <div class="text-center mb-6">
      <p class="text-mute text-sm mb-2 font-bold">Từ này có nghĩa là gì?</p>
      <h3 style="font-size:2.2rem;font-weight:800;color:#FF85A2;font-family:'Nunito','Baloo 2',sans-serif">${esc(correct.word)}</h3>
    </div>
    <div class="grid gap-3 max-w-md mx-auto" id="quiz-options">
      ${options.map((o, i) => `<button class="quiz-option" onclick="answerQuiz('${o.id}', this)" data-correct="${o.id === correct.id}">
        <span style="display:inline-block;width:1.5rem;height:1.5rem;border-radius:50%;border:2px solid var(--border);text-align:center;line-height:1.3rem;font-size:0.75rem;font-weight:800;margin-right:0.5rem;color:var(--mute)">${String.fromCharCode(65 + i)}</span>${esc(o.meaning)}
      </button>`).join('')}
    </div>
    <div class="text-center mt-4 text-sm text-mute font-bold">${PracticeState.currentIndex + 1} / ${PracticeState.total} &middot; Điểm: ${PracticeState.score}</div>
  `;
}

function answerQuiz(selectedId, btn) {
  const isCorrect = btn.dataset.correct === 'true';
  const allBtns = document.querySelectorAll('#quiz-options .quiz-option');
  allBtns.forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === 'true') b.classList.add('correct');
    else if (b === btn && !isCorrect) b.classList.add('wrong');
  });
  if (isCorrect) { PracticeState.score++; API.updateVocabulary(PracticeState.words[PracticeState.currentIndex].id, { learned: 'true' }); }
  setTimeout(() => { PracticeState.currentIndex++; renderQuizQuestion(); }, 1500);
}

// ===== WRITING =====
function startWriting() {
  const allWords = AppData.vocabulary;
  if (allWords.length === 0) { showToast('Chưa có từ nào để luyện tập'); return; }
  PracticeState = { mode: 'writing', words: shuffle([...allWords]), currentIndex: 0, score: 0, total: Math.min(allWords.length, 10), flipped: false };
  document.getElementById('practice-area').classList.remove('hidden');
  renderWritingQuestion();
}

function renderWritingQuestion() {
  if (PracticeState.currentIndex >= PracticeState.total || PracticeState.currentIndex >= PracticeState.words.length) { endPractice(); return; }
  const w = PracticeState.words[PracticeState.currentIndex];
  document.getElementById('practice-content').innerHTML = `
    <div class="text-center mb-6">
      <p class="text-mute text-sm mb-2 font-bold">Viết từ tiếng Anh cho nghĩa sau:</p>
      <h3 style="font-size:1.8rem;font-weight:800;color:var(--ink);font-family:'Nunito','Baloo 2',sans-serif">${esc(w.meaning)}</h3>
      ${w.example ? `<p class="text-mute text-sm mt-2 italic flex items-center justify-center gap-1">${S('chat','icon icon-sm')} ${esc(w.example)}</p>` : ''}
    </div>
    <div class="max-w-md mx-auto">
      <input type="text" id="writing-input" class="chibi-input text-center text-lg font-bold" placeholder="Nhập từ tiếng Anh..." autocomplete="off" autofocus>
      <button onclick="checkWriting()" class="btn btn-primary w-full mt-4 justify-center text-base">${S('check','icon icon-sm')} Kiểm tra</button>
      <div id="writing-feedback" class="text-center mt-3 font-bold"></div>
    </div>
    <div class="text-center mt-4 text-sm text-mute font-bold">${PracticeState.currentIndex + 1} / ${PracticeState.total} &middot; Điểm: ${PracticeState.score}</div>
  `;
  setTimeout(() => document.getElementById('writing-input')?.focus(), 100);
  document.getElementById('writing-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkWriting(); });
}

function checkWriting() {
  const input = document.getElementById('writing-input');
  if (!input) return;
  const answer = input.value.trim().toLowerCase();
  const correct = PracticeState.words[PracticeState.currentIndex];
  const fb = document.getElementById('writing-feedback');

  if (answer === correct.word.toLowerCase()) {
    PracticeState.score++;
    fb.innerHTML = `<span class="text-emerald-600 text-lg">${S('smile','icon icon-lg')} Chính xác! <b>${esc(correct.word)}</b></span>`;
    API.updateVocabulary(correct.id, { learned: 'true' });
  } else {
    fb.innerHTML = `<span class="text-red-500">${S('frown','icon icon-lg')} Chưa đúng. Đáp án: <b>${esc(correct.word)}</b></span>`;
  }
  setTimeout(() => { PracticeState.currentIndex++; renderWritingQuestion(); }, 2000);
}

// ===== COMMON =====
function stopPractice() {
  document.getElementById('practice-area').classList.add('hidden');
  PracticeState = { mode: null, words: [], currentIndex: 0, score: 0, total: 0, flipped: false };
}

function endPractice() {
  const { score, total } = PracticeState;
  const pct = score / total;
  const msg = pct >= 0.8 ? 'Tuyệt vời! Bạn học giỏi quá!' : pct >= 0.5 ? 'Khá tốt! Cố gắng thêm nhé!' : 'Cố gắng lên, luyện tập nhiều sẽ giỏi thôi!';
  const icon = pct >= 0.8 ? S('trophy', 'icon icon-2xl') : pct >= 0.5 ? S('thumb', 'icon icon-2xl') : S('heart', 'icon icon-2xl');

  document.getElementById('practice-content').innerHTML = `
    <div class="text-center py-8">
      <div style="color:var(--primary);margin-bottom:0.75rem;display:flex;justify-content:center">${icon}</div>
      <h3 class="text-xl font-extrabold text-ink mb-1">Kết quả luyện tập</h3>
      <p style="font-size:2.5rem;font-weight:800;color:#FF85A2;font-family:'Nunito','Baloo 2',sans-serif;line-height:1">${score} / ${total}</p>
      <p class="text-mute text-sm mt-2 mb-5">${msg}</p>
      <div class="flex gap-3 justify-center">
        <button onclick="startFlashcard()" class="btn btn-secondary">${S('refresh','icon icon-sm')} Làm lại</button>
        <button onclick="stopPractice()" class="btn btn-primary">${S('home','icon icon-sm')} Quay về</button>
      </div>
    </div>
  `;
  API.markActive();
  document.getElementById('stat-vocab').textContent = AppData.vocabulary.length;
  document.getElementById('stat-learned').textContent = AppData.vocabulary.filter(w => w.learned === 'true' || w.learned === true).length;
  document.getElementById('stat-streak').textContent = API.getStreak();
  document.getElementById('streak-days').textContent = API.getStreak();
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
