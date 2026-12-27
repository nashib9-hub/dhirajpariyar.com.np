require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

// ----------------------------------------------------
// Middleware
// ----------------------------------------------------
app.use(express.json());
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.split(',') : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// ----------------------------------------------------
// MongoDB Connection
// ----------------------------------------------------
if (!process.env.MONGO_URI) {
  console.error('Missing MONGO_URI environment variable.');
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// ----------------------------------------------------
// Mongoose Schemas & Models
// ----------------------------------------------------
const itemSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      required: true,
      enum: ['home', 'about', 'leadership', 'fellowships', 'projects', 'casestudy', 'contact']
    },
    title_en: { type: String, required: true, trim: true },
    title_ne: { type: String, required: true, trim: true },
    description_en: { type: String, default: '', trim: true },
    description_ne: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    link: { type: String, default: '', trim: true },
    sub_en: { type: String, default: '', trim: true },
    extra: {
      icon: { type: String, default: '' }
    }
  },
  { timestamps: true }
);

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Item = mongoose.model('Item', itemSchema);
const Message = mongoose.model('Message', messageSchema);

// ----------------------------------------------------
// Auth Middleware (JWT Verification)
// ----------------------------------------------------
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Missing token.' });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = payload;
    return next();
  } catch {
    return res.status(403).json({ message: 'Forbidden: Invalid or expired token.' });
  }
}

// ----------------------------------------------------
// Health Check Route
// ----------------------------------------------------
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Dhiraj Pariyar Portfolio API' });
});

// ----------------------------------------------------
// Admin Login (Uses Render Environment Variables)
// ----------------------------------------------------
app.post('/api/login', (req, res) => {
  const { id, password } = req.body || {};

  if (!process.env.ADMIN_ID || !process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Server auth environment variables are not configured.' });
  }

  if (id === process.env.ADMIN_ID && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin', id }, process.env.JWT_SECRET, { expiresIn: '12h' });
    return res.json({ token });
  }

  return res.status(401).json({ message: 'Invalid Admin ID or Password.' });
});

// ----------------------------------------------------
// Portfolio Extra Items Routes (CRUD)
// ----------------------------------------------------
// Public: Get extra items for a section
app.get('/api/items/:section', async (req, res) => {
  try {
    const items = await Item.find({ section: req.params.section }).sort({ createdAt: 1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load items.', error: err.message });
  }
});

// Protected: Add a new item
app.post('/api/items', requireAdmin, async (req, res) => {
  try {
    const item = await Item.create(req.body);
    return res.status(201).json(item);
  } catch (err) {
    return res.status(400).json({ message: 'Failed to create item.', error: err.message });
  }
});

// Protected: Update an item
app.put('/api/items/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ message: 'Item not found.' });
    return res.json(updated);
  } catch (err) {
    return res.status(400).json({ message: 'Failed to update item.', error: err.message });
  }
});

// Protected: Delete an item
app.delete('/api/items/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Item not found.' });
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return res.status(400).json({ message: 'Failed to delete item.', error: err.message });
  }
});

// ----------------------------------------------------
// Visitor Messages Routes
// ----------------------------------------------------
// Public: Submit a message from the Contact form
app.post('/api/messages', async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }
    const saved = await Message.create({ name, email, message });
    return res.status(201).json({ success: true, id: saved._id });
  } catch (err) {
    return res.status(400).json({ message: 'Failed to send message.', error: err.message });
  }
});

// Protected: Get all visitor messages (Admin Inbox)
app.get('/api/messages', requireAdmin, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch messages.', error: err.message });
  }
});

// Protected: Delete a visitor message
app.delete('/api/messages/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Message.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Message not found.' });
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return res.status(400).json({ message: 'Failed to delete message.', error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});