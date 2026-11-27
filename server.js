const express = require('express');
const cors = require('cors');
const path = require('path');

const config = require('./config');
const { requireAuth } = require('./middleware/auth');
const { loginLimiter } = require('./middleware/rateLimit');
const { errorHandler } = require('./middleware/errorHandler');
const { uploadSingle } = require('./utils/upload');

const authHandler = require('./handlers/authHandler');


const app = express();

app.use(cors());
app.use(express.json());

// auth
app.post('/api/auth/register', authHandler.register);
app.post('/api/auth/login', loginLimiter, authHandler.login);

// profile (butuh login)
app.get('/api/profile', requireAuth, authHandler.profile);
app.put('/api/profile', requireAuth, authHandler.updateProfile);
app.put('/api/profile/password', requireAuth, authHandler.updatePassword);



// static file untuk foto yang sudah diupload
app.use('/uploads', express.static(path.resolve(config.uploadDir)));
app.get('/healthz', (req, res) => res.sendStatus(200));

app.use(errorHandler);

module.exports = app;