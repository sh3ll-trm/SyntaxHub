const express = require('express');
const bcrypt = require('bcrypt');
const { openDb } = require('../database');
const router = express.Router();

// Register Page
router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

// Register Logic
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    const db = await openDb();

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.run(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        res.redirect('/login');
    } catch (err) {
        console.error(err);
        res.render('register', { error: 'Username or Email already exists' });
    }
});

// Login Page
router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// Login Logic
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const db = await openDb();

    try {
        const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
        if (!user) {
            return res.render('login', { error: 'Invalid username or password' });
        }

        const match = await bcrypt.compare(password, user.password_hash);
        if (match) {
            req.session.user = user;
            res.redirect('/');
        } else {
            res.render('login', { error: 'Invalid username or password' });
        }
    } catch (err) {
        console.error(err);
        res.render('login', { error: 'An error occurred' });
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

module.exports = router;
