const express = require('express');
const createError = require('http-errors');
const promptLibraryService = require('../services/promptLibrary.service');
const {
  savePromptSchema,
  listPromptsQuerySchema,
  searchPromptsQuerySchema,
  rowParamSchema,
} = require('../utils/validators');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const parsed = savePromptSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(createError(400, parsed.error.issues.map((i) => i.message).join('; ')));
    }

    const result = await promptLibraryService.savePrompt(parsed.data);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const parsed = listPromptsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return next(createError(400, parsed.error.issues.map((i) => i.message).join('; ')));
    }

    const result = await promptLibraryService.listPrompts(parsed.data);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const parsed = searchPromptsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return next(createError(400, parsed.error.issues.map((i) => i.message).join('; ')));
    }

    const result = await promptLibraryService.searchPrompts(parsed.data);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/:rowNumber', async (req, res, next) => {
  try {
    const parsed = rowParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return next(createError(400, parsed.error.issues.map((i) => i.message).join('; ')));
    }

    const result = await promptLibraryService.getPromptByRowNumber(parsed.data.rowNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
