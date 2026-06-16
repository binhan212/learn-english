// =============================================
// app.js - Main entry point
// =============================================

let AppData = {
  vocabulary: [],
  grammar: [],
  categories: [],
  lessons: [],
  days: [],
};

async function initApp() {
  console.log('English Chibi - Starting...');

  // Load data
  AppData = await API.init();

  // Setup
  setupNavigation();
  setupEventListeners();
  updateDataSourceBadge();

  API.markActive();

  // Show home
  document.getElementById('loading')?.classList.add('hidden');
  document.getElementById('page-home')?.classList.remove('hidden');
  renderHome();

  const streak = API.getStreak();
  document.getElementById('streak-days').textContent = streak;

  console.log('Ready. Source:', API.getDataSource(),
    '| Vocab:', AppData.vocabulary.length,
    '| Grammar:', AppData.grammar.length,
    '| Categories:', AppData.categories.length,
    '| Lessons:', AppData.lessons.length,
    '| Days:', AppData.days.length);
}

function updateDataSourceBadge() {
  const source = API.getDataSource();
  const badge = document.getElementById('datasource-badge');
  const text = document.getElementById('datasource-text');
  const banner = document.getElementById('warning-banner');
  if (!badge || !text) return;

  const iconEl = badge.querySelector('svg use');
  if (source === 'sheet') {
    badge.className = 'badge bg-emerald-50 text-emerald-700 border border-emerald-200';
    text.textContent = 'Sheet';
    if (iconEl) iconEl.setAttribute('href', '#i-cloud');
    if (banner) banner.classList.add('hidden');
  } else if (source === 'local') {
    badge.className = 'badge bg-amber-50 text-amber-700 border border-amber-200';
    text.textContent = 'Máy';
    if (iconEl) iconEl.setAttribute('href', '#i-desktop');
    if (banner) {
      banner.classList.remove('hidden');
      document.getElementById('warning-banner-text').textContent =
        'Không kết nối được Google Sheets. Dữ liệu lưu trên máy. Mở Console (F12) xem chi tiết.';
    }
  } else {
    badge.className = 'badge bg-red-50 text-red-500 border border-red-200';
    text.textContent = 'Lỗi';
    if (iconEl) iconEl.setAttribute('href', '#i-warning');
    if (banner) {
      banner.classList.remove('hidden');
      document.getElementById('warning-banner-text').textContent =
        'Lỗi kết nối. Dữ liệu lưu trên máy. Mở Console (F12) xem chi tiết.';
    }
  }
}

document.addEventListener('DOMContentLoaded', initApp);
