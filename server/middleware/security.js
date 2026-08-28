const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

function configureSecurity(app) {
  // Use Helmet to secure Express headers
  app.use(helmet());

  // Enable CORS
  app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

  // Rate Limiting to prevent brute-force/DoS attacks
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests from this IP, please try again after 15 minutes.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply rate limiter to analysis and auth routes only, to keep dashboard fluid
  app.use('/api/analyze', limiter);
  app.use('/api/auth/login', limiter);
  app.use('/api/auth/register', limiter);
}

module.exports = {
  configureSecurity
};
