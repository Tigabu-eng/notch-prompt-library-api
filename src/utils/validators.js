const { z } = require('zod');

const savePromptSchema = z.object({
  name: z.string().min(2).max(120),
  use_case: z.string().min(3).max(500),
  prompt: z.string().min(10).max(50000),
  tags: z.union([
    z.array(z.string().min(1).max(50)).max(20),
    z.string().min(1).max(500),
  ]).optional().default([]),
  added_by: z.string().min(1).max(120).optional().default('GPT'),
});

const listPromptsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

const searchPromptsQuerySchema = z.object({
  q: z.string().min(1).max(200).optional().default(''),
  tag: z.string().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

const rowParamSchema = z.object({
  rowNumber: z.coerce.number().int().min(2),
});

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.map((tag) => tag.trim()).filter(Boolean);
  }
  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

module.exports = {
  savePromptSchema,
  listPromptsQuerySchema,
  searchPromptsQuerySchema,
  rowParamSchema,
  normalizeTags,
};
