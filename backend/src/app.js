const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const superAdminRoutes = require('./routes/superAdmin');
const adminRoutes     = require('./routes/admin');
const flagsRoutes     = require('./routes/flags');
const featuresRoutes  = require('./routes/features');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

const allowedOrigins = [
  process.env.SUPER_ADMIN_ORIGIN || 'http://localhost:5173',
  process.env.ADMIN_ORIGIN       || 'http://localhost:5174',
  process.env.USER_ORIGIN        || 'http://localhost:5175',
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
);

app.use('/api/super-admin', superAdminRoutes);
app.use('/api/admin',       adminRoutes);
app.use('/api/flags',       flagsRoutes);
app.use('/api/features',    featuresRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
