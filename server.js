const express = require('express');
const multer = require('multer');
const { Octokit } = require('@octokit/rest');
require('dotenv').config();

const app = express();
const upload = multer(); // use memory storage

// Load required environment variables
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO_OWNER = process.env.REPO_OWNER;
const TARGET_REPO = process.env.TARGET_REPO;
const UPLOAD_ROOT_PATH = process.env.UPLOAD_ROOT_PATH || 'photos';

if (!GITHUB_TOKEN || !REPO_OWNER || !TARGET_REPO) {
  console.warn('WARNING: Missing required environment variables. The server may not function properly.');
}

const octokit = new Octokit({ auth: GITHUB_TOKEN });

// Enable CORS for front‑end requests (simple wildcard)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// GET /folders: list subdirectories inside the photo root
app.get('/folders', async (req, res) => {
  try {
    const path = `${UPLOAD_ROOT_PATH}`;
    const result = await octokit.repos.getContent({
      owner: REPO_OWNER,
      repo: TARGET_REPO,
      path,
    });
    // Filter directories only
    const folders = result.data
      .filter(item => item.type === 'dir')
      .map(item => item.name);
    res.json({ folders });
  } catch (err) {
    console.error('Error listing folders:', err.message);
    res.status(500).json({ error: 'Failed to list folders' });
  }
});

// POST /upload: upload a new photo to a specific folder
// Expects multipart/form-data with fields: slug, file
app.post('/upload', upload.single('file'), async (req, res) => {
  const slug = req.body.slug;
  const file = req.file;
  if (!slug) {
    return res.status(400).json({ error: 'Missing slug/folder' });
  }
  if (!file) {
    return res.status(400).json({ error: 'Missing file' });
  }
  const originalName = file.originalname || 'upload.jpg';
  // Sanitize filename: remove unsupported characters
  const safeName = originalName.replace(/[^a-zA-Z0-9_\.-]/g, '_');
  const filePath = `${UPLOAD_ROOT_PATH}/${slug}/${Date.now()}_${safeName}`;
  const contentBase64 = file.buffer.toString('base64');
  try {
    await octokit.repos.createOrUpdateFileContents({
      owner: REPO_OWNER,
      repo: TARGET_REPO,
      path: filePath,
      message: `Add photo to ${slug}: ${safeName}`,
      content: contentBase64,
    });
    res.json({ success: true, path: filePath });
  } catch (err) {
    console.error('Error uploading file:', err.message);
    res.status(500).json({ error: 'Failed to upload file', details: err.message });
  }
});

// Serve static front‑end from public folder
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Image depositor running on port ${PORT}`);
});