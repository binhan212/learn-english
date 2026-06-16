// =============================================
// ui.js - UI rendering functions
// =============================================

// SVG icon shorthand
function S(name, cls = 'icon') {
  return `<svg viewBox="0 0 24 24" class="${cls}"><use href="#i-${name}"/></svg>`;
}

// ===== NAVIGATION =====
function setupNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('[id^="page-"]').forEach(p => p.classList.add('hidden'));
      const page = document.getElementById(`page-${btn.dataset.page}`);
      if (page) { page.classList.remove('hidden'); page.classList.add('animate-fade-up'); }
      pageChanged(btn.dataset.page);
    });
  });
}

function pageChanged(page) {
  switch(page) {
    case 'home': renderHome(); break;
    case 'vocabulary': renderVocabulary(); break;
    case 'grammar': renderGrammar(); break;
    case 'practice': renderPractice(); break;
    case 'categories': renderCategories(); break;
    case 'days': renderDays(); break;
  }
}

// ===== TOAST =====
function showToast(msg, duration = 2500) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('toast-hidden');
  setTimeout(() => toast.classList.add('toast-hidden'), duration);
}

// ===== MODAL =====
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// ===== ICON REFERENCE =====
// Usage: S('home'), S('pencil', 'icon icon-sm'), S('check', 'icon icon-lg')

// ===== HOME =====
function renderHome() {
  const vocab = AppData.vocabulary;
  const grammar = AppData.grammar;
  const learned = vocab.filter(w => w.learned === 'true' || w.learned === true).length;
  const streak = API.getStreak();

  document.getElementById('stat-vocab').textContent = vocab.length;
  document.getElementById('stat-grammar').textContent = grammar.length;
  document.getElementById('stat-learned').textContent = learned;
  document.getElementById('stat-streak').textContent = streak;
  document.getElementById('streak-days').textContent = streak;

  // Today's study day card
  renderTodayDayCard();

  // Today's words
  const todayWords = API.getTodayWords();
  const todayContainer = document.getElementById('today-words');
  if (todayWords.length === 0) {
    todayContainer.innerHTML = `<div class="chibi-card empty-state">
      <div class="empty-icon">${S('inbox', 'icon icon-2xl')}</div>
      <p class="empty-text">Chưa có từ mới hôm nay. Thêm từ để bắt đầu học nhé!</p></div>`;
  } else {
    todayContainer.innerHTML = todayWords.map(w => renderWordCard(w, false)).join('');
  }

  // Recent grammar
  const recent = [...grammar].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 6);
  const gContainer = document.getElementById('recent-grammar');
  if (recent.length === 0) {
    gContainer.innerHTML = `<div class="chibi-card empty-state md:col-span-2">
      <div class="empty-icon">${S('inbox', 'icon icon-2xl')}</div>
      <p class="empty-text">Chưa có ngữ pháp. Thêm cấu trúc mới!</p></div>`;
  } else {
    gContainer.innerHTML = recent.map(g => renderGrammarCard(g)).join('');
  }
}

// ===== VOCABULARY =====
function renderVocabulary() {
  const search = (document.getElementById('vocab-search')?.value || '').toLowerCase();
  const catF = document.getElementById('vocab-category-filter')?.value || 'all';
  const lesF = document.getElementById('vocab-lesson-filter')?.value || 'all';
  const dayF = document.getElementById('vocab-day-filter')?.value || 'all';

  populateSelect('vocab-category-filter', AppData.categories, 'name');
  populateSelect('vocab-lesson-filter', AppData.lessons, 'title');
  populateSelect('vocab-day-filter', AppData.days, 'title');

  let words = AppData.vocabulary;
  if (search) words = words.filter(w => w.word.toLowerCase().includes(search) || w.meaning.toLowerCase().includes(search));
  if (catF !== 'all') words = words.filter(w => w.category === catF);
  if (lesF !== 'all') words = words.filter(w => w.lesson === lesF);
  if (dayF !== 'all') words = words.filter(w => w.day_id === dayF);

  const container = document.getElementById('vocab-list');
  if (words.length === 0) {
    container.innerHTML = `<div class="chibi-card empty-state">
      <div class="empty-icon">${S('search', 'icon icon-2xl')}</div>
      <p class="empty-text">Không tìm thấy từ nào</p></div>`;
  } else {
    container.innerHTML = words.map(w => renderWordCard(w, true)).join('');
  }
}

function renderWordCard(w, showActions = false) {
  const cat = AppData.categories.find(c => c.id === w.category);
  const catName = cat ? cat.name : 'Chưa phân loại';
  const catColor = cat ? cat.color : 'slate';
  const isLearned = w.learned === 'true' || w.learned === true;

  const colorClasses = {
    pinky: 'bg-pink-50 text-pink-600', lavender: 'bg-purple-50 text-purple-600',
    mint: 'bg-emerald-50 text-emerald-600', skyblue: 'bg-sky-50 text-sky-600',
    peach: 'bg-orange-50 text-orange-500', sunny: 'bg-yellow-50 text-yellow-600',
    slate: 'bg-slate-100 text-slate-600', blue: 'bg-sky-50 text-sky-700',
    teal: 'bg-teal-50 text-teal-700', purple: 'bg-purple-50 text-purple-700',
    coral: 'bg-rose-50 text-rose-600', amber: 'bg-amber-50 text-amber-700',
  };
  const tagClass = colorClasses[catColor] || 'bg-slate-100 text-slate-600';

  return `
  <div class="word-card ${isLearned ? 'learned' : ''} animate-pop-in">
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 mb-1.5 flex-wrap">
        <h3 class="text-lg font-extrabold text-ink">${esc(w.word)}</h3>
        ${isLearned ? `<span class="badge bg-emerald-50 text-emerald-700 border border-emerald-200">${S('check', 'icon icon-sm')} Đã học</span>` : ''}
        <span class="badge ${tagClass}">${esc(catName)}</span>
      </div>
      <p class="text-sm text-ink/70 mb-1"><span class="font-bold text-ink/80">Nghĩa:</span> ${esc(w.meaning)}</p>
      ${w.example ? `<p class="text-xs text-mute italic flex items-center gap-1">${S('chat', 'icon icon-sm')} ${esc(w.example)}</p>` : ''}
    </div>
    ${showActions ? `
    <div class="word-actions">
      <button onclick="toggleLearned('${w.id}')" class="btn ${isLearned ? 'btn-success' : 'btn-ghost'} btn-icon" title="${isLearned ? 'Bỏ đánh dấu' : 'Đánh dấu đã học'}">${S('check', 'icon')}</button>
      <button onclick="editWord('${w.id}')" class="btn btn-ghost btn-icon" title="Sửa">${S('pencil', 'icon')}</button>
      <button onclick="deleteWord('${w.id}')" class="btn btn-danger btn-icon" title="Xóa">${S('trash', 'icon')}</button>
    </div>` : ''}
  </div>`;
}

// ===== GRAMMAR =====
function renderGrammar() {
  const search = (document.getElementById('grammar-search')?.value || '').toLowerCase();
  const lesF = document.getElementById('grammar-lesson-filter')?.value || 'all';
  populateSelect('grammar-lesson-filter', AppData.lessons, 'title');

  let items = AppData.grammar;
  if (search) items = items.filter(g => g.title.toLowerCase().includes(search) || g.explanation.toLowerCase().includes(search));
  if (lesF !== 'all') items = items.filter(g => g.lesson === lesF);

  const container = document.getElementById('grammar-list');
  if (items.length === 0) {
    container.innerHTML = `<div class="chibi-card empty-state">
      <div class="empty-icon">${S('inbox', 'icon icon-2xl')}</div>
      <p class="empty-text">Chưa có ngữ pháp nào</p></div>`;
  } else {
    container.innerHTML = items.map(g => renderGrammarCard(g, true)).join('');
  }
}

function renderGrammarCard(g, showActions = false) {
  return `
  <div class="grammar-card animate-pop-in">
    <div class="flex items-start justify-between mb-2">
      <h3 class="text-lg font-extrabold text-ink">${esc(g.title)}</h3>
      ${showActions ? `
      <div class="flex gap-1.5 flex-shrink-0">
        <button onclick="editGrammar('${g.id}')" class="btn btn-ghost btn-icon" title="Sửa">${S('pencil', 'icon')}</button>
        <button onclick="deleteGrammar('${g.id}')" class="btn btn-danger btn-icon" title="Xóa">${S('trash', 'icon')}</button>
      </div>` : ''}
    </div>
    ${g.structure ? `<span class="structure-badge">${esc(g.structure)}</span>` : ''}
    ${g.explanation ? `<p class="text-sm text-ink/70 mb-2 leading-relaxed">${esc(g.explanation)}</p>` : ''}
    ${g.example ? `<p class="text-xs text-mute italic flex items-center gap-1">${S('chat', 'icon icon-sm')} ${esc(g.example)}</p>` : ''}
  </div>`;
}

// ===== CATEGORIES =====
function renderCategories() {
  const cContainer = document.getElementById('categories-list');
  if (AppData.categories.length === 0) {
    cContainer.innerHTML = `<div class="col-span-3 chibi-card empty-state">
      <div class="empty-icon">${S('folder', 'icon icon-2xl')}</div>
      <p class="empty-text">Chưa có danh mục nào</p></div>`;
  } else {
    const bgMap = {
      pinky: 'background:linear-gradient(135deg,#FFE0EC,#FFF0F5);border-color:#FFB3C6',
      lavender: 'background:linear-gradient(135deg,#EDE4FF,#F5F0FF);border-color:#D5CAEF',
      mint: 'background:linear-gradient(135deg,#D4F1E8,#E8F8F3);border-color:#B0E0D0',
      skyblue: 'background:linear-gradient(135deg,#E0F0F5,#EEF7FA);border-color:#B8D8E8',
      peach: 'background:linear-gradient(135deg,#FFF1E6,#FFF8F2);border-color:#FFCCAA',
      sunny: 'background:linear-gradient(135deg,#FFF9E6,#FFFDF5);border-color:#F0DFAA',
      slate: 'background:linear-gradient(135deg,#EBF3F8,#F0F6FA);border-color:#C5DAE8',
      blue: 'background:linear-gradient(135deg,#EBF5FB,#F0F9FF);border-color:#BAE0F0',
      teal: 'background:linear-gradient(135deg,#ECF8F5,#F0FDF9);border-color:#B8DFD4',
      purple: 'background:linear-gradient(135deg,#F3F1FA,#F9F7FF);border-color:#D5CEF0',
      coral: 'background:linear-gradient(135deg,#FDF3F0,#FFFAF8);border-color:#F5D0C4',
      amber: 'background:linear-gradient(135deg,#FEF9EF,#FFFCF5);border-color:#F0DFBA',
    };
    cContainer.innerHTML = AppData.categories.map(c => {
      const count = AppData.vocabulary.filter(w => w.category === c.id).length;
      const style = bgMap[c.color] || bgMap.slate;
      return `
      <div class="category-card" style="${style}">
        <div class="mb-2">${S('folder', 'icon icon-xl')}</div>
        <h3 class="font-extrabold text-ink mb-0.5">${esc(c.name)}</h3>
        <p class="text-xs text-mute mb-2">${c.description ? esc(c.description) : ''}</p>
        <span class="badge bg-white/70 text-ink/60">${count} từ</span>
        <button onclick="deleteCategory('${c.id}')" class="btn btn-danger text-xs mt-2.5 w-full justify-center" ${count > 0 ? 'disabled style="opacity:0.4;pointer-events:none"' : ''}>${S('trash', 'icon icon-sm')} Xóa</button>
      </div>`;
    }).join('');
  }

  const lContainer = document.getElementById('lessons-list');
  if (AppData.lessons.length === 0) {
    lContainer.innerHTML = `<div class="col-span-2 chibi-card empty-state">
      <div class="empty-icon">${S('clipboard', 'icon icon-2xl')}</div>
      <p class="empty-text">Chưa có bài học nào</p></div>`;
  } else {
    lContainer.innerHTML = AppData.lessons.map(l => {
      const vc = AppData.vocabulary.filter(w => w.lesson === l.id).length;
      const gc = AppData.grammar.filter(g => g.lesson === l.id).length;
      return `
      <div class="chibi-card">
        <div class="flex items-start justify-between">
          <div class="min-w-0">
            <h3 class="font-extrabold text-ink flex items-center gap-1.5 mb-0.5">${S('clipboard', 'icon')} ${esc(l.title)}</h3>
            <p class="text-xs text-mute mb-2">${l.description ? esc(l.description) : ''}</p>
            <div class="flex gap-1.5">
              <span class="badge bg-slate-100 text-slate-600">${vc} từ</span>
              <span class="badge bg-purple-50 text-purple-600">${gc} ngữ pháp</span>
            </div>
          </div>
          <button onclick="deleteLesson('${l.id}')" class="btn btn-danger btn-icon flex-shrink-0" title="Xóa">${S('trash', 'icon')}</button>
        </div>
      </div>`;
    }).join('');
  }
}

// ===== PRACTICE PAGE (placeholder) =====
function renderPractice() {
  document.getElementById('practice-area').classList.add('hidden');
}

// ===== HELPERS =====
function esc(text) {
  if (!text) return '';
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

function populateSelect(selectId, items, labelKey) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const currentVal = sel.value;
  sel.innerHTML = '<option value="all">Tất cả</option>' +
    items.map(i => `<option value="${i.id}">${esc(i[labelKey] || i.name || i.title)}</option>`).join('');
  sel.value = currentVal || 'all';
}

// ===== WORD ACTIONS =====
function addNewWord() {
  document.getElementById('modal-word-title').textContent = 'Thêm từ mới';
  document.getElementById('word-id').value = '';
  document.getElementById('word-text').value = '';
  document.getElementById('word-meaning').value = '';
  document.getElementById('word-example').value = '';
  document.getElementById('word-learned').checked = false;
  populateSelect('word-category', AppData.categories, 'name');
  populateSelect('word-lesson', AppData.lessons, 'title');
  populateSelect('word-day', AppData.days, 'title');
  openModal('modal-word');
}

function editWord(id) {
  const w = AppData.vocabulary.find(v => v.id === id);
  if (!w) return;
  document.getElementById('modal-word-title').textContent = 'Sửa từ';
  document.getElementById('word-id').value = w.id;
  document.getElementById('word-text').value = w.word;
  document.getElementById('word-meaning').value = w.meaning;
  document.getElementById('word-example').value = w.example || '';
  document.getElementById('word-learned').checked = (w.learned === 'true' || w.learned === true);

  populateSelect('word-category', AppData.categories, 'name');
  document.getElementById('word-category').value = w.category || '';
  populateSelect('word-lesson', AppData.lessons, 'title');
  document.getElementById('word-lesson').value = w.lesson || '';
  populateSelect('word-day', AppData.days, 'title');
  document.getElementById('word-day').value = w.day_id || '';

  openModal('modal-word');
}

async function saveWord() {
  const id = document.getElementById('word-id').value;
  const word = document.getElementById('word-text').value.trim();
  const meaning = document.getElementById('word-meaning').value.trim();
  if (!word || !meaning) { showToast('Vui lòng nhập từ và nghĩa'); return; }

  const data = {
    word, meaning,
    example: document.getElementById('word-example').value.trim(),
    category: document.getElementById('word-category').value,
    lesson: document.getElementById('word-lesson').value,
    day_id: document.getElementById('word-day')?.value || '',
    learned: document.getElementById('word-learned').checked ? 'true' : 'false',
  };

  if (id) { await API.updateVocabulary(id, data); showToast('Đã cập nhật từ!'); }
  else { await API.addVocabulary(data); showToast('Đã thêm từ mới!'); }
  closeModal('modal-word');
  refreshAfterSave();
}

async function deleteWord(id) {
  console.log('deleteWord', id);
  if (!confirm('Xóa từ này?')) return;
  try { await API.deleteVocabulary(id); showToast('Đã xóa'); refreshAfterSave(); }
  catch(e) { console.error(e); showToast('Lỗi khi xóa!'); }
}

async function toggleLearned(id) {
  const w = AppData.vocabulary.find(v => v.id === id);
  if (!w) return;
  const v = (w.learned === 'true' || w.learned === true) ? 'false' : 'true';
  await API.updateVocabulary(id, { learned: v });
  API.markActive();
  showToast(v === 'true' ? 'Đã đánh dấu đã học!' : 'Đã bỏ đánh dấu');
  refreshAfterSave();
}

// ===== GRAMMAR ACTIONS =====
function addNewGrammar() {
  document.getElementById('modal-grammar-title').textContent = 'Thêm ngữ pháp';
  document.getElementById('grammar-id').value = '';
  document.getElementById('grammar-title').value = '';
  document.getElementById('grammar-structure').value = '';
  document.getElementById('grammar-explanation').value = '';
  document.getElementById('grammar-example').value = '';
  populateSelect('grammar-lesson', AppData.lessons, 'title');
  populateSelect('grammar-day', AppData.days, 'title');
  openModal('modal-grammar');
}

function editGrammar(id) {
  const g = AppData.grammar.find(x => x.id === id);
  if (!g) return;
  document.getElementById('modal-grammar-title').textContent = 'Sửa ngữ pháp';
  document.getElementById('grammar-id').value = g.id;
  document.getElementById('grammar-title').value = g.title;
  document.getElementById('grammar-structure').value = g.structure || '';
  document.getElementById('grammar-explanation').value = g.explanation || '';
  document.getElementById('grammar-example').value = g.example || '';
  populateSelect('grammar-lesson', AppData.lessons, 'title');
  document.getElementById('grammar-lesson').value = g.lesson || '';
  populateSelect('grammar-day', AppData.days, 'title');
  document.getElementById('grammar-day').value = g.day_id || '';
  openModal('modal-grammar');
}

async function saveGrammar() {
  const id = document.getElementById('grammar-id').value;
  const title = document.getElementById('grammar-title').value.trim();
  if (!title) { showToast('Vui lòng nhập tên cấu trúc'); return; }

  const data = {
    title,
    structure: document.getElementById('grammar-structure').value.trim(),
    explanation: document.getElementById('grammar-explanation').value.trim(),
    example: document.getElementById('grammar-example').value.trim(),
    lesson: document.getElementById('grammar-lesson').value,
    day_id: document.getElementById('grammar-day')?.value || '',
  };

  if (id) { await API.updateGrammar(id, data); showToast('Đã cập nhật!'); }
  else { await API.addGrammar(data); showToast('Đã thêm ngữ pháp!'); }
  API.markActive();
  closeModal('modal-grammar');
  refreshAfterSave();
}

async function deleteGrammar(id) {
  console.log('deleteGrammar', id);
  if (!confirm('Xóa ngữ pháp này?')) return;
  try { await API.deleteGrammar(id); showToast('Đã xóa'); refreshAfterSave(); }
  catch(e) { console.error(e); showToast('Lỗi khi xóa!'); }
}

// ===== CATEGORY ACTIONS =====
function addNewCategory() {
  document.getElementById('category-name').value = '';
  document.getElementById('category-desc').value = '';
  document.getElementById('category-color').value = 'pinky';
  document.querySelectorAll('.color-dot').forEach(b => {
    b.classList.toggle('selected', b.dataset.color === 'pinky');
  });
  openModal('modal-category');
}

async function saveCategory() {
  const name = document.getElementById('category-name').value.trim();
  if (!name) { showToast('Vui lòng nhập tên danh mục'); return; }
  await API.addCategory({ name, description: document.getElementById('category-desc').value.trim(), color: document.getElementById('category-color').value });
  showToast('Đã thêm danh mục!');
  closeModal('modal-category');
  pageChanged('categories');
}

async function deleteCategory(id) {
  console.log('deleteCategory', id);
  if (!confirm('Xóa danh mục này?')) return;
  try { await API.deleteCategory(id); showToast('Đã xóa'); pageChanged('categories'); }
  catch(e) { console.error(e); showToast('Lỗi khi xóa!'); }
}

// ===== LESSON ACTIONS =====
function addNewLesson() {
  document.getElementById('lesson-title').value = '';
  document.getElementById('lesson-desc').value = '';
  openModal('modal-lesson');
}

async function saveLesson() {
  const title = document.getElementById('lesson-title').value.trim();
  if (!title) { showToast('Vui lòng nhập tên bài học'); return; }
  await API.addLesson({ title, description: document.getElementById('lesson-desc').value.trim() });
  showToast('Đã thêm bài học!');
  closeModal('modal-lesson');
  pageChanged('categories');
}

async function deleteLesson(id) {
  console.log('deleteLesson', id);
  if (!confirm('Xóa bài học này?')) return;
  try { await API.deleteLesson(id); showToast('Đã xóa'); pageChanged('categories'); }
  catch(e) { console.error(e); showToast('Lỗi khi xóa!'); }
}

// ===== DAYS =====
let _currentDayId = null;

function renderDays() {
  // Hide day detail on reload
  document.getElementById('day-detail')?.classList.add('hidden');
  document.getElementById('days-list')?.classList.remove('hidden');
  _currentDayId = null;

  const container = document.getElementById('days-list');
  if (AppData.days.length === 0) {
    container.innerHTML = `<div class="col-span-2 chibi-card empty-state">
      <div class="empty-icon">${S('calendar', 'icon icon-2xl')}</div>
      <p class="empty-text">Chưa có ngày học nào. Tạo ngày học đầu tiên!</p></div>`;
    return;
  }

  container.innerHTML = AppData.days.sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(d => {
    const vc = AppData.vocabulary.filter(w => w.day_id === d.id).length;
    const gc = AppData.grammar.filter(g => g.day_id === d.id).length;
    const total = vc + gc;
    const learned = AppData.vocabulary.filter(w => w.day_id === d.id && (w.learned === 'true' || w.learned === true)).length;
    const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
    return `
    <div class="chibi-card cursor-pointer" onclick="openDayDetail('${d.id}')">
      <div class="flex items-start justify-between mb-2">
        <div>
          <h3 class="font-extrabold text-ink flex items-center gap-1.5">${S('calendar', 'icon')} ${esc(d.title)}</h3>
          <p class="text-xs text-mute">${d.date || ''} ${d.description ? '· ' + esc(d.description) : ''}</p>
        </div>
        <button onclick="event.stopPropagation();deleteDay('${d.id}')" class="btn btn-danger btn-icon flex-shrink-0" title="Xóa">${S('trash', 'icon')}</button>
      </div>
      <div class="flex items-center gap-2 mt-2">
        <div class="flex-1">
          <div class="flex justify-between text-xs font-bold mb-1">
            <span class="text-mute">${learned}/${total} đã học</span>
            <span class="text-ink">${pct}%</span>
          </div>
          <div class="progress-bar"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        </div>
      </div>
      <div class="flex gap-1.5 mt-2">
        <span class="badge bg-pink-50 text-pink-600">${vc} từ</span>
        <span class="badge bg-purple-50 text-purple-600">${gc} ngữ pháp</span>
      </div>
    </div>`;
  }).join('');
}

function openDayDetail(dayId) {
  _currentDayId = dayId;
  const day = AppData.days.find(d => d.id === dayId);
  if (!day) return;

  document.getElementById('days-list').classList.add('hidden');
  document.getElementById('day-detail').classList.remove('hidden');
  document.getElementById('day-detail-title').textContent = day.title;
  document.getElementById('day-detail-desc').textContent = (day.date || '') + (day.description ? ' — ' + day.description : '');

  const vocab = AppData.vocabulary.filter(w => w.day_id === dayId);
  const vContainer = document.getElementById('day-vocab-list');
  const vEmpty = document.getElementById('day-vocab-empty');
  if (vocab.length === 0) {
    vContainer.innerHTML = '';
    vEmpty.style.display = 'block';
  } else {
    vEmpty.style.display = 'none';
    vContainer.innerHTML = vocab.map(w => renderWordCard(w, true)).join('');
  }

  const grammar = AppData.grammar.filter(g => g.day_id === dayId);
  const gContainer = document.getElementById('day-grammar-list');
  const gEmpty = document.getElementById('day-grammar-empty');
  if (grammar.length === 0) {
    gContainer.innerHTML = '';
    gEmpty.style.display = 'block';
  } else {
    gEmpty.style.display = 'none';
    gContainer.innerHTML = grammar.map(g => renderGrammarCard(g, true)).join('');
  }
}

// Smart refresh: if in day detail, refresh that detail. Otherwise full page refresh.
function refreshAfterSave() {
  const page = getCurrentPage();
  if (page === 'days' && _currentDayId) {
    // Refresh day detail in-place
    openDayDetail(_currentDayId);
  } else if (page === 'home') {
    renderHome();
  } else {
    pageChanged(page);
  }
}
function addWordToCurrentDay() {
  if (!_currentDayId) return;
  addNewWord();
  document.getElementById('word-day').value = _currentDayId;
}

function addGrammarToCurrentDay() {
  if (!_currentDayId) return;
  addNewGrammar();
  document.getElementById('grammar-day').value = _currentDayId;
}

// Add to today's day from home
let _todayDayId = null;
function addWordToTodayDay() {
  if (!_todayDayId) return;
  addNewWord();
  document.getElementById('word-day').value = _todayDayId;
}

function addGrammarToTodayDay() {
  if (!_todayDayId) return;
  addNewGrammar();
  document.getElementById('grammar-day').value = _todayDayId;
}

function closeDayDetail() {
  document.getElementById('day-detail').classList.add('hidden');
  document.getElementById('days-list').classList.remove('hidden');
  _currentDayId = null;
  // Refresh the day card data
  renderDays();
}

function addNewDay() {
  document.getElementById('modal-day-title').textContent = 'Tạo ngày học';
  document.getElementById('day-id').value = '';
  document.getElementById('day-title').value = 'Ngày ' + (AppData.days.length + 1);
  document.getElementById('day-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('day-desc-input').value = '';
  openModal('modal-day');
}

async function saveDay() {
  const title = document.getElementById('day-title').value.trim();
  const date = document.getElementById('day-date').value;
  if (!title) { showToast('Vui lòng nhập tên ngày học'); return; }
  if (!date) { showToast('Vui lòng chọn ngày'); return; }

  const id = document.getElementById('day-id').value;
  const data = {
    title,
    date,
    description: document.getElementById('day-desc-input').value.trim(),
  };

  if (id) {
    await API.updateDay(id, data);
    showToast('Đã cập nhật ngày học!');
  } else {
    await API.addDay(data);
    showToast('Đã tạo ngày học!');
  }
  closeModal('modal-day');
  renderDays();
}

async function deleteDay(id) {
  console.log('deleteDay', id);
  if (!confirm('Xóa ngày học này? (Từ vựng/ngữ pháp vẫn giữ nguyên)')) return;
  try { await API.deleteDay(id); showToast('Đã xóa'); renderDays(); }
  catch(e) { console.error(e); showToast('Lỗi khi xóa!'); }
}

// Show today's study day card on home dashboard
function renderTodayDayCard() {
  const today = new Date().toISOString().split('T')[0];
  const todayDay = AppData.days.find(d => d.date === today);
  const card = document.getElementById('today-day-card');

  if (!todayDay) {
    if (card) card.classList.add('hidden');
    _todayDayId = null;
    return;
  }

  _todayDayId = todayDay.id;
  if (card) card.classList.remove('hidden');

  document.getElementById('today-day-title').textContent = todayDay.title;
  document.getElementById('today-day-desc').textContent = todayDay.description || '';

  const vocab = AppData.vocabulary.filter(w => w.day_id === todayDay.id);
  const grammar = AppData.grammar.filter(g => g.day_id === todayDay.id);
  const total = vocab.length + grammar.length;
  const learned = vocab.filter(w => w.learned === 'true' || w.learned === true).length;
  const pct = total > 0 ? Math.round((learned / total) * 100) : 0;

  document.getElementById('today-day-progress-text').textContent = `${learned}/${total} đã học`;
  document.getElementById('today-day-pct').textContent = pct + '%';
  document.getElementById('today-day-bar').style.width = pct + '%';

  const itemsContainer = document.getElementById('today-day-items');
  const emptyMsg = document.getElementById('today-day-empty');

  if (total === 0) {
    itemsContainer.innerHTML = '';
    emptyMsg.style.display = 'block';
  } else {
    emptyMsg.style.display = 'none';
    // Show compact list: vocab first, then grammar
    const vocabHTML = vocab.map(w => renderWordCard(w, false)).join('');
    const grammarHTML = grammar.map(g => renderGrammarCardMini(g)).join('');
    itemsContainer.innerHTML = vocabHTML + grammarHTML;
  }
}

function renderGrammarCardMini(g) {
  return `
  <div class="grammar-card" style="padding:0.75rem 1rem;border-radius:1rem">
    <div class="flex items-center justify-between">
      <h4 class="font-extrabold text-ink text-sm">${esc(g.title)}</h4>
      ${g.structure ? `<span class="structure-badge" style="font-size:0.72rem;padding:0.15rem 0.5rem;margin:0">${esc(g.structure)}</span>` : ''}
    </div>
  </div>`;
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  document.getElementById('vocab-search')?.addEventListener('input', debounce(renderVocabulary, 200));
  document.getElementById('vocab-category-filter')?.addEventListener('change', renderVocabulary);
  document.getElementById('vocab-lesson-filter')?.addEventListener('change', renderVocabulary);
  document.getElementById('vocab-day-filter')?.addEventListener('change', renderVocabulary);
  document.getElementById('grammar-search')?.addEventListener('input', debounce(renderGrammar, 200));
  document.getElementById('grammar-lesson-filter')?.addEventListener('change', renderGrammar);

  // Color picker
  document.querySelectorAll('.color-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-dot').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      document.getElementById('category-color').value = btn.dataset.color;
    });
  });

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(overlay.id); });
  });

  // Escape to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(m => closeModal(m.id));
  });
}

function getCurrentPage() {
  const a = document.querySelector('.nav-btn.active');
  return a ? a.dataset.page : 'home';
}
