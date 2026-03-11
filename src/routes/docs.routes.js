const express = require('express');
const { buildOpenApiSpec } = require('../utils/openapi');

const router = express.Router();

router.get('/openapi.json', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.json(buildOpenApiSpec(baseUrl));
});

module.exports = router;
