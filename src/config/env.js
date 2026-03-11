const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

function parseOrigins(value) {
  if (!value || value.trim() === '*') return '*';
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS || '*'),
  logLevel: process.env.LOG_LEVEL || 'info',
  googleSheets: {
    spreadsheetId: required('GOOGLE_SHEETS_SPREADSHEET_ID'),
    sheetName: process.env.GOOGLE_SHEETS_SHEET_NAME || 'Sheet1',
    range: process.env.GOOGLE_SHEETS_RANGE || 'Sheet1!A:F',
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    credentialsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS
      ? path.resolve(process.cwd(), process.env.GOOGLE_APPLICATION_CREDENTIALS)
      : null,
    serviceAccountJson: process.env.GOOGLE_SERVICE_ACCOUNT_JSON || null,
    serviceAccountBase64: process.env.GOOGLE_SERVICE_ACCOUNT_BASE64 || null,
  },
};

module.exports = env;
