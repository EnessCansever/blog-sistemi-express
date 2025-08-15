const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const EventEmitter = require('events');

class BlogManager extends EventEmitter {
  constructor() {
    super();
    this.blogsDir = path.join(__dirname, 'blogs');
    this.logsDir = path.join(__dirname, 'logs');
    this.activityLogPath = path.join(this.logsDir, 'activity.log');
    this.ensureDirs();
    this.registerDefaultListeners();
  }

  ensureDirs() {
    if (!fs.existsSync(this.blogsDir)) {
      fs.mkdirSync(this.blogsDir, { recursive: true });
    }
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
    if (!fs.existsSync(this.activityLogPath)) {
      fs.writeFileSync(this.activityLogPath, '', 'utf-8');
    }
  }
  
  registerDefaultListeners() {
    this.on('blogCreated', (blog) => {
      this.logActivity(`blogCreated: id=${blog.id}, title="${blog.title}"`);
    });
    this.on('blogRead', (blog) => {
      this.logActivity(`blogRead: id=${blog.id}, title="${blog.title}", readCount=${blog.readCount}`);
    });
    this.on('blogDeleted', (id) => {
      this.logActivity(`blogDeleted: id=${id}`);
    });
  }

  async createBlog(title, content) {
    const files = await this._readAllBlogFiles();
    const maxId = files.reduce((acc, file) => {
      const m = file.name.match(/(\d+)/);
      const n = m ? parseInt(m[1], 10) : 0;
      return Math.max(acc, n);
    }, 0);
    const nextId = String(maxId + 1);

    const blogData = {
      id: nextId,
      title,
      content,
      date: new Date().toISOString().slice(0, 10),
      readCount: 0
    };

    const filePath = this._blogPath(nextId);
    await fsp.writeFile(filePath, JSON.stringify(blogData, null, 2), 'utf-8');
    this.emit('blogCreated', blogData);
    return blogData;
  }

  async readBlog(id) {
    const filePath = this._blogPath(id);
    try {
      const raw = await fsp.readFile(filePath, 'utf-8');
      const data = JSON.parse(raw);
      data.readCount = (data.readCount || 0) + 1;
      await fsp.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
      this.emit('blogRead', data);
      return data;
    } catch (err) {
      if (err.code === 'ENOENT') return null;
      throw err;
    }
  }

  async getAllBlogs() {
    const files = await this._readAllBlogFiles();
    const blogs = [];
    for (const f of files) {
      try {
        const raw = await fsp.readFile(path.join(this.blogsDir, f.name), 'utf-8');
        blogs.push(JSON.parse(raw));
      } catch (e) {
        // skip malformed file
      }
    }
    // sort by date desc then id desc
    blogs.sort((a, b) => (b.date || '').localeCompare(a.date || '') || Number(b.id) - Number(a.id));
    return blogs;
  }

  async searchBlogs(q) {
    if (!q) return [];
    const all = await this.getAllBlogs();
    const needle = q.toLowerCase();
    return all.filter(b => (b.title && b.title.toLowerCase().includes(needle)) ||
                           (b.content && b.content.toLowerCase().includes(needle)));
  }

  async getTopBlogs(n = 5) {
    const all = await this.getAllBlogs();
    return all
      .slice()
      .sort((a, b) => (b.readCount || 0) - (a.readCount || 0))
      .slice(0, n);
  }

  async deleteBlog(id) {
    const filePath = this._blogPath(id);
    try {
      await fsp.unlink(filePath);
      this.emit('blogDeleted', id);
      return true;
    } catch (err) {
      if (err.code === 'ENOENT') return false;
      throw err;
    }
  }

  async logActivity(message) {
    const line = `[${new Date().toISOString()}] ${message}\n`;
    await fsp.appendFile(this.activityLogPath, line, 'utf-8');
  }

  _blogPath(id) {
    const filename = `blog-${id}.json`;
    return path.join(this.blogsDir, filename);
  }

  async _readAllBlogFiles() {
    const entries = await fsp.readdir(this.blogsDir, { withFileTypes: true });
    return entries.filter(e => e.isFile() && path.extname(e.name) === '.json');
  }
}

module.exports = BlogManager;
