// =============================================
// CODE.gs - Google Apps Script Backend
// =============================================
//
// 📌 HƯỚNG DẪN TRIỂN KHAI (RẤT QUAN TRỌNG):
// 1. Mở Google Sheets > Tiện ích > Apps Script
// 2. Dán toàn bộ code này vào
// 3. Lưu (Ctrl+S)
// 4. Deploy > New Deployment > Loại: Web App
//    - Execute as: Me (chính bạn)
//    - Who has access: ANYONE  ← PHẢI chọn "Anyone" (ai cũng truy cập được)
// 5. Copy URL (dạng https://script.google.com/macros/s/.../exec)
// 6. Dán URL vào file js/config.js -> APPS_SCRIPT_URL
// 7. Đổi USE_LOCAL: false
// =============================================

const SS = SpreadsheetApp.getActiveSpreadsheet();

// Sheet tabs cần tạo trong Google Sheets (tên chính xác, viết thường):
//   vocabulary  -> id | word | meaning | example | category | lesson | day_id | learned | date
//   grammar     -> id | title | structure | explanation | example | lesson | day_id | date
//   categories  -> id | name | description | color
//   lessons     -> id | title | description
//   days        -> id | title | date | description

function doGet(e) {
  const action = e?.parameter?.action || 'getAll';
  switch (action) {
    case 'getAll': return getAllData();
    case 'test': return json({ ok: true, sheetName: SS.getName(), sheets: SS.getSheets().map(s => s.getName()) });
    default: return jsonError('Unknown action: ' + action);
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    switch (action) {
      case 'syncAll': return syncAllData(data.data);
      case 'addRow': return addRow(data.sheet, data.row);
      default: return jsonError('Unknown action: ' + action);
    }
  } catch (err) {
    return jsonError(err.message);
  }
}

// ===== TEST ENDPOINT =====
// Gọi: /exec?action=test để kiểm tra kết nối và xem danh sách sheet

// ===== READ ALL DATA =====

function getAllData() {
  const result = {
    vocabulary: readSheet('vocabulary'),
    grammar: readSheet('grammar'),
    categories: readSheet('categories'),
    lessons: readSheet('lessons'),
    days: readSheet('days'),
  };

  // Log để debug
  Logger.log('vocabulary: %s rows', result.vocabulary.length);
  Logger.log('grammar: %s rows', result.grammar.length);
  Logger.log('categories: %s rows', result.categories.length);
  Logger.log('lessons: %s rows', result.lessons.length);
  Logger.log('days: %s rows', result.days.length);

  return json(result);
}

function readSheet(sheetName) {
  const sheet = SS.getSheetByName(sheetName);
  if (!sheet) {
    Logger.log('Sheet "%s" không tồn tại', sheetName);
    return [];
  }

  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    Logger.log('Sheet "%s" chỉ có header hoặc trống (rows: %s)', sheetName, data.length);
    return [];
  }

  const headers = data[0].map(h => String(h).toLowerCase().trim());
  const rows = data.slice(1).filter(row => row.some(cell => cell !== '' && cell != null));

  return rows.map((row, idx) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i] != null ? String(row[i]).trim() : '';
    });
    if (!obj.id) obj.id = String(idx + 1);
    return obj;
  });
}

// ===== WRITE DATA =====

function syncAllData(data) {
  try {
    if (data.vocabulary) writeSheet('vocabulary', data.vocabulary, ['id', 'word', 'meaning', 'example', 'category', 'lesson', 'day_id', 'learned', 'date']);
    if (data.grammar) writeSheet('grammar', data.grammar, ['id', 'title', 'structure', 'explanation', 'example', 'lesson', 'day_id', 'date']);
    if (data.categories) writeSheet('categories', data.categories, ['id', 'name', 'description', 'color']);
    if (data.lessons) writeSheet('lessons', data.lessons, ['id', 'title', 'description']);
    if (data.days) writeSheet('days', data.days, ['id', 'title', 'date', 'description']);
    return json({ success: true, message: 'Đồng bộ thành công!' });
  } catch(e) {
    return jsonError(e.message);
  }
}

function writeSheet(sheetName, data, headers) {
  let sheet = SS.getSheetByName(sheetName);
  if (!sheet) {
    sheet = SS.insertSheet(sheetName);
  }

  // Clear hiện tại
  sheet.clear();

  // Ghi headers
  if (headers.length > 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.getRange(1, 1, 1, headers.length).setBackground('#FFE0EC');
  }

  // Ghi data
  if (data.length > 0) {
    const rows = data.map(obj => headers.map(h => obj[h] != null ? obj[h] : ''));
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }

  // Auto-resize
  if (headers.length > 0) {
    sheet.autoResizeColumns(1, headers.length);
  }
}

// ===== ADD SINGLE ROW =====
function addRow(sheetName, rowData) {
  const sheet = SS.getSheetByName(sheetName);
  if (!sheet) return jsonError('Sheet not found: ' + sheetName);

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(h => String(h).toLowerCase().trim());

  const newRow = headers.map(h => rowData[h] != null ? rowData[h] : '');
  sheet.appendRow(newRow);
  return json({ success: true });
}

// ===== HELPERS =====

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonError(msg) {
  Logger.log('ERROR: ' + msg);
  return ContentService.createTextOutput(JSON.stringify({ error: msg }))
    .setMimeType(ContentService.MimeType.JSON);
}
