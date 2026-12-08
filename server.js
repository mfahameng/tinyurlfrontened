const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const DB_FILE = path.join(__dirname, 'db.json');
const RESERVED = ['api', 'index.html', 'style.css', 'script.js'];
const ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

let db = {};
if (fs.existsSync(DB_FILE)) {
  db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
const saveDb = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function genCode(len = 6) {
  const bytes = crypto.randomBytes(len);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

function isValidUrl(u) {
  try {
    const x = new URL(u);
    return ['http:', 'https:'].includes(x.protocol);
  } catch {
    return false;
  }
}

// Create a short link
app.post('/api/shorten', (req, res) => {
  let { url, alias } = req.body || {};
  if (!url) return res.status(400).json({ error: 'URL is required' });

  url = url.trim();
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  if (!isValidUrl(url)) return res.status(400).json({ error: 'Please enter a valid URL' });

  let code;
  if (alias) {
    alias = alias.trim();
    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(alias))
      return res.status(400).json({ error: 'Alias must be 3-30 characters (letters, numbers, - and _)' });
    if (RESERVED.includes(alias) || db[alias])
      return res.status(409).json({ error: 'That alias is already taken' });
    code = alias;
  } else {
    do { code = genCode(); } while (db[code] || RESERVED.includes(code));
  }

  db[code] = { url, clicks: 0, createdAt: new Date().toISOString() };
  saveDb();
  res.json({ code, url, shortUrl: `${BASE_URL}/${code}`, clicks: 0 });
});

// Link stats (click count)
app.get('/api/stats/:code', (req, res) => {
  const entry = db[req.params.code];
  if (!entry) return res.status(404).json({ error: 'Link not found' });
  res.json({ code: req.params.code, ...entry, shortUrl: `${BASE_URL}/${req.params.code}` });
});

// Redirect to the original URL
app.get('/:code', (req, res) => {
  const entry = db[req.params.code];
  if (!entry) {
    return res.status(404).send(
      '<h2 style="font-family:sans-serif;text-align:center;margin-top:80px">404 - Link not found<br><a href="/">Back to home</a></h2>'
    );
  }
  entry.clicks++;
  saveDb();
  res.redirect(entry.url);
});

app.listen(PORT, () => console.log(`TinyURL is running at ${BASE_URL}`));