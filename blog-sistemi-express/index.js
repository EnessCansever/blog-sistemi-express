const path = require('path');
const express = require('express');
const BlogManager = require('./blogManager');

const app = express();
const PORT = process.env.PORT || 3000;
const manager = new BlogManager();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.type('text').send('Basit Blog Sistemine hoş geldiniz!');
});

app.get('/blogs', async (req, res) => {
  try {
    const blogs = await manager.getAllBlogs();
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: 'Blog listesi alınamadı.', details: err.message });
  }
});

app.get('/blog/:id', async (req, res) => {
  try {
    const blog = await manager.readBlog(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog bulunamadı.' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: 'Blog okunamadı.', details: err.message });
  }
});

app.post('/create', async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'title ve content alanları zorunludur.' });
    }
    const blog = await manager.createBlog(title, content);
    res.status(201).json(blog);
  } catch (err) {
    res.status(500).json({ error: 'Blog oluşturulamadı.', details: err.message });
  }
});

// Bonus: arama
app.get('/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const results = await manager.searchBlogs(q);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Arama sırasında hata oluştu.', details: err.message });
  }
});

// Bonus: en çok okunanlar
app.get('/top', async (req, res) => {
  try {
    const top = await manager.getTopBlogs(5);
    res.json(top);
  } catch (err) {
    res.status(500).json({ error: 'Top listesi alınamadı.', details: err.message });
  }
});

// 404
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
