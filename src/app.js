const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const promptRoutes = require('./routes/prompt.routes');
const docsRoutes = require('./routes/docs.routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const corsOptions = {
  origin: env.allowedOrigins === '*' ? true : env.allowedOrigins,
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'notch-prompt-library-api',
    timestamp: new Date().toISOString(),
  });
});

app.use(docsRoutes);
app.use('/api/prompts', promptRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
