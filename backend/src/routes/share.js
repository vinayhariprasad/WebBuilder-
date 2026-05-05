import { Router } from 'express';
import { randomBytes } from 'crypto';

export const shareRouter = Router();

// In-memory store (survives until server restart — good enough for demo)
const previews = new Map();

// Create a shareable preview
shareRouter.post('/', (req, res) => {
  const { html, projectName, password } = req.body;
  if (!html) return res.status(400).json({ error: 'HTML required' });

  const id = randomBytes(6).toString('hex'); // e.g. "a3f2b1"
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

  previews.set(id, {
    html,
    projectName: projectName || 'Untitled Project',
    password: password || null,
    comments: [],
    createdAt: new Date().toISOString(),
    expiresAt,
    views: 0,
  });

  const shareUrl = `${process.env.BASE_URL || 'http://localhost:5173'}/preview/${id}`;
  res.json({ id, shareUrl, expiresAt: new Date(expiresAt).toISOString() });
});

// Get a preview
shareRouter.get('/:id', (req, res) => {
  const preview = previews.get(req.params.id);
  if (!preview) return res.status(404).json({ error: 'Preview not found or expired' });
  if (Date.now() > preview.expiresAt) {
    previews.delete(req.params.id);
    return res.status(410).json({ error: 'Preview has expired' });
  }

  // Password check
  const { password } = req.query;
  if (preview.password && preview.password !== password) {
    return res.status(401).json({ error: 'Password required', requiresPassword: true });
  }

  preview.views++;
  res.json({
    html: preview.html,
    projectName: preview.projectName,
    comments: preview.comments,
    createdAt: preview.createdAt,
    views: preview.views,
  });
});

// Add a comment to a preview
shareRouter.post('/:id/comments', (req, res) => {
  const preview = previews.get(req.params.id);
  if (!preview) return res.status(404).json({ error: 'Preview not found' });

  const { text, x, y, author } = req.body;
  if (!text) return res.status(400).json({ error: 'Comment text required' });

  const comment = {
    id: randomBytes(4).toString('hex'),
    text,
    x: x || 0,
    y: y || 0,
    author: author || 'Anonymous',
    createdAt: new Date().toISOString(),
  };

  preview.comments.push(comment);
  res.json({ comment });
});

// Delete a comment
shareRouter.delete('/:id/comments/:commentId', (req, res) => {
  const preview = previews.get(req.params.id);
  if (!preview) return res.status(404).json({ error: 'Preview not found' });
  preview.comments = preview.comments.filter(c => c.id !== req.params.commentId);
  res.json({ success: true });
});
