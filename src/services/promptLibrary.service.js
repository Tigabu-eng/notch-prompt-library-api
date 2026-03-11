const createError = require('http-errors');
const env = require('../config/env');
const googleSheetsService = require('./googleSheets.service');
const { normalizeTags } = require('../utils/validators');

const HEADER = ['name', 'use_case', 'prompt', 'tags', 'added_by', 'created_at'];

function padRow(row = []) {
  return [
    row[0] || '',
    row[1] || '',
    row[2] || '',
    row[3] || '',
    row[4] || '',
    row[5] || '',
  ];
}

function rowToPrompt(row, rowNumber) {
  const [name, use_case, prompt, tags, added_by, created_at] = padRow(row);
  return {
    rowNumber,
    name,
    use_case,
    prompt,
    tags: normalizeTags(tags),
    added_by,
    created_at,
  };
}

class PromptLibraryService {
  async ensureHeader() {
    const result = await googleSheetsService.getRange(`${env.googleSheets.sheetName}!A1:F1`);
    const values = result.data.values || [];
    const hasHeader = values.length > 0 && values[0].join('|') === HEADER.join('|');

    if (!hasHeader) {
      const sheets = await googleSheetsService.getClient();
      await sheets.spreadsheets.values.update({
        spreadsheetId: env.googleSheets.spreadsheetId,
        range: `${env.googleSheets.sheetName}!A1:F1`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [HEADER],
        },
      });
    }
  }

  async savePrompt(payload) {
    await this.ensureHeader();

    const tags = normalizeTags(payload.tags).join(', ');
    const createdAt = new Date().toISOString();
    const values = [
      payload.name,
      payload.use_case,
      payload.prompt,
      tags,
      payload.added_by || 'GPT',
      createdAt,
    ];

    const response = await googleSheetsService.appendRow(values);
    const updatedRange = response.data.updates?.updatedRange || null;

    return {
      status: 'saved',
      updatedRange,
      prompt: {
        name: payload.name,
        use_case: payload.use_case,
        prompt: payload.prompt,
        tags: normalizeTags(payload.tags),
        added_by: payload.added_by || 'GPT',
        created_at: createdAt,
      },
    };
  }

  async getAllPrompts() {
    await this.ensureHeader();
    const result = await googleSheetsService.getRange(env.googleSheets.range);
    const rows = result.data.values || [];

    if (rows.length <= 1) {
      return [];
    }

    return rows.slice(1).map((row, idx) => rowToPrompt(row, idx + 2));
  }

  async listPrompts({ page, pageSize }) {
    const all = await this.getAllPrompts();
    const start = (page - 1) * pageSize;
    const items = all.slice(start, start + pageSize);

    return {
      page,
      pageSize,
      total: all.length,
      totalPages: Math.max(1, Math.ceil(all.length / pageSize)),
      items,
    };
  }

  async searchPrompts({ q, tag, page, pageSize }) {
    const all = await this.getAllPrompts();
    const query = (q || '').trim().toLowerCase();
    const tagFilter = (tag || '').trim().toLowerCase();

    const filtered = all.filter((item) => {
      const haystack = [item.name, item.use_case, item.prompt, item.tags.join(' ')]
        .join(' ')
        .toLowerCase();

      const matchesQuery = !query || haystack.includes(query);
      const matchesTag = !tagFilter || item.tags.some((t) => t.toLowerCase() === tagFilter);

      return matchesQuery && matchesTag;
    });

    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return {
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      items,
    };
  }

  async getPromptByRowNumber(rowNumber) {
    const all = await this.getAllPrompts();
    const found = all.find((item) => item.rowNumber === rowNumber);

    if (!found) {
      throw createError(404, `No prompt found at row ${rowNumber}.`);
    }

    return found;
  }
}

module.exports = new PromptLibraryService();
