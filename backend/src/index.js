import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { buildRouter } from './routes/build.js';
import { chatRouter } from './routes/chat.js';
import { exportRouter } from './routes/export.js';
import { auditRouter } from './routes/audit.js';
import { importRouter } from './routes/import.js';
import { copyRouter } from './routes/copy.js';
import { shareRouter } from './routes/share.js';
import { sectionRouter } from './routes/section.js';
import { getProviderStatus } from './ai.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({ windowMs: 60*1000, max: 60, message: { error: 'Too many requests, wait a minute.' } });
app.use('/api/', limiter);

// Routes
app.use('/api/build', buildRouter);
app.use('/api/chat', chatRouter);
app.use('/api/export', exportRouter);
app.use('/api/audit', auditRouter);
app.use('/api/import', importRouter);
app.use('/api/copy', copyRouter);
app.use('/api/share', shareRouter);
app.use('/api/section', sectionRouter);

app.get('/api/health', (req, res) => {
  const status = getProviderStatus();
  res.json({ status: 'ok', version: '3.0.0', ...status });
});

app.listen(PORT, () => {
  const status = getProviderStatus();
  console.log(`\n🚀 WebSage Pro v3 backend on http://localhost:${PORT}`);
  console.log(`🤖 Primary: ${status.primary.toUpperCase()}`);
  console.log(`   OpenRouter:  ${status.openrouter ? '✅' : '❌'}`);
  console.log(`   Groq:        ${status.groq       ? '✅ (fallback)' : '❌'}`);
  console.log(`   Demo Mode:   ${status.demoMode   ? '✅ ACTIVE (offline-safe)' : '⚪ standby (will activate if APIs fail)'}\n`);
});
