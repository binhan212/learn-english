// =============================================
// config.js - Cấu hình Google Sheets
// =============================================

const CONFIG = {
  SHEET_ID: '1NdduxHM_lfMzkAD7VEH3gVn-2AhzfdTpnhPutWBlaz8',

  SHEETS: {
    VOCABULARY: 'vocabulary',
    GRAMMAR: 'grammar',
    CATEGORIES: 'categories',
    LESSONS: 'lessons',
    DAYS: 'days',
  },

  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbziGrt5eMdspsfBu0slozy9uyaubdpMVhu2YVXUeeRWYKVD4Jz5163QNJpapMWeLSwv/exec',

  USE_LOCAL: false,
};

const DEFAULT_DATA = {
  categories: [
    { id: '1', name: 'Động vật', description: 'Từ vựng về động vật', color: 'pinky' },
    { id: '2', name: 'Đồ ăn', description: 'Từ vựng về thức ăn', color: 'mint' },
    { id: '3', name: 'Gia đình', description: 'Từ vựng về gia đình', color: 'lavender' },
    { id: '4', name: 'Trường học', description: 'Từ vựng về trường học', color: 'skyblue' },
    { id: '5', name: 'Cảm xúc', description: 'Từ vựng về cảm xúc', color: 'peach' },
  ],
  lessons: [
    { id: '1', title: 'Bài 1: Làm quen', description: 'Chào hỏi và giới thiệu' },
    { id: '2', title: 'Bài 2: Gia đình', description: 'Từ vựng về gia đình' },
    { id: '3', title: 'Bài 3: Trường học', description: 'Từ vựng về trường lớp' },
  ],
  days: [
    { id: '1', title: 'Ngày 1', date: new Date().toISOString().split('T')[0], description: 'Ngày học đầu tiên' },
  ],
  vocabulary: [
    { id: '1', word: 'cat', meaning: 'con mèo', example: 'The cat is sleeping.', category: '1', lesson: '2', day_id: '1', learned: 'false', date: new Date().toISOString().split('T')[0] },
    { id: '2', word: 'dog', meaning: 'con chó', example: 'I have a dog.', category: '1', lesson: '2', day_id: '1', learned: 'true', date: new Date().toISOString().split('T')[0] },
    { id: '3', word: 'apple', meaning: 'quả táo', example: 'I eat an apple.', category: '2', lesson: '1', day_id: '', learned: 'false', date: new Date().toISOString().split('T')[0] },
    { id: '4', word: 'happy', meaning: 'vui vẻ', example: "I'm happy today!", category: '5', lesson: '1', day_id: '', learned: 'false', date: new Date().toISOString().split('T')[0] },
    { id: '5', word: 'school', meaning: 'trường học', example: 'I go to school.', category: '4', lesson: '3', day_id: '', learned: 'false', date: new Date().toISOString().split('T')[0] },
  ],
  grammar: [
    { id: '1', title: 'Present Simple', structure: 'S + V(s/es) + O', explanation: 'Dùng để diễn tả thói quen, sự thật hiển nhiên, lịch trình.', example: 'She goes to school every day.', lesson: '1', day_id: '1', date: new Date().toISOString().split('T')[0] },
    { id: '2', title: 'Present Continuous', structure: 'S + am/is/are + V-ing', explanation: 'Dùng để diễn tả hành động đang xảy ra tại thời điểm nói.', example: 'I am studying English now.', lesson: '1', day_id: '', date: new Date().toISOString().split('T')[0] },
  ],
};
