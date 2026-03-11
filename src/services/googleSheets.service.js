const fs = require('fs');
const { google } = require('googleapis');
const env = require('../config/env');

class GoogleSheetsService {
  constructor() {
    this.sheetsApi = null;
  }

  buildCredentials() {
    const cfg = env.googleSheets;

    if (cfg.serviceAccountJson) {
      return JSON.parse(cfg.serviceAccountJson);
    }

    if (cfg.serviceAccountBase64) {
      const decoded = Buffer.from(cfg.serviceAccountBase64, 'base64').toString('utf8');
      return JSON.parse(decoded);
    }

    if (cfg.credentialsPath && fs.existsSync(cfg.credentialsPath)) {
      return JSON.parse(fs.readFileSync(cfg.credentialsPath, 'utf8'));
    }

    throw new Error(
      'Google credentials not found. Set GOOGLE_APPLICATION_CREDENTIALS, GOOGLE_SERVICE_ACCOUNT_JSON, or GOOGLE_SERVICE_ACCOUNT_BASE64.'
    );
  }

  async getClient() {
    if (this.sheetsApi) {
      return this.sheetsApi;
    }

    const credentials = this.buildCredentials();
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: env.googleSheets.scopes,
    });

    const authClient = await auth.getClient();
    this.sheetsApi = google.sheets({ version: 'v4', auth: authClient });
    return this.sheetsApi;
  }

  async appendRow(values) {
    const sheets = await this.getClient();
    return sheets.spreadsheets.values.append({
      spreadsheetId: env.googleSheets.spreadsheetId,
      range: env.googleSheets.range,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [values],
      },
    });
  }

  async getRange(range = env.googleSheets.range) {
    const sheets = await this.getClient();
    return sheets.spreadsheets.values.get({
      spreadsheetId: env.googleSheets.spreadsheetId,
      range,
    });
  }
}

module.exports = new GoogleSheetsService();
