require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
};

// --- 1. Auth & Users ---

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, role, skills = [], safetyContacts = [] } = req.body;
  try {
    const passwordHash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(`
      INSERT INTO users (name, email, passwordHash, role, skills, safetyContacts, trustScore) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(name, email, passwordHash, role, JSON.stringify(skills), JSON.stringify(safetyContacts), 50);
    
    const user = { id: info.lastInsertRowid, name, email, role, trustScore: 50 };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const payload = { id: user.id, name: user.name, email: user.email, role: user.role, trustScore: user.trustScore };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: payload });
});

app.get('/api/users/me', authenticateToken, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, skills, safetyContacts, experience, trustScore FROM users WHERE id = ?').get(req.user.id);
  user.skills = JSON.parse(user.skills || '[]');
  user.safetyContacts = JSON.parse(user.safetyContacts || '[]');
  user.experience = JSON.parse(user.experience || '[]');
  res.json(user);
});

// --- 2. Jobs ---

app.get('/api/jobs', (req, res) => {
  const { category } = req.query;
  let jobs;
  if (category) {
    jobs = db.prepare('SELECT * FROM jobs WHERE category = ?').all(category);
  } else {
    jobs = db.prepare('SELECT * FROM jobs').all();
  }
  
  // Attach employer trust score
  const jobsWithEmployer = jobs.map(job => {
    const employer = db.prepare('SELECT name, trustScore FROM users WHERE id = ?').get(job.employerId);
    return { ...job, employer };
  });
  
  res.json(jobsWithEmployer);
});

app.get('/api/jobs/:id', (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  
  const employer = db.prepare('SELECT name, trustScore FROM users WHERE id = ?').get(job.employerId);
  const reviews = db.prepare('SELECT * FROM reviews WHERE orderId IN (SELECT id FROM orders WHERE jobId IN (SELECT id FROM jobs WHERE employerId = ?))').all(job.employerId);
  
  res.json({ ...job, employer, reviews });
});

// --- 3. Orders & Work ---

app.post('/api/orders', authenticateToken, (req, res) => {
  const { jobId } = req.body;
  const stmt = db.prepare(`INSERT INTO orders (jobId, workerId, status, checkIns) VALUES (?, ?, 'active', '[]')`);
  const info = stmt.run(jobId, req.user.id);
  res.json({ id: info.lastInsertRowid, jobId, workerId: req.user.id, status: 'active', checkIns: [] });
});

app.get('/api/orders/my-work', authenticateToken, (req, res) => {
  const orders = db.prepare(`
    SELECT orders.*, jobs.title as jobTitle 
    FROM orders 
    JOIN jobs ON orders.jobId = jobs.id 
    WHERE orders.workerId = ?
  `).all(req.user.id);
  
  const formattedOrders = orders.map(o => ({
    ...o,
    checkIns: JSON.parse(o.checkIns || '[]'),
    job: { title: o.jobTitle }
  }));
  res.json(formattedOrders);
});

app.post('/api/orders/:id/checkin', authenticateToken, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND workerId = ?').get(req.params.id, req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  const checkIns = JSON.parse(order.checkIns || '[]');
  checkIns.push(new Date().toISOString());
  
  db.prepare('UPDATE orders SET checkIns = ? WHERE id = ?').run(JSON.stringify(checkIns), order.id);
  res.json({ message: 'Checked in', checkIns });
});

app.post('/api/orders/:id/complete', authenticateToken, (req, res) => {
  const orderId = parseInt(req.params.id, 10);
  const result = db.prepare("UPDATE orders SET status = 'completed' WHERE id = ? AND workerId = ?").run(orderId, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Order not found or not authorized' });
  res.json({ id: orderId, status: 'completed' });
});

app.post('/api/orders/:id/confirm', authenticateToken, (req, res) => {
  // Mock escrow: employer confirms -> paid
  const orderId = parseInt(req.params.id, 10);
  db.prepare("UPDATE orders SET status = 'paid' WHERE id = ?").run(orderId);
  res.json({ id: orderId, status: 'paid' });
});

// --- 4. Reviews ---

app.post('/api/reviews', authenticateToken, (req, res) => {
  const { orderId, rating, comment } = req.body;
  const stmt = db.prepare('INSERT INTO reviews (orderId, rating, comment, authorId) VALUES (?, ?, ?, ?)');
  const info = stmt.run(orderId, rating, comment, req.user.id);
  res.json({ id: info.lastInsertRowid, orderId, rating, comment, authorId: req.user.id });
});

// --- 5. Job Insights ---

app.get('/api/job-insights/:jobId', (req, res) => {
  const insights = db.prepare(`
    SELECT job_insights.*, users.name as authorName 
    FROM job_insights 
    JOIN users ON job_insights.authorId = users.id 
    WHERE jobId = ?
    ORDER BY job_insights.createdAt DESC
  `).all(req.params.jobId);
  res.json(insights);
});

app.post('/api/job-insights', authenticateToken, (req, res) => {
  const { jobId, content, type } = req.body;
  const createdAt = new Date().toISOString();
  const stmt = db.prepare("INSERT INTO job_insights (jobId, authorId, content, type, createdAt) VALUES (?, ?, ?, ?, ?)");
  const info = stmt.run(jobId, req.user.id, content, type || 'tip', createdAt);
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  res.json({ id: info.lastInsertRowid, jobId, authorId: req.user.id, authorName: user.name, content, type: type || 'tip', createdAt });
});

// --- 5.1 Job Reviews ---

app.get('/api/job-reviews/:jobId', (req, res) => {
  const reviews = db.prepare(`
    SELECT job_reviews.*, users.name as authorName 
    FROM job_reviews 
    JOIN users ON job_reviews.authorId = users.id 
    WHERE jobId = ?
    ORDER BY job_reviews.createdAt DESC
  `).all(req.params.jobId);
  res.json(reviews);
});

app.post('/api/job-reviews', authenticateToken, (req, res) => {
  const { jobId, rating, comment } = req.body;
  const createdAt = new Date().toISOString();
  const stmt = db.prepare("INSERT INTO job_reviews (jobId, authorId, rating, comment, createdAt) VALUES (?, ?, ?, ?, ?)");
  const info = stmt.run(jobId, req.user.id, rating, comment, createdAt);
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  res.json({ id: info.lastInsertRowid, jobId, authorId: req.user.id, authorName: user.name, rating, comment, createdAt });
});

// --- 5.2 Messages ---

app.get('/api/messages/:jobId', authenticateToken, (req, res) => {
  const messages = db.prepare(`
    SELECT messages.*, sender.name as senderName, receiver.name as receiverName
    FROM messages 
    JOIN users sender ON messages.senderId = sender.id 
    JOIN users receiver ON messages.receiverId = receiver.id
    WHERE jobId = ? AND (senderId = ? OR receiverId = ?)
    ORDER BY messages.createdAt ASC
  `).all(req.params.jobId, req.user.id, req.user.id);
  res.json(messages);
});

app.post('/api/messages', authenticateToken, (req, res) => {
  const { jobId, receiverId, text } = req.body;
  const createdAt = new Date().toISOString();
  const stmt = db.prepare("INSERT INTO messages (jobId, senderId, receiverId, text, createdAt) VALUES (?, ?, ?, ?, ?)");
  const info = stmt.run(jobId, req.user.id, receiverId, text, createdAt);
  const sender = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  const receiver = db.prepare('SELECT name FROM users WHERE id = ?').get(receiverId);
  res.json({ id: info.lastInsertRowid, jobId, senderId: req.user.id, receiverId, senderName: sender.name, receiverName: receiver.name, text, createdAt });
});

// --- 6. Community ---

app.get('/api/community', (req, res) => {
  const posts = db.prepare(`
    SELECT community_posts.*, users.name as authorName 
    FROM community_posts 
    JOIN users ON community_posts.authorId = users.id 
    ORDER BY community_posts.createdAt DESC
  `).all();
  res.json(posts);
});

app.post('/api/community', authenticateToken, (req, res) => {
  const { content, type } = req.body;
  const createdAt = new Date().toISOString();
  const stmt = db.prepare("INSERT INTO community_posts (authorId, content, type, createdAt) VALUES (?, ?, ?, ?)");
  const info = stmt.run(req.user.id, content, type || 'general', createdAt);
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  res.json({ id: info.lastInsertRowid, authorId: req.user.id, authorName: user.name, content, type: type || 'general', createdAt });
});

// --- 6. Profile ---

app.put('/api/users/me', authenticateToken, (req, res) => {
  const { skills, experience } = req.body;
  if (skills !== undefined) {
    db.prepare('UPDATE users SET skills = ? WHERE id = ?').run(JSON.stringify(skills), req.user.id);
  }
  if (experience !== undefined) {
    db.prepare('UPDATE users SET experience = ? WHERE id = ?').run(JSON.stringify(experience), req.user.id);
  }
  const user = db.prepare('SELECT id, name, email, role, skills, safetyContacts, experience, trustScore FROM users WHERE id = ?').get(req.user.id);
  user.skills = JSON.parse(user.skills || '[]');
  user.safetyContacts = JSON.parse(user.safetyContacts || '[]');
  user.experience = JSON.parse(user.experience || '[]');
  res.json(user);
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
