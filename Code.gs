const SPREADSHEET_TITLE = 'Zyntax Productivity — Riset Pengguna';
const RESPONSE_SHEET_NAME = 'Responses';
const SCRIPT_PROPERTY_KEY = 'ZYNTAX_SURVEY_SPREADSHEET_ID';
const HEADERS = ['Maba', 'Mahasiswa Akhir', 'Kedua Mahasiswa'];

/** Run once from the Apps Script editor. Creates and prepares the response spreadsheet. */
function setupSurveySpreadsheet() {
  const properties = PropertiesService.getScriptProperties();
  let spreadsheetId = properties.getProperty(SCRIPT_PROPERTY_KEY);
  let spreadsheet;
  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create(SPREADSHEET_TITLE);
    spreadsheetId = spreadsheet.getId();
    properties.setProperty(SCRIPT_PROPERTY_KEY, spreadsheetId);
  }
  let sheet = spreadsheet.getSheetByName(RESPONSE_SHEET_NAME);
  if (!sheet) {
    const defaultSheet = spreadsheet.getSheetByName('Sheet1');
    if (defaultSheet && defaultSheet.getLastRow() === 0) {
      defaultSheet.setName(RESPONSE_SHEET_NAME);
      sheet = defaultSheet;
    } else {
      sheet = spreadsheet.insertSheet(RESPONSE_SHEET_NAME);
    }
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setBackground('#241637').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setColumnWidths(1, HEADERS.length, 320);
  }
  Logger.log('Spreadsheet URL: ' + spreadsheet.getUrl());
  return spreadsheet.getUrl();
}

function doGet() {
  return jsonOutput_({ ok: true, message: 'Zyntax survey endpoint siap.' });
}

/** Accepts JSON from the questionnaire and appends exactly three response columns. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw) throw new Error('Request body kosong.');
    const payload = JSON.parse(raw);
    validatePayload_(payload);
    const spreadsheetId = PropertiesService.getScriptProperties().getProperty(SCRIPT_PROPERTY_KEY);
    if (!spreadsheetId) throw new Error('Jalankan setupSurveySpreadsheet() terlebih dahulu.');
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(RESPONSE_SHEET_NAME);
    if (!sheet) throw new Error('Sheet Responses tidak ditemukan. Jalankan setupSurveySpreadsheet().');

    const profileCell = JSON.stringify({ submittedAt: payload.submittedAt || new Date().toISOString(), answers: payload.answers[payload.profile === 'maba' ? 'maba' : 'mahasiswaAkhir'] });
    const sharedCell = JSON.stringify({ submittedAt: payload.submittedAt || new Date().toISOString(), answers: payload.answers.keduaMahasiswa });
    const row = payload.profile === 'maba'
      ? [profileCell, '', sharedCell]
      : ['', profileCell, sharedCell];
    sheet.appendRow(row);
    return jsonOutput_({ ok: true, message: 'Jawaban tersimpan.' });
  } catch (error) {
    return jsonOutput_({ ok: false, message: String(error && error.message || error) });
  } finally {
    lock.releaseLock();
  }
}

function validatePayload_(payload) {
  if (!payload || !['maba', 'akhir'].includes(payload.profile) || !payload.answers) {
    throw new Error('Profil responden tidak valid.');
  }
  const profileKey = payload.profile === 'maba' ? 'maba' : 'mahasiswaAkhir';
  const unusedKey = payload.profile === 'maba' ? 'mahasiswaAkhir' : 'maba';
  const profileAnswers = payload.answers[profileKey];
  const sharedAnswers = payload.answers.keduaMahasiswa;
  if (!profileAnswers || payload.answers[unusedKey] || !sharedAnswers) {
    throw new Error('Pilih satu profil dan bagian Kedua Mahasiswa.');
  }
  validateAnswers_(profileAnswers, payload.profile, 10);
  validateAnswers_(sharedAnswers, 'bersama', 8);
}

function validateAnswers_(answers, prefix, expectedCount) {
  const entries = Object.entries(answers);
  if (entries.length !== expectedCount) throw new Error('Jumlah jawaban belum lengkap.');
  const pattern = new RegExp('^' + prefix + '-\\d{2}$');
  for (const [key, value] of entries) {
    if (!pattern.test(key) || typeof value !== 'string' || !value.trim() || value.length > 2000) {
      throw new Error('Format jawaban tidak valid.');
    }
  }
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
