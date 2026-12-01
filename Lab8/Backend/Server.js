const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

const posts = [];
const comments = [];
let nextPostId = 1;
let nextCommentId = 1;

app.get('/posts', (req, res) => {
  res.json(posts);
});

app.post('/posts', (req, res) => {
  const { name, content } = req.body || {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'Name and content are required.' });
  }

  const post = { id: nextPostId++, name: name.trim(), content: content.trim() };
  posts.push(post);
  console.log("Post added")
  res.status(201).json(post);
});

app.get('/posts/:postId', (req, res) => {
  const post = posts.find(item => item.id === Number(req.params.postId));
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  res.json(post);
});

app.get('/posts/:postId/comments', (req, res) => {
  const postId = Number(req.params.postId);
  if (!posts.some(post => post.id === postId)) {
    return res.status(404).json({ error: 'Post not found.' });
  }
  res.json(comments.filter(comment => comment.postId === postId));
});

app.post('/posts/:postId/comments', (req, res) => {
  const postId = Number(req.params.postId);
  if (!posts.some(post => post.id === postId)) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const { comment } = req.body || {};
  if (typeof comment !== 'string' || !comment.trim()) {
    return res.status(400).json({ error: 'Comment is required.' });
  }
  const newComment = { id: nextCommentId++, postId, comment: comment.trim() };
  comments.push(newComment);
  res.status(201).json(newComment);
});

// Handle malformed JSON sent to the API.
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({ error: 'Please send valid JSON.' });
  }
  next(error);
});

app.listen(PORT, 'localhost', () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
