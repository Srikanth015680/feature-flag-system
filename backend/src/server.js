require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`
 Server running on port ${PORT}
 Health check: http://localhost:${PORT}/api/health
 Environment: ${process.env.NODE_ENV || 'development'}
    `);
  });
};

startServer();
