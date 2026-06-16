// =============================================
// api.js - Giao tiếp với Google Sheets
// =============================================

const API = {
  _dataSource: 'local', // 'sheet' | 'local' | 'error'

  // Khởi tạo dữ liệu
  async init() {
    console.log('🔧 API.init() - USE_LOCAL:', CONFIG.USE_LOCAL, '| URL:', CONFIG.APPS_SCRIPT_URL ? 'có' : 'trống');

    // Luôn đọc localStorage trước (để có dữ liệu cached)
    const cached = this._loadLocal();

    // Nếu không có URL Apps Script -> dùng local
    if (!CONFIG.APPS_SCRIPT_URL || CONFIG.USE_LOCAL) {
      this._dataSource = 'local';
      console.log('📦 Dùng dữ liệu cục bộ (localStorage)');
      return cached || DEFAULT_DATA;
    }

    // Thử fetch từ Apps Script Web App
    console.log('🌐 Đang gọi Apps Script...');
    let sheetData = await this._fetchFromAppsScript();

    if (sheetData) {
      this._dataSource = 'sheet';
      console.log('✅ Lấy dữ liệu từ Google Sheets thành công!', {
        vocab: sheetData.vocabulary?.length,
        grammar: sheetData.grammar?.length,
        categories: sheetData.categories?.length,
        lessons: sheetData.lessons?.length,
      });
      // Lưu cache local
      this._saveLocal(sheetData);
      return sheetData;
    }

    // Thử fetch từ published CSV nếu Apps Script lỗi
    console.log('⚠️ Apps Script lỗi, thử published CSV...');
    sheetData = await this._fetchFromPublishedSheet();

    if (sheetData) {
      this._dataSource = 'sheet';
      console.log('✅ Lấy dữ liệu từ published CSV thành công!');
      this._saveLocal(sheetData);
      return sheetData;
    }

    // Fallback về dữ liệu cached trong localStorage
    this._dataSource = 'local';
    if (cached) {
      console.log('📦 Dùng dữ liệu cached từ localStorage (lần sync sheet cuối)');
      return cached;
    }

    // Lần đầu, không có gì -> dùng dữ liệu mẫu
    console.log('🆕 Lần đầu, dùng dữ liệu mẫu');
    this._saveLocal(DEFAULT_DATA);
    return DEFAULT_DATA;
  },

  // ----- Nội bộ: localStorage -----
  _loadLocal() {
    try {
      const raw = localStorage.getItem('english_chibi_data');
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (data.vocabulary && data.grammar && data.categories) return data;
    } catch(e) { /* ignore */ }
    return null;
  },

  _saveLocal(data) {
    try {
      localStorage.setItem('english_chibi_data', JSON.stringify(data));
    } catch(e) {
      console.warn('Không thể lưu localStorage:', e);
    }
  },

  // ----- Fetch từ Apps Script Web App -----
  async _fetchFromAppsScript() {
    try {
      const url = `${CONFIG.APPS_SCRIPT_URL}?action=getAll`;
      console.log('   GET', url);

      const resp = await fetch(url, {
        method: 'GET',
        // credentials: 'include' giúp gửi cookie Google nếu user đã login
        credentials: 'include',
      });

      console.log('   Response status:', resp.status);

      if (!resp.ok) {
        console.warn('   HTTP error:', resp.status);
        return null;
      }

      // Kiểm tra xem response có phải HTML (redirect login) không
      const contentType = resp.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        console.warn('   Server trả về HTML (có thể chưa deploy "Anyone")');
        return null;
      }

      const data = await resp.json();

      // Kiểm tra lỗi từ Apps Script
      if (data.error) {
        console.warn('   Apps Script lỗi:', data.error);
        return null;
      }

      // Chuẩn hóa dữ liệu
      return {
        vocabulary: this._normalize(data.vocabulary || []),
        grammar: this._normalize(data.grammar || []),
        categories: this._normalize(data.categories || []),
        lessons: this._normalize(data.lessons || []),
        days: this._normalize(data.days || []),
      };
    } catch(e) {
      console.warn('   Fetch thất bại:', e.message);
      return null;
    }
  },

  // ----- Fetch từ Google Sheets published CSV/JSON -----
  async _fetchFromPublishedSheet() {
    const sheets = ['vocabulary', 'grammar', 'categories', 'lessons', 'days'];
    const result = { vocabulary: [], grammar: [], categories: [], lessons: [], days: [] };

    for (const sheet of sheets) {
      try {
        // Dùng Google Visualization API (trả về JSONP, cần parse)
        const url = `https://docs.google.com/spreadsheets/d/${CONFIG.SHEET_ID}/gviz/tq?tqx=out:json&sheet=${sheet}`;
        console.log(`   GET ${sheet}:`, url);

        const resp = await fetch(url);
        const text = await resp.text();

        // Response có dạng: /*O_o*/\ngoogle.visualization.Query.setResponse({...});
        const jsonMatch = text.match(/setResponse\((.+)\)/);
        if (!jsonMatch) {
          console.warn(`   Sheet "${sheet}" không parse được (chưa publish?)`);
          continue;
        }

        const parsed = JSON.parse(jsonMatch[1]);

        if (parsed.status !== 'ok') {
          console.warn(`   Sheet "${sheet}" status:`, parsed.status);
          continue;
        }

        const table = parsed.table;
        if (!table || !table.rows || table.rows.length === 0) {
          console.log(`   Sheet "${sheet}": 0 dòng dữ liệu`);
          continue;
        }

        // Parse rows thành objects
        const headers = table.cols.map(c => (c.label || '').toLowerCase().trim());
        const rows = table.rows.map((row, idx) => {
          const obj = { _row: idx + 2 };
          row.c.forEach((cell, i) => {
            const val = cell ? (cell.v != null ? String(cell.v) : '') : '';
            obj[headers[i] || `col${i}`] = val;
          });
          if (!obj.id) obj.id = String(idx + 1);
          return obj;
        });

        console.log(`   Sheet "${sheet}": ${rows.length} dòng`);
        result[sheet] = rows;
      } catch(e) {
        console.warn(`   Sheet "${sheet}" fetch lỗi:`, e.message);
      }
    }

    // Kiểm tra có ít nhất 1 sheet có dữ liệu
    const hasData = Object.values(result).some(arr => arr.length > 0);
    return hasData ? result : null;
  },

  // ----- Chuẩn hóa dữ liệu từ sheet (bỏ _row, đảm bảo kiểu string) -----
  _normalize(arr) {
    return arr.map(obj => {
      const clean = {};
      for (const [k, v] of Object.entries(obj)) {
        if (k === '_row') continue;
        clean[k] = v != null ? String(v).trim() : '';
      }
      return clean;
    });
  },

  // ----- Đồng bộ dữ liệu lên Google Sheets -----
  async syncToSheet(data) {
    // Luôn lưu localStorage trước
    this._saveLocal(data);

    // Nếu không có Apps Script URL -> chỉ lưu local
    if (!CONFIG.APPS_SCRIPT_URL || CONFIG.USE_LOCAL) {
      return true;
    }

    // Chỉ sync lên sheet nếu data source hiện tại là từ sheet
    // (tránh ghi đè dữ liệu mẫu lên sheet thật)
    if (this._dataSource !== 'sheet') {
      console.log('⏭️ Bỏ qua sync sheet (data source =', this._dataSource, ')');
      return true;
    }

    try {
      console.log('📤 Đồng bộ lên Google Sheets...');
      const resp = await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'syncAll', data }),
        credentials: 'include',
      });

      if (!resp.ok) {
        console.warn('   Sync thất bại, HTTP:', resp.status);
        return false;
      }

      const result = await resp.json();
      console.log('   Sync result:', result);
      return result.success === true;
    } catch(e) {
      console.warn('   Sync lỗi:', e.message);
      return false;
    }
  },

  // ----- CRUD: Vocabulary -----
  async addVocabulary(word) {
    const id = Date.now().toString();
    const newWord = { ...word, id, date: new Date().toISOString().split('T')[0] };
    AppData.vocabulary.push(newWord);
    await this.saveAll();
    return newWord;
  },

  async updateVocabulary(id, updates) {
    const idx = AppData.vocabulary.findIndex(w => w.id === id);
    if (idx >= 0) {
      AppData.vocabulary[idx] = { ...AppData.vocabulary[idx], ...updates };
      await this.saveAll();
      return AppData.vocabulary[idx];
    }
    return null;
  },

  async deleteVocabulary(id) {
    AppData.vocabulary = AppData.vocabulary.filter(w => w.id !== id);
    await this.saveAll();
  },

  // ----- CRUD: Grammar -----
  async addGrammar(grammar) {
    const id = Date.now().toString();
    const newItem = { ...grammar, id, date: new Date().toISOString().split('T')[0] };
    AppData.grammar.push(newItem);
    await this.saveAll();
    return newItem;
  },

  async updateGrammar(id, updates) {
    const idx = AppData.grammar.findIndex(g => g.id === id);
    if (idx >= 0) {
      AppData.grammar[idx] = { ...AppData.grammar[idx], ...updates };
      await this.saveAll();
      return AppData.grammar[idx];
    }
    return null;
  },

  async deleteGrammar(id) {
    AppData.grammar = AppData.grammar.filter(g => g.id !== id);
    await this.saveAll();
  },

  // ----- CRUD: Category -----
  async addCategory(cat) {
    const id = Date.now().toString();
    const newCat = { ...cat, id };
    AppData.categories.push(newCat);
    await this.saveAll();
    return newCat;
  },

  async deleteCategory(id) {
    AppData.categories = AppData.categories.filter(c => c.id !== id);
    await this.saveAll();
  },

  // ----- CRUD: Lesson -----
  async addLesson(lesson) {
    const id = Date.now().toString();
    const newLesson = { ...lesson, id };
    AppData.lessons.push(newLesson);
    await this.saveAll();
    return newLesson;
  },

  async deleteLesson(id) {
    AppData.lessons = AppData.lessons.filter(l => l.id !== id);
    await this.saveAll();
  },

  // ----- CRUD: Day -----
  async addDay(day) {
    const id = Date.now().toString();
    const newDay = { ...day, id };
    AppData.days.push(newDay);
    await this.saveAll();
    return newDay;
  },

  async updateDay(id, updates) {
    const idx = AppData.days.findIndex(d => d.id === id);
    if (idx >= 0) {
      AppData.days[idx] = { ...AppData.days[idx], ...updates };
      await this.saveAll();
      return AppData.days[idx];
    }
    return null;
  },

  async deleteDay(id) {
    AppData.days = AppData.days.filter(d => d.id !== id);
    await this.saveAll();
  },

  // ----- Lưu toàn bộ -----
  async saveAll() {
    const data = {
      vocabulary: AppData.vocabulary,
      grammar: AppData.grammar,
      categories: AppData.categories,
      lessons: AppData.lessons,
      days: AppData.days,
    };
    await this.syncToSheet(data);
  },

  // ----- Lấy từ hôm nay -----
  getTodayWords() {
    const today = new Date().toISOString().split('T')[0];
    return AppData.vocabulary.filter(w => w.date === today);
  },

  // ----- Streak -----
  getStreak() {
    const streak = parseInt(localStorage.getItem('english_chibi_streak') || '0');
    const lastDate = localStorage.getItem('english_chibi_last_active');
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (lastDate === today) return streak;
    if (lastDate === yesterday) {
      const newStreak = streak + 1;
      localStorage.setItem('english_chibi_streak', newStreak.toString());
      localStorage.setItem('english_chibi_last_active', today);
      return newStreak;
    }
    localStorage.setItem('english_chibi_streak', '0');
    localStorage.setItem('english_chibi_last_active', today);
    return 0;
  },

  markActive() {
    const today = new Date().toISOString().split('T')[0];
    const lastDate = localStorage.getItem('english_chibi_last_active');
    if (lastDate !== today) {
      this.getStreak();
    }
  },

  // ----- Lấy trạng thái nguồn dữ liệu -----
  getDataSource() {
    return this._dataSource;
  },
};
