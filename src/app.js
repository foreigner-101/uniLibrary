const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth.routes');
const universityRoutes = require('./routes/university.routes');
const facultyRoutes = require('./routes/faculty.routes');
const programmeRoutes = require('./routes/programme.routes');
const levelRoutes = require('./routes/level.routes');
const semesterRoutes = require('./routes/semester.routes');
const courseRoutes = require('./routes/course.routes');
const resourceRoutes = require('./routes/resource.routes');
const favoriteRoutes = require('./routes/favorite.routes');
const userRoutes = require('./routes/user.routes');
const searchRoutes = require('./routes/search.routes');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Basic rate limiting — tune per-route as the app grows (e.g. stricter
// on /auth/login to slow brute-force attempts).
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use('/uploads', express.static(path.join(process.cwd(), process.env.UPLOAD_DIR || 'uploads')));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'UniLibrary API is running' }));

app.use('/api/auth', authRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/faculties', facultyRoutes);
app.use('/api/programmes', programmeRoutes);
app.use('/api/levels', levelRoutes);
app.use('/api/semesters', semesterRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/users', userRoutes);
app.use('/api/search', searchRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
