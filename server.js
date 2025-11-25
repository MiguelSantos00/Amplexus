const path = require('path');
const express = require('express');
const multer = require('multer');
const session = require('express-session');
const bcrypt = require('bcrypt');
const ejs = require('ejs');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Basic config
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
// Allow rendering .html files with EJS (so we can keep index.html intact)
app.engine('html', ejs.renderFile);
app.use(express.urlencoded({ extended: false }));

// Serve static files from `views/` so that `views/index.html` and local styles
// can be served without redirecting to `public/`.
// Serve static files from `views/` (CSS, images referenced by the view),
// but disable automatic index serving so we can render the index via res.render().
app.use(express.static(path.join(__dirname, 'views'), { index: false }));

// Serve other consolidated static assets from `public/` (images, scripts, uploads, etc.)
app.use(express.static(path.join(__dirname, 'public')));

// Session for admin
app.use(
    session({
        name: 'amplexus.sid',
        secret: process.env.SESSION_SECRET || 'dev-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000,
        },
    })
);

// Prepare admin password (development convenience). In production set ADMIN_PASSWORD env var.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'pass';
if (!process.env.ADMIN_PASSWORD) {
    console.warn('Warning: ADMIN_PASSWORD not set. Using development fallback password. Set ADMIN_PASSWORD env var for production.');
}
// compute hash synchronously to avoid login race conditions
const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);

function ensureAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) return next();
    return res.redirect('/admin/login');
}

// Multer setup for CV uploads
const uploadsDir = path.join(__dirname, 'uploads');
const storage = multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const name = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext;
        cb(null, name);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowed = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        cb(null, allowed.includes(file.mimetype));
    },
});

// Public site: render index from views/ using EJS (allows injecting query values)
app.get('/', (req, res) => {
    // pass any query flags (e.g. ?applied=1) into the template if needed
    res.render('index.html', { applied: req.query.applied || null });
});

// Endpoint for applicants to submit form + CV
app.post('/apply', upload.single('cv'), (req, res) => {
    try {
        const { nome, email, telefone, carta } = req.body;
        if (!req.file) return res.status(400).send('CV file is required');

        db.insertApplicant({
            nome: nome || null,
            email: email || null,
            telefone: telefone || null,
            carta: carta || null,
            cv_filename: req.file.filename,
            original_cv_name: req.file.originalname,
        });

        return res.redirect('/?applied=1');
    } catch (err) {
        console.error('Upload error', err);
        return res.status(500).send('Server error');
    }
});

// Admin login
app.get('/admin/login', (req, res) => {
    res.render('admin_login', { error: null });
});

app.post('/admin/login', async (req, res) => {
    const { password } = req.body;
    const ok = await bcrypt.compare(password || '', adminHash);
    if (ok) {
        req.session.isAdmin = true;
        return res.redirect('/admin');
    }
    return res.render('admin_login', { error: 'Invalid password' });
});

app.get('/admin/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/'));
});

// Admin list view
app.get('/admin', ensureAdmin, (req, res) => {
    const applicants = db.getApplicants();
    res.render('admin', { applicants });
});

// Admin download route (protected) - prevent path traversal
app.get('/uploads/:file', ensureAdmin, (req, res) => {
    const requested = path.join(uploadsDir, req.params.file || '');
    const resolved = path.resolve(requested);
    const uploadsResolved = path.resolve(uploadsDir) + path.sep;
    if (!resolved.startsWith(uploadsResolved)) {
        return res.status(404).send('Not found');
    }
    res.download(resolved);
});

// Admin: delete applicant (and its uploaded file)
app.post('/admin/delete/:id', ensureAdmin, (req, res) => {
    const id = req.params.id;
    const applicants = db.getApplicants();
    const applicant = applicants.find(a => String(a.id) === String(id));
    if (!applicant) return res.status(404).send('Applicant not found');
    // remove file if present
    if (applicant.cv_filename) {
        const fp = path.join(uploadsDir, applicant.cv_filename);
        try { if (fs.existsSync(fp)) fs.unlinkSync(fp); } catch (e) { console.error('Failed removing file', e); }
    }
    db.deleteApplicant(id);
    return res.redirect('/admin');
});

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));