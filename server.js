const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// تقديم ملفات الواجهة (Static Files)
app.use(express.static(path.join(__dirname)));

// ===== Authentication =====
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'secure-token-placeholder';

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        res.json({ token: ADMIN_TOKEN });
    } else {
        res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    }
});

// Middleware لحماية المسارات
const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader === `Bearer ${ADMIN_TOKEN}`) {
        next();
    } else {
        res.status(403).json({ error: "غير مصرح لك بإجراء هذا التعديل" });
    }
};

// ===== API Endpoints (Public GETs) =====

app.get('/api/about', (req, res) => {
    db.get("SELECT * FROM about LIMIT 1", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

app.get('/api/directory', (req, res) => {
    db.all("SELECT * FROM members", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/members/:name', (req, res) => {
    db.get("SELECT * FROM members WHERE name = ?", [req.params.name], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || null);
    });
});

app.get('/api/tree', (req, res) => {
    db.all("SELECT id, name, details, parentId FROM members", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const buildTree = (parentId) => {
            return rows
                .filter(row => row.parentId === parentId)
                .map(row => ({
                    ...row,
                    children: buildTree(row.id)
                }));
        };

        const tree = buildTree(null);
        res.json(tree);
    });
});

app.get('/api/news', (req, res) => {
    db.all("SELECT * FROM news ORDER BY id DESC", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/news/:id', (req, res) => {
    db.get("SELECT * FROM news WHERE id = ?", [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "الخبر غير موجود" });
        res.json(row);
    });
});

app.get('/api/gallery', (req, res) => {
    db.all("SELECT * FROM gallery", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ===== API Endpoints (Protected CRUD) =====

// --- About ---
app.put('/api/about', requireAuth, (req, res) => {
    const { history, origin, distribution } = req.body;
    db.run(`UPDATE about SET history = ?, origin = ?, distribution = ? WHERE id = 1`, 
        [history, origin, distribution], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "تم التحديث بنجاح" });
    });
});

// --- Members ---
app.post('/api/members', requireAuth, (req, res) => {
    const { name, details, job, city, birthDateGregorian, parentId, image } = req.body;
    const stmt = db.prepare(`INSERT INTO members (name, details, job, city, birthDateGregorian, parentId, image) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    stmt.run([name, details, job, city, birthDateGregorian, parentId || null, image || null], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: "تمت إضافة الفرد بنجاح" });
    });
});

app.put('/api/members/:id', requireAuth, (req, res) => {
    const { name, details, job, city, birthDateGregorian, parentId, image } = req.body;
    db.run(`UPDATE members SET name = ?, details = ?, job = ?, city = ?, birthDateGregorian = ?, parentId = ?, image = ? WHERE id = ?`,
        [name, details, job, city, birthDateGregorian, parentId || null, image || null, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "تم تعديل الفرد بنجاح" });
    });
});

app.delete('/api/members/:id', requireAuth, (req, res) => {
    db.run(`DELETE FROM members WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "تم حذف الفرد بنجاح" });
    });
});

// --- News ---
app.post('/api/news', requireAuth, (req, res) => {
    const { title, date, content, type, image } = req.body;
    db.run(`INSERT INTO news (title, date, content, type, image) VALUES (?, ?, ?, ?, ?)`, 
        [title, date, content, type, image || null], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: "تمت إضافة الخبر بنجاح" });
    });
});

app.put('/api/news/:id', requireAuth, (req, res) => {
    const { title, date, content, type, image } = req.body;
    db.run(`UPDATE news SET title = ?, date = ?, content = ?, type = ?, image = ? WHERE id = ?`,
        [title, date, content, type, image || null, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "تم تعديل الخبر بنجاح" });
    });
});

app.delete('/api/news/:id', requireAuth, (req, res) => {
    db.run(`DELETE FROM news WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "تم حذف الخبر بنجاح" });
    });
});

// --- Gallery ---
app.post('/api/gallery', requireAuth, (req, res) => {
    const { url, title } = req.body;
    db.run(`INSERT INTO gallery (url, title) VALUES (?, ?)`, [url, title], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: "تمت إضافة الصورة بنجاح" });
    });
});

app.delete('/api/gallery/:id', requireAuth, (req, res) => {
    db.run(`DELETE FROM gallery WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "تم حذف الصورة بنجاح" });
    });
});


// مسار افتراضي لتشغيل الصفحة الرئيسية
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
