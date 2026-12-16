const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../mini-twitter/.env') });

const app = express();
const PORT = Number(process.env.POSTS_PORT) || 3000;

app.use(express.json());

const postSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true, toJSON: { transform: (_doc, ret) => { ret.id = ret._id.toString(); delete ret._id; delete ret.__v; return ret; } } }
);

const commentSchema = new mongoose.Schema(
  {
    postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true, toJSON: { transform: (_doc, ret) => { ret.id = ret._id.toString(); ret.postId = ret.postId.toString(); delete ret._id; delete ret.__v; return ret; } } }
);

const Post = mongoose.model('Post', postSchema);
const Comment = mongoose.model('Comment', commentSchema);

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

app.get('/posts', async (_req, res, next) => {
  try {
    res.json(await Post.find().sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

app.post('/posts', async (req, res, next) => {
  const { name, content } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'Name and content are required.' });
  }

  try {
    res.status(201).json(await Post.create({ name, content }));
  } catch (error) {
    next(error);
  }
});

app.get('/posts/:postId', async (req, res, next) => {
  if (!isValidId(req.params.postId)) return res.status(400).json({ error: 'Invalid post id.' });

  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    res.json(post);
  } catch (error) {
    next(error);
  }
});

app.get('/posts/:postId/comments', async (req, res, next) => {
  if (!isValidId(req.params.postId)) return res.status(400).json({ error: 'Invalid post id.' });

  try {
    if (!await Post.exists({ _id: req.params.postId })) return res.status(404).json({ error: 'Post not found.' });
    res.json(await Comment.find({ postId: req.params.postId }).sort({ createdAt: 1 }));
  } catch (error) {
    next(error);
  }
});

app.post('/posts/:postId/comments', async (req, res, next) => {
  const { comment } = req.body || {};
  if (!isValidId(req.params.postId)) return res.status(400).json({ error: 'Invalid post id.' });
  if (typeof comment !== 'string' || !comment.trim()) return res.status(400).json({ error: 'Comment is required.' });

  try {
    if (!await Post.exists({ _id: req.params.postId })) return res.status(404).json({ error: 'Post not found.' });
    res.status(201).json(await Comment.create({ postId: req.params.postId, comment }));
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400) return res.status(400).json({ error: 'Please send valid JSON.' });
  console.error(error);
  res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from mini-twitter/.env.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to MongoDB');
  app.listen(PORT, 'localhost', () => console.log(`API server running at http://localhost:${PORT}`));
}

startServer().catch((error) => {
  console.error(`Unable to start API: ${error.message}`);
  process.exit(1);
});
