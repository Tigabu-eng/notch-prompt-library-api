function buildOpenApiSpec(baseUrl = 'http://localhost:3000') {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Notch Prompt Library API',
      version: '1.0.0',
      description: 'API for saving and retrieving reusable prompts from a Google Sheets-backed prompt library.',
    },
    servers: [{ url: baseUrl }],
    paths: {
      '/health': {
        get: {
          operationId: 'healthCheck',
          summary: 'Health check',
          responses: {
            200: {
              description: 'Service is healthy',
            },
          },
        },
      },
      '/api/prompts': {
        post: {
          operationId: 'createPrompt',
          summary: 'Save a reusable prompt',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'use_case', 'prompt'],
                  properties: {
                    name: { type: 'string' },
                    use_case: { type: 'string' },
                    prompt: { type: 'string' },
                    tags: {
                      oneOf: [
                        { type: 'string' },
                        {
                          type: 'array',
                          items: { type: 'string' },
                        },
                      ],
                    },
                    added_by: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Prompt saved successfully',
            },
          },
        },
        get: {
          operationId: 'listPrompts',
          summary: 'List saved prompts',
          parameters: [
            {
              name: 'page',
              in: 'query',
              schema: { type: 'integer', default: 1 },
            },
            {
              name: 'pageSize',
              in: 'query',
              schema: { type: 'integer', default: 20 },
            },
          ],
          responses: {
            200: {
              description: 'Paginated prompt list',
            },
          },
        },
      },
      '/api/prompts/search': {
        get: {
          operationId: 'searchPrompts',
          summary: 'Search prompts by keyword and optional tag',
          parameters: [
            {
              name: 'q',
              in: 'query',
              schema: { type: 'string' },
            },
            {
              name: 'tag',
              in: 'query',
              schema: { type: 'string' },
            },
            {
              name: 'page',
              in: 'query',
              schema: { type: 'integer', default: 1 },
            },
            {
              name: 'pageSize',
              in: 'query',
              schema: { type: 'integer', default: 20 },
            },
          ],
          responses: {
            200: {
              description: 'Search results',
            },
          },
        },
      },
      '/api/prompts/{rowNumber}': {
        get: {
          operationId: 'getPromptByRowNumber',
          summary: 'Get a prompt by its sheet row number',
          parameters: [
            {
              name: 'rowNumber',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: {
            200: {
              description: 'Prompt record',
            },
            404: {
              description: 'Prompt not found',
            },
          },
        },
      },
    },
  };
}

module.exports = { buildOpenApiSpec };
