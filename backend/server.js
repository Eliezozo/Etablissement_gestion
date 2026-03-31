require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes     = require('./routes/auth');
const studentsRoutes = require('./routes/students');
const documentsRoutes = require('./routes/documents');
const publicRoutes   = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================================
// MIDDLEWARES GLOBAUX
// ============================================================

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Logger basique
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============================================================
// ROUTES
// ============================================================

app.use('/api/auth',      authRoutes);
app.use('/api/students',  studentsRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/public',    publicRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'EduQR API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// GESTION DES ERREURS GLOBALES
// ============================================================

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} non trouvée` });
});

// Erreurs non capturées
app.use((err, req, res, next) => {
  console.error('Erreur non gérée:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Fichier trop volumineux (max 10 MB)' });
  }

  if (err.message && err.message.includes('PDF')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: 'Erreur interne du serveur' });
});

// ============================================================
// DÉMARRAGE
// ============================================================

app.listen(PORT, () => {
  console.log(`\n🎓 EduQR Backend démarré`);
  console.log(`   → http://localhost:${PORT}`);
  console.log(`   → Health: http://localhost:${PORT}/api/health`);
  console.log(`   → Env: ${process.env.NODE_ENV || 'development'}\n`);
});
